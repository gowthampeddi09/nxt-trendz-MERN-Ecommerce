const Product = require('../models/Product')
const asyncHandler = require('../middleware/asyncHandler')

// @desc    Get Prime Deals (High Rated)
// @route   GET /prime-deals
// @access  Public
const getPrimeDeals = asyncHandler(async (req, res) => {
    // Logic: Get products with rating >= 4
    const products = await Product.find({ rating: { $gte: 4 } }).limit(5)

    // Format to match what frontend expects (or update frontend to match this)
    // Legacy API returned { prime_deals: [] }
    // Let's return { prime_deals: products } to minimize frontend changes,
    // OR just return list and update frontend. I'll stick to a clean list and update frontend.
    res.json({ prime_deals: products })
})

/**
 * @desc    Retrieves a paginated list of products with server-side filtering and sorting.
 *          Implements a rich query strategy supporting Category, Rating, and Text Search.
 * @route   GET /api/products
 * @access  Public
 * @param   {string} [sort_by] - Sort criteria: 'PRICE_HIGH', 'PRICE_LOW', or default (ID).
 * @param   {string} [category] - Filter by category ID (1-5) or name.
 * @param   {string} [rating] - Filter by minimum average rating (1-4).
 * @param   {string} [title_search] - Case-insensitive regex search on Title, Brand, Description, or Category.
 * @param   {number} [page=1] - Current page number for pagination.
 * @param   {number} [limit=20] - Number of items per page.
 */
const getProducts = asyncHandler(async (req, res) => {
    const { sort_by, category, title_search, rating } = req.query

    // Build Dynamic Query Object
    let query = {}

    // 1. Full-Text Search Strategy (Regex-based)
    if (title_search) {
        query.$or = [
            { title: { $regex: title_search, $options: 'i' } },
            { description: { $regex: title_search, $options: 'i' } },
            { brand: { $regex: title_search, $options: 'i' } },
            { category: { $regex: title_search, $options: 'i' } },
        ]
    }

    // 2. Category Filter (Maps Legacy IDs to String Names)
    if (category) {
        const categoryMap = {
            1: 'Clothing',
            2: 'Electronics',
            3: 'Appliances',
            4: 'Grocery',
            5: 'Toys',
        }
        // Use mapped value if ID provided, else use raw string (flexible input)
        const filterValue = categoryMap[category] || category
        query.category = { $regex: filterValue, $options: 'i' }
    }

    // 3. Rating Filter (Minimum Threshold)
    if (rating) {
        query.rating = { $gte: Number(rating) }
    }

    // 4. Sorting Strategy
    let sortOption = {}
    switch (sort_by) {
        case 'PRICE_HIGH':
            sortOption.price = -1
            break
        case 'PRICE_LOW':
            sortOption.price = 1
            break
        default:
            sortOption.id = 1 // Default sort by ID (Stable)
    }

    // 5. Pagination Logic
    const page = Number(req.query.page) || 1
    const limit = Number(req.query.limit) || 20
    const skip = (page - 1) * limit

    // 6. Parallel Execution for Performance
    // Use Promise.all to fetch count and data concurrently rather than sequentially
    const countPromise = Product.countDocuments(query)
    const productsPromise = Product.find(query).sort(sortOption).limit(limit).skip(skip)

    const [total, result] = await Promise.all([countPromise, productsPromise])

    // 7. Response Formatting (DTO Pattern)
    // Return only necessary fields to reduce payload size
    res.json({
        products: result.map((p) => ({
            id: p.id,
            title: p.title,
            brand: p.brand,
            price: p.price,
            image_url: p.image_url,
            rating: p.rating,
            description: p.description,
            category: p.category,
        })),
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: limit,
        },
    })
})

