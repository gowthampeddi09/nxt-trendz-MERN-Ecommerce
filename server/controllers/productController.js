const Product = require('../models/Product')
const asyncHandler = require('../middleware/asyncHandler')

// @desc    Get all products
// @route   GET /products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
    const { sort_by, category, title_search, rating } = req.query

    // Build Query
    let query = {}

    if (title_search) {
        query.$or = [
            { title: { $regex: title_search, $options: 'i' } },
            { description: { $regex: title_search, $options: 'i' } },
            { brand: { $regex: title_search, $options: 'i' } },
            { category: { $regex: title_search, $options: 'i' } }
        ]
    }

    if (category) {
        const categoryMap = {
            '1': 'Clothing',
            '2': 'Electronics',
            '3': 'Appliances',
            '4': 'Grocery',
            '5': 'Toys'
        }
        if (categoryMap[category]) {
            query.category = { $regex: categoryMap[category], $options: 'i' }
        } else {
            query.category = { $regex: category, $options: 'i' }
        }
    }

    // Sorting
    let sortOption = {}
    if (sort_by === 'PRICE_HIGH') {
        sortOption.price = -1
    } else if (sort_by === 'PRICE_LOW') {
        sortOption.price = 1
    } else {
        sortOption.id = 1 // Default
    }

    // Rating (Average rating >= value)
    if (rating) {
        query.rating = { $gte: Number(rating) }
    }

    // Pagination Code
    const page = Number(req.query.page) || 1
    const limit = Number(req.query.limit) || 20 // Default 20 products
    const skip = (page - 1) * limit

    // Execute Query with Pagination
    const countPromise = Product.countDocuments(query)
    const productsPromise = Product.find(query).sort(sortOption).limit(limit).skip(skip)

    // Run in parallel for speed
    const [total, result] = await Promise.all([countPromise, productsPromise])

    // Map to simple response
    res.json({
        products: result.map(p => ({
            id: p.id,
            title: p.title,
            brand: p.brand,
            price: p.price,
            image_url: p.image_url,
            rating: p.rating,
            description: p.description, // Added for search context
            category: p.category
        })),
        page,
        pages: Math.ceil(total / limit),
        total
    })
})

// @desc    Get single product
// @route   GET /products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
    const product = await Product.findOne({ id: req.params.id }) // Using custom 'id' field, not _id

    if (product) {
        // Smart Recommendations: Find products with same category OR brand
        const similarProducts = await Product.find({
            _id: { $ne: product._id }, // Exclude current product
            $or: [
                { category: product.category },
                { brand: product.brand }
            ]
        })
            .sort({ rating: -1 }) // Show highest rated first
            .limit(3) // Top 3

        // Map similar products to clean format
        const cleanSimilarProducts = similarProducts.map(p => ({
            id: p.id,
            title: p.title,
            brand: p.brand,
            price: p.price,
            image_url: p.image_url,
            rating: p.rating,
            availability: p.availability
        }));

        // Frontend expects: { ...productData, similar_products: [] }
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
            similar_products: cleanSimilarProducts // Dynamic Recommendations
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
    const product = await Product.findOne({ id: req.params.id }) || await Product.findById(req.params.id)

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
        image_url: image_url || 'https://assets.ccbp.in/frontend/react-js/nxt-trendz-placeholder-img.png',
        brand,
        category: category || 'Clothing',
        description,
        rating: 0,
        availability: req.body.countInStock > 0 ? 'In Stock' : 'Out of Stock',
        countInStock: req.body.countInStock || 0,
        total_reviews: 0,
        similar_products: []
    })

    const createdProduct = await product.save()
    res.status(201).json(createdProduct)
})

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = asyncHandler(async (req, res) => {
    const { rating, comment, imageUrl } = req.body

    // Find by custom 'id' (number) as used in routes, NOT _id
    const product = await Product.findOne({ id: req.params.id }) || await Product.findById(req.params.id)

    if (product) {
        const alreadyReviewed = product.reviews.find(
            (r) => r.user.toString() === req.user._id.toString()
        )

        if (alreadyReviewed) {
            res.status(400)
            throw new Error('Product already reviewed')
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
            product.reviews.reduce((acc, item) => item.rating + acc, 0) /
            product.reviews.length

        await product.save()
        res.status(201).json({ message: 'Review added' })
    } else {
        res.status(404)
        throw new Error('Product not found')
    }
})

module.exports = {
    getProducts,
    getProductById,
    deleteProduct,
    createProduct,
    createProductReview,
}
