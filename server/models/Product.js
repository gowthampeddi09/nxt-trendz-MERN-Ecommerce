const mongoose = require('mongoose')

const productSchema = mongoose.Schema(
    {
        id: { type: Number, required: true, unique: true }, // Keeping original integer ID for compatibility
        title: { type: String, required: true },
        brand: { type: String, required: true },
        price: { type: Number, required: true },
        image_url: { type: String, required: true },
        rating: { type: Number, required: true },
        category: { type: String, required: true }, // e.g., 'Clothing', 'Electronics'
        description: { type: String },
        availability: { type: String },
        countInStock: { type: Number, required: true, default: 0 },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Link to Seller
        reviews: [
            {
                user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
                name: { type: String, required: true },
                rating: { type: Number, required: true },
                comment: { type: String, required: true },
                imageUrl: { type: String }, // Optional photo review
                createdAt: { type: Date, default: Date.now } // Individual review timestamp
            }
        ],
        total_reviews: { type: Number, required: true, default: 0 },
        similar_products: [
            {
                id: Number,
                title: String,
                brand: String,
                price: Number,
                image_url: String,
                rating: Number,
                style: String,
                total_reviews: Number,
                description: String,
                availability: String
            }
        ]
    },
    {
        timestamps: true,
    },
)

// Product Indexes for Performance
productSchema.index({ title: 'text', description: 'text', brand: 'text' }); // Text Search
productSchema.index({ category: 1, rating: -1 }); // Common Filter + Sort
productSchema.index({ price: 1 }); // Sort by Price

module.exports = mongoose.model('Product', productSchema)
