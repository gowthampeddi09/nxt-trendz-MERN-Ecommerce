const express = require('express')
const router = express.Router()
const { getAddresses, addAddress, deleteAddress, updateAddress } = require('../controllers/addressController')
const { protect } = require('../middleware/authMiddleware')
const validate = require('../middleware/validationMiddleware')
const addressSchema = require('../validations/addressSchema')

router.route('/')
    .get(protect, getAddresses)
    .post(protect, validate(addressSchema), addAddress)

router.route('/:id')
    .put(protect, validate(addressSchema), updateAddress)
    .delete(protect, deleteAddress)

module.exports = router
