const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const asyncHandler = require('../middleware/asyncHandler')
const User = require('../models/User')

// Generate JWT
const generateToken = (id) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not defined')
    }
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    })
}

// @desc    Auth user & get token
// @route   POST /login
// @access  Public
/**
 * @desc    Authenticates a user via Username/Email and Password.
 * @route   POST /api/login
 * @access  Public
 * @param   {string} username - User's username OR email address.
 * @param   {string} password - Raw password to compare against hashed record.
 * @returns {Object} JSON containing success message and JWT access token.
 */
const authUser = asyncHandler(async (req, res) => {
    const { username, password } = req.body

    // 1. normalize input: check both username and email fields
    const user = await User.findOne({
        $or: [{ username: username }, { email: username }],
    })

    console.log(`[Login Audit] User: ${username}, Success: ${!!user}`)

    // 2. Security Check: Verify user exists AND password matches hash
    if (user && (await bcrypt.compare(password, user.password))) {
        const token = generateToken(user._id)

        res.json({
            message: 'Login Successful',
            jwt_token: token,
        })
    } else {
        // Return generic error to prevent user enumeration
        res.status(401)
        throw new Error('Invalid Credentials')
    }
})

/**
 * @desc    Registers a new user and issues an initial JWT.
 *          Initializes user with 'user' role and default credits.
 * @route   POST /api/register
 * @access  Public
 */
const registerUser = asyncHandler(async (req, res) => {
    const { username, password, email } = req.body

    if (!username || !password) {
        res.status(400)
        throw new Error('Username and password are required')
    }

    // Check if user exists (username or email)
    const userExists = await User.findOne({
        $or: [{ username }, { email }],
    })
    if (userExists) {
        res.status(400)
        throw new Error('User already exists')
    }

    // Hash password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    // Create user
    const user = await User.create({
        username,
        email,
        password: hashedPassword,
        role: 'user', // Default role
        money: 10000, // Free credits for a "Startup" feel to buy things
    })

    if (user) {
        const token = generateToken(user._id)

        res.status(201).json({
            message: 'User registered successfully',
            jwt_token: token, // Sending token so frontend can use it if needed (though backend sets cookie if uncommented)
        })
    } else {
        res.status(400)
        throw new Error('Invalid user data')
    }
})

// @desc    Google Login
// @route   POST /google-login
// @access  Public
const googleLogin = asyncHandler(async (req, res) => {
    const { access_token } = req.body

    const response = await fetch(
        `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${access_token}`
    )

    if (!response.ok) {
        res.status(400)
        throw new Error('Invalid Google Token')
    }

    const data = await response.json()
    const { sub: googleId, email } = data

    if (!email) {
        res.status(400)
        throw new Error('Google login failed: No email found')
    }

    // Check if user exists
    let user = await User.findOne({ email })

    if (!user) {
        // Create new user with random password
        const randomPassword = Math.random().toString(36).slice(-8)
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(randomPassword, salt)

        user = await User.create({
            username: email.split('@')[0],
            email,
            googleId,
            password: hashedPassword,
            role: 'user',
            money: 10000,
        })
    } else {
        // Link googleId if not present
        if (!user.googleId) {
            user.googleId = googleId
            await user.save()
        }
    }

    const token = generateToken(user._id)

    res.json({
        message: 'Google Login Success',
        jwt_token: token,
    })
})

// @desc    Get user wishlist
// @route   GET /wishlist
// @access  Private
const getWishlist = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)
    // Fetch actual product details matching the IDs in wishlist
    // Using the custom 'id' field in Product model
    const Product = require('../models/Product') // Lazy load due to cycle if any, or just keeping structure
    const products = await Product.find({ id: { $in: user.wishlist } })

    res.json(products)
})

// @desc    Add to wishlist
// @route   POST /wishlist/:id
// @access  Private
const addToWishlist = asyncHandler(async (req, res) => {
    const productId = Number(req.params.id)
    const user = await User.findById(req.user._id)

    if (!user.wishlist.includes(productId)) {
        user.wishlist.push(productId)
        await user.save()
    }
    res.json({ message: 'Added to wishlist', wishlist: user.wishlist })
})

// @desc    Remove from wishlist
// @route   DELETE /wishlist/:id
// @access  Private
const removeFromWishlist = asyncHandler(async (req, res) => {
    const productId = Number(req.params.id)
    const user = await User.findById(req.user._id)

    user.wishlist = user.wishlist.filter((id) => id !== productId)
    await user.save()

    res.json({ message: 'Removed from wishlist', wishlist: user.wishlist })
})

// @desc    Get current user profile
// @route   GET /me
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
    // req.user is set by authMiddleware
    const user = await User.findById(req.user._id).select('-password')
    if (user) {
        res.json({
            _id: user._id,
            username: user.username,
            email: user.email,
            avatarUrl: user.avatarUrl,
            role: user.role || 'Member',
            isPrime: user.role === 'admin' || user.role === 'prime',
            joinDate: user.createdAt,
            wishlistCount: user.wishlist ? user.wishlist.length : 0,
            cart: user.cart || [],
        })
    } else {
        res.status(404)
        throw new Error('User not found')
    }
})

// @desc    Update user profile
// @route   PUT /profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)

    if (user) {
        user.username = req.body.username || user.username
        user.email = req.body.email || user.email
        if (req.body.avatarUrl !== undefined) {
            user.avatarUrl = req.body.avatarUrl
        }
        if (req.body.password) {
            const salt = await bcrypt.genSalt(10)
            user.password = await bcrypt.hash(req.body.password, salt)
        }

        const updatedUser = await user.save()

        res.json({
            _id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            avatarUrl: updatedUser.avatarUrl,
            role: updatedUser.role,
            isPrime: updatedUser.role === 'admin' || updatedUser.role === 'prime',
            joinDate: updatedUser.createdAt,
        })
    } else {
        res.status(404)
        throw new Error('User not found')
    }
})

// @desc    Sync Cart (Merge/Overwrite)
// @route   POST /cart
// @access  Private
// Logic: simpler approach -> Client sends full cart, server overwrites.
// For "Merge", backend logic is harder. Let's assume standard "Last Write Wins" or Client does merging.
// We will use "Overwrite" for simplicity in this MVP but document it.
const syncCart = asyncHandler(async (req, res) => {
    const { cart } = req.body // Expecting [{ product: id, quantity: n }]
    const user = await User.findById(req.user._id)

    if (user) {
        user.cart = cart
        await user.save()
        res.json({ message: 'Cart Synced', cart: user.cart })
    } else {
        res.status(404)
        throw new Error('User not found')
    }
})

const mockUpgrade = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)
    if (user) {
        user.role = 'prime'
        await user.save()
        res.json({ message: 'Mock Upgrade Successful', role: user.role, isPrime: true })
    } else {
        res.status(404)
        throw new Error('User not found')
    }
})

module.exports = {
    authUser,
    registerUser,
    googleLogin,
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    getUserProfile,
    updateUserProfile,
    syncCart,
    mockUpgrade,
}
