const Address = require('../models/Address')

// @desc    Get all user addresses
// @route   GET /api/addresses
// @access  Private
const getAddresses = async (req, res) => {
    try {
        const addresses = await Address.find({ user: req.user._id })
        res.json(addresses)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// @desc    Add new address
// @route   POST /api/addresses
// @access  Private
const addAddress = async (req, res) => {
    try {
        const { name, street, city, state, zipCode, phone } = req.body

        // If this is the first address, make it default
        const addressCount = await Address.countDocuments({ user: req.user._id })
        const isDefault = addressCount === 0

        const address = new Address({
            user: req.user._id,
            name,
            street,
            city,
            state,
            zipCode,
            phone,
            isDefault
        })

        const createdAddress = await address.save()
        res.status(201).json(createdAddress)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// @desc    Delete address
// @route   DELETE /api/addresses/:id
// @access  Private
const deleteAddress = async (req, res) => {
    try {
        const address = await Address.findById(req.params.id)

        if (address && address.user.toString() === req.user._id.toString()) {
            await Address.deleteOne({ _id: address._id })

            // If we deleted the default address, make another one default (optional logic)
            // For now, keep it simple.

            res.json({ message: 'Address removed' })
        } else {
            res.status(404).json({ message: 'Address not found' })
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// @desc    Update address
// @route   PUT /api/addresses/:id
// @access  Private
const updateAddress = async (req, res) => {
    try {
        const { name, street, city, state, zipCode, phone } = req.body
        const address = await Address.findById(req.params.id)

        if (address && address.user.toString() === req.user._id.toString()) {
            address.name = name || address.name
            address.street = street || address.street
            address.city = city || address.city
            address.state = state || address.state
            address.zipCode = zipCode || address.zipCode
            address.phone = phone || address.phone

            const updatedAddress = await address.save()
            res.json(updatedAddress)
        } else {
            res.status(404).json({ message: 'Address not found' })
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

module.exports = { getAddresses, addAddress, deleteAddress, updateAddress }
