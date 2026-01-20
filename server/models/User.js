const mongoose = require('mongoose')

const userSchema = mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: false, // Optional for Google Auth users
        },
        email: {
            type: String,
            unique: true,
            sparse: true, // Allows nulls to be unique (if some users don't have email yet)
        },
        googleId: {
            type: String,
            unique: true,
            sparse: true,
        },
        role: {
            type: String,
            default: 'user', // 'admin', 'user'
        },
        avatarUrl: {
            type: String,
            default: '',
        },
        wishlist: [
            {
                type: Number,
                required: false,
            },
        ],
        cart: [
            {
                product: { type: Number, required: true }, // Custom ID
                quantity: { type: Number, required: true, default: 1 },
            },
        ],
    },
    {
        timestamps: true,
    }
)

// Methods for password comparison could go here

module.exports = mongoose.model('User', userSchema)
