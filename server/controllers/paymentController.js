const Razorpay = require('razorpay')
const crypto = require('crypto')
require('dotenv').config()

const instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret',
})

// @desc    Create Razorpay Order
// @route   POST /api/payment/order
// @access  Private
const createPaymentOrder = async (req, res) => {
    try {
        const { amount } = req.body

        const options = {
            amount: amount * 100, // Amount in smallest currency unit (paise)
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        }

        // If using placeholder keys, return a mock order to prevent crash
        if (instance.key_id === 'rzp_test_placeholder') {
            return res.json({
                id: `order_mock_${Date.now()}`,
                currency: "INR",
                amount: options.amount,
                mock: true // Flag to tell frontend to simulate
            })
        }

        const order = await instance.orders.create(options)
        res.json(order)

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// @desc    Verify Payment Signature
// @route   POST /api/payment/verify
// @access  Private
const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body

        // Mock verification
        if (razorpay_order_id.startsWith('order_mock_')) {
            return res.json({ status: 'success', message: 'Payment verified (Mock)' })
        }

        const sign = razorpay_order_id + "|" + razorpay_payment_id
        const expectedSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret')
            .update(sign.toString())
            .digest("hex")

        if (razorpay_signature === expectedSign) {
            res.json({ status: 'success', message: 'Payment verified' })
        } else {
            res.status(400).json({ status: 'failure', message: 'Invalid signature' })
        }

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// @desc    Get Razorpay Key ID
// @route   GET /api/payment/key
// @access  Public
const getRazorpayKey = (req, res) => {
    res.json({ key: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder' })
}

module.exports = {
    createPaymentOrder,
    verifyPayment,
    getRazorpayKey
}
