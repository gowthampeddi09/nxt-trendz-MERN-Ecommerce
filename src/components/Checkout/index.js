import { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CartContext from '../../context/CartContext'
import Header from '../Header'
import AddressManager from '../AddressManager'
import API_BASE_URL from '../../config/api'
import Cookies from 'js-cookie'
import useRazorpay from '../../hooks/useRazorpay'
import { TAX_RATE, SHIPPING_COST, CURRENCY, APP_NAME } from '../../config/constants'

import './index.css'

const Checkout = () => {
    const { cartList, removeAllCartItems } = useContext(CartContext)
    const navigate = useNavigate()

    const [selectedAddress, setSelectedAddress] = useState(null)
    const [isPlacingOrder, setIsPlacingOrder] = useState(false)
    const { loadRazorpay } = useRazorpay()

    const total = cartList.reduce((acc, item) => acc + item.price * item.quantity, 0)
    const taxPrice = total * TAX_RATE
    const shippingPrice = SHIPPING_COST
    const totalPrice = total + taxPrice + shippingPrice

    const handlePlaceOrder = async (e) => {
        e.preventDefault()

        if (!selectedAddress) {
            alert('Please select a shipping address')
            return
        }

        setIsPlacingOrder(true)
        const jwtToken = Cookies.get('jwt_token')

        try {
            const success = await loadRazorpay()
            if (!success) {
                alert('Razorpay SDK failed to load. Check connection.')
                setIsPlacingOrder(false)
                return
            }

            // 1. Create Order on Backend
            const orderRes = await fetch(`${API_BASE_URL}/payment/order`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${jwtToken}`,
                },
                body: JSON.stringify({ amount: total }),
                credentials: 'include',
            })

            if (!orderRes.ok) {
                throw new Error('Failed to create Razorpay Order')
            }

            const orderData = await orderRes.json()

            // CHECK FOR MOCK
            if (orderData.mock) {
                const proceed = window.confirm(
                    `MOCK MODE: Simulating a successful payment of ${orderData.currency} ${
                        orderData.amount / 100
                    }. Click OK to succeed.`
                )
                if (proceed) {
                    await saveOrderToDb()
                } else {
                    alert('Payment Cancelled')
                }
                setIsPlacingOrder(false)
                return
            }

            // 1.5 Fetch Key from Backend
            const keyRes = await fetch(`${API_BASE_URL}/payment/key`)
            const keyData = await keyRes.json()
            const razorpayKey = keyData.key || 'rzp_test_placeholder'

            // 2. Open Razorpay Options
            const options = {
                key: razorpayKey,
                amount: orderData.amount,
                currency: orderData.currency,
                name: APP_NAME,
                description: 'Purchase',
                order_id: orderData.id,
                handler: async function (response) {
                    // 3. Verify Payment on Backend
                    const verifyRes = await fetch(`${API_BASE_URL}/payment/verify`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${jwtToken}`,
                        },
                        body: JSON.stringify({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        }),
                        credentials: 'include',
                    })

                    const verifyData = await verifyRes.json()
                    if (verifyData.status === 'success') {
                        // 4. Save Actual Order to DB
                        await saveOrderToDb()
                    } else {
                        alert('Payment Verification Failed')
                    }
                },
                prefill: {
                    name: 'User', // Can fetch from User Profile in future
                    contact: selectedAddress.phone || selectedAddress.mobile,
                },
                theme: {
                    color: '#0b69ff',
                },
            }

            const rzp1 = new window.Razorpay(options)
            rzp1.on('payment.failed', function (response) {
                alert(response.error.description)
            })
            rzp1.open()
        } catch (error) {
            console.error('Order Error:', error)
            alert('Error initiating payment')
        } finally {
            setIsPlacingOrder(false)
        }
    }

    const saveOrderToDb = async () => {
        const orderData = {
            orderItems: cartList.map((item) => ({
                title: item.title,
                quantity: item.quantity,
                image_url: item.image_url || item.imageUrl,
                price: item.price,
                product: item.id || item._id,
            })),
            shippingAddress: {
                address: selectedAddress.street,
                city: selectedAddress.city,
                postalCode: selectedAddress.zipCode || selectedAddress.pin,
                country: selectedAddress.country || 'India',
            },
            paymentMethod: 'Razorpay',
            itemsPrice: total,
            taxPrice: taxPrice,
            shippingPrice: shippingPrice,
            totalPrice: totalPrice,
        }

        try {
            const response = await fetch(`${API_BASE_URL}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(orderData),
            })

            if (response.ok) {
                removeAllCartItems()
                navigate('/orders') // or order-success
            } else {
                alert('Payment successful, but Order Save Failed. Contact Support.')
            }
        } catch (error) {
            alert('Error saving order.')
        }
    }

    if (cartList.length === 0) {
        return (
            <>
                <Header />
                <div className="checkout-container empty">
                    <h2>Your cart is empty</h2>
                    <button onClick={() => navigate('/products')} className="shop-now-btn">
                        Shop Now
                    </button>
                </div>
            </>
        )
    }

    return (
        <>
            <Header />
            <div className="checkout-container">
                <div className="checkout-grid">
                    <div className="address-section">
                        <h2>Shipping Address</h2>
                        {/* Replaced Manual Form with Manager */}
                        <AddressManager
                            onSelectAddress={setSelectedAddress}
                            selectedAddressId={selectedAddress?._id}
                        />
                    </div>

                    <div className="order-summary">
                        <h2>Order Summary</h2>
                        <div className="summary-items">
                            {cartList.map((item) => (
                                <div key={item.id} className="summary-item">
                                    <img
                                        src={item.image_url || item.imageUrl}
                                        alt={item.title}
                                        className="summary-img"
                                    />
                                    <div className="summary-details">
                                        <p className="summary-title">{item.title}</p>
                                        <p className="summary-qty">Qty: {item.quantity}</p>
                                    </div>
                                    <p className="summary-price">
                                        {CURRENCY} {(item.price * item.quantity).toFixed(2)}/-
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="summary-total">
                            <div className="price-row">
                                <span>Subtotal</span>
                                <span>{total.toFixed(2)}</span>
                            </div>
                            <div className="price-row">
                                <span>Tax ({TAX_RATE * 100}%)</span>
                                <span>{taxPrice.toFixed(2)}</span>
                            </div>
                            <div className="price-row">
                                <span>Shipping</span>
                                <span>{shippingPrice}</span>
                            </div>
                            <hr />
                            <h3>
                                Total: {CURRENCY} {totalPrice.toFixed(2)}/-
                            </h3>
                            <button
                                onClick={handlePlaceOrder}
                                className="place-order-btn"
                                disabled={isPlacingOrder}
                            >
                                {isPlacingOrder ? 'Processing...' : 'Place Order'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Checkout