// @desc    Get single product
// @route   GET /products/:id
// @access  Public
// @desc    Get single product
// @route   GET /products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
    const product = await Product.findOne({ id: req.params.id }) // Using custom 'id' field, not _id

    if (product) {
        // Smart Recommendations: Strict Category Matching
        const similarProducts = await Product.find({
            _id: { $ne: product._id }, // Exclude current product
            category: product.category, // Strict Category match
        })
            .sort({ rating: -1 }) // Show highest rated first
            .limit(4) // Top 4

        // Map similar products to clean format
        const cleanSimilarProducts = similarProducts.map((p) => ({
            id: p.id,
            title: p.title,
            brand: p.brand,
            price: p.price,
            image_url: p.image_url,
            rating: p.rating,
            availability: p.availability,
        }))

        res.json({
            id: product.id,
            title: product.title,
            brand: product.brand,
            price: product.price,
            image_url: product.image_url,
            rating: product.rating,
            description: product.description,
            availability: product.availability,
            total_reviews: product.total_reviews,
            reviews: product.reviews,
            similar_products: cleanSimilarProducts,
        })
    } else {
        res.status(404)
        throw new Error('Product not found')
    }
})

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
    // Find by custom 'id' or _id. The route likely sends the custom 'id' (number).
    // Let's check logic: generic DB usually uses _id.
    // My Seeder used `id: item.id` (integer).
    // `getProductById` uses `findOne({ id: req.params.id })`.
    const product =
        (await Product.findOne({ id: req.params.id })) || (await Product.findById(req.params.id))

    if (product) {
        await Product.deleteOne({ _id: product._id })
        res.json({ message: 'Product removed' })
    } else {
        res.status(404)
        throw new Error('Product not found')
    }
})

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
    const { title, price, image_url, description, brand, category } = req.body

    // Generate a random ID for compatibility with frontend (which expects Number ID for routes)
    const id = Math.floor(Math.random() * 1000000)

    const product = new Product({
        id, // Add generated ID
        seller: req.user._id, // Assign to current user
        title,
        price,
        image_url:
            image_url || 'https://assets.ccbp.in/frontend/react-js/nxt-trendz-placeholder-img.png',
        brand,
        category: category || 'Clothing',
        description,
        rating: 0,
        availability: req.body.countInStock > 0 ? 'In Stock' : 'Out of Stock',
        countInStock: req.body.countInStock || 0,
        total_reviews: 0,
        similar_products: [],
    })

    const createdProduct = await product.save()
    res.status(201).json(createdProduct)
})

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = asyncHandler(async (req, res) => {
    const { rating, comment, imageUrl } = req.body

    // Find custom ID
    const product =
        (await Product.findOne({ id: req.params.id })) || (await Product.findById(req.params.id))

    if (product) {
        // 1. Check if user already reviewed
        const alreadyReviewed = product.reviews.find(
            (r) => r.user.toString() === req.user._id.toString()
        )

        if (alreadyReviewed) {
            res.status(400)
            throw new Error('Product already reviewed')
        }

        // 2. VERIFIED PURCHASE CHECK
        // Check if user has an order containing this product
        // We match Order.user + Order.orderItems.product (which stores ObjectId)
        // AND status not Cancelled
        const Order = require('../models/Order') // Dynamic import to avoid circular dependency issues if any
        const hasPurchased = await Order.findOne({
            user: req.user._id,
            'orderItems.product': product._id, // Ensure we match the _id, not the custom id
            status: 'Delivered', // STRICTLY Delivered only
        })

        if (!hasPurchased) {
            res.status(403)
            throw new Error('Verified Purchase Required: You must buy this product to review it.')
        }

        const review = {
            name: req.user.username,
            rating: Number(rating),
            comment,
            imageUrl,
            user: req.user._id,
        }

        product.reviews.push(review)
        product.total_reviews = product.reviews.length
        product.rating =
            product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length

        await product.save()
        res.status(201).json({ message: 'Review added' })
    } else {
        res.status(404)
        throw new Error('Product not found')
    }
})

// @desc    Check if user purchased product (and delivered)
// @route   GET /api/products/:id/check-purchased
// @access  Private
const checkPurchasedStatus = asyncHandler(async (req, res) => {
    // Find custom ID first to get _id
    const product =
        (await Product.findOne({ id: req.params.id })) || (await Product.findById(req.params.id))

    if (!product) {
        res.status(404)
        throw new Error('Product not found')
    }

    const Order = require('../models/Order')
    const hasPurchased = await Order.findOne({
        user: req.user._id,
        'orderItems.product': product._id,
        status: 'Delivered',
    })

    res.json({
        canReview: !!hasPurchased,
    })
})

module.exports = {
    getProducts,
    getProductById,
    deleteProduct,
    createProduct,
    createProductReview,
    getPrimeDeals,
    checkPurchasedStatus,
}
