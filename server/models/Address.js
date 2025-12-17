const mongoose = require('mongoose')

const addressSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        name: { type: String, required: true },
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
        country: { type: String, required: true, default: 'India' },
        phone: { type: String, required: true },
        isDefault: { type: Boolean, default: false },
    },
    {
        timestamps: true,
    }
)

module.exports = mongoose.model('Address', addressSchema)
