import { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CartContext from '../../context/CartContext'
import Header from '../Header'
import AddressManager from '../AddressManager'
import PayPalButtonWrapper from '../PayPalButtonWrapper'
import API_BASE_URL from '../../config/api'
import Cookies from 'js-cookie'
import { TAX_RATE, SHIPPING_COST, CURRENCY } from '../../config/constants'
import './index.css'

const Checkout = () => {
    const { cartList, removeAllCartItems } = useContext(CartContext)
    const navigate = useNavigate()

    const [selectedAddress, setSelectedAddress] = useState(null)
    const [orderSuccess, setOrderSuccess] = useState(false)
    const [loading, setLoading] = useState(false)

    const total = cartList.reduce((acc, item) => acc + item.price * item.quantity, 0)
    const taxPrice = total * TAX_RATE
    const shippingPrice = SHIPPING_COST
    const totalPrice = total + taxPrice + shippingPrice

    const handlePayPalSuccess = async (details) => {
        if (!selectedAddress) {
            alert('Please select a shipping address')
            return
        }

        setLoading(true)
        const jwtToken = Cookies.get('nxt_trendz_token')

        // Construct payload compatible with backend
        const orderData = {
            orderItems: cartList.map((item) => ({
                title: item.title,
                quantity: item.quantity,
                image_url: item.image_url || item.imageUrl,
                price: item.price,
                product: item.id || item._id, // Handle potential ID mismatch
            })),
            shippingAddress: {
                address: selectedAddress.street || '123 PayPal St', // Fallback if address manager works differently
                city: selectedAddress.city || 'Tech City',
                postalCode: selectedAddress.zipCode || '10000',
                country: selectedAddress.country || 'India',
                mobile: selectedAddress.mobile || '0000000000',
            },
            paymentMethod: 'PayPal',
            itemsPrice: total,
            taxPrice: taxPrice,
            shippingPrice: shippingPrice,
            totalPrice: totalPrice,
            paymentResult: {
                id: details.id,
                status: details.status,
                update_time: details.update_time,
                email_address: details.payer.email_address,
            },
        }

        try {
            const response = await fetch(`${API_BASE_URL}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${jwtToken}`,
                },
                body: JSON.stringify(orderData),
            })

            if (response.ok) {
                setOrderSuccess(true)
                removeAllCartItems()
                // Auto-redirect after 3 seconds
                setTimeout(() => {
                    navigate('/orders')
                }, 3000)
            } else {
                const data = await response.json()
                alert(`Order creation failed: ${data.message || 'Unknown error'}`)
            }
        } catch (error) {
            console.error('Order Error:', error)
            alert('Network error while saving order.')
        } finally {
            setLoading(false)
        }
    }

    // 1. Empty Cart View
    if (cartList.length === 0 && !orderSuccess) {
        return (
            <>
                <Header />
                <div className="checkout-container empty">
                    <img
                        src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-empty-cart-img.png"
                        alt="empty cart"
                        className="empty-cart-img"
                    />
                    <h2>Your cart is empty</h2>
                    <button onClick={() => navigate('/products')} className="shop-now-btn">
                        Shop Now
                    </button>
                </div>
            </>
        )
    }

    // 2. Success View
    if (orderSuccess) {
        return (
            <>
                <Header />
                <div className="checkout-container success">
                    <div className="order-success-view">
                        <img
                            src="https://assets.ccbp.in/frontend/react-js/success-icon-img.png"
                            alt="success"
                            className="success-img"
                        />
                        <h1>Payment Successful!</h1>
                        <p>Thank you for your order.</p>
                        <p className="redirect-msg">Redirecting to your orders...</p>
                        <button onClick={() => navigate('/orders')} className="shop-now-btn">
                            Go to Orders
                        </button>
                    </div>
                </div>
            </>
        )
    }

    // 3. Main Checkout View
    return (
        <>
            <Header />
            <div className="checkout-container">
                <h1 className="checkout-title">Checkout</h1>

                <div className="checkout-grid">
                    {/* Left Column: Address */}
                    <div className="checkout-column">
                        <div className="section-card">
                            <h2 className="section-title">Shipping Address</h2>
                            <AddressManager
                                onSelectAddress={setSelectedAddress}
                                selectedAddressId={selectedAddress?._id}
                            />
                        </div>
                    </div>

                    {/* Right Column: Summary & Payment */}
                    <div className="checkout-column">
                        <div className="section-card summary-card">
                            <h2 className="section-title">Order Summary</h2>

                            <div className="summary-list">
                                {cartList.map((item) => (
                                    <div key={item.id} className="summary-item">
                                        <img
                                            src={
                                                item.image_url ||
                                                item.imageUrl ||
                                                'https://assets.ccbp.in/frontend/react-js/nxt-trendz-no-products-img.png'
                                            }
                                            alt={item.title}
                                            className="summary-img"
                                            onError={(e) => {
                                                e.target.src =
                                                    'https://assets.ccbp.in/frontend/react-js/nxt-trendz-no-products-img.png'
                                            }}
                                        />
                                        <div className="summary-item-info">
                                            <span className="item-name">{item.title}</span>
                                            <span className="item-meta">Qty: {item.quantity}</span>
                                        </div>
                                        <span className="item-price">
                                            {CURRENCY} {(item.price * item.quantity).toFixed(2)}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <hr
                                className="divider"
                                style={{ borderColor: '#334155', margin: '20px 0' }}
                            />

                            <div className="price-breakdown">
                                <div className="price-row">
                                    <span>Subtotal</span>
                                    <span>
                                        {CURRENCY} {total.toFixed(2)}
                                    </span>
                                </div>
                                <div className="price-row">
                                    <span>Tax ({TAX_RATE * 100}%)</span>
                                    <span>
                                        {CURRENCY} {taxPrice.toFixed(2)}
                                    </span>
                                </div>
                                <div className="price-row">
                                    <span>Shipping</span>
                                    <span>
                                        {shippingPrice === 0
                                            ? 'Free'
                                            : `${CURRENCY} ${shippingPrice}`}
                                    </span>
                                </div>
                                <div className="price-row total-row">
                                    <span>Total</span>
                                    <span>
                                        {CURRENCY} {totalPrice.toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            <div className="payment-section">
                                <h3 className="payment-title">Payment Method</h3>
                                {selectedAddress ? (
                                    loading ? (
                                        <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                                            Processing payment...
                                        </div>
                                    ) : (
                                        <div className="paypal-container">
                                            <PayPalButtonWrapper
                                                amount={totalPrice.toFixed(2)}
                                                onSuccess={handlePayPalSuccess}
                                                onError={() => alert('PayPal Payment Failed')}
                                            />
                                        </div>
                                    )
                                ) : (
                                    <p className="address-warning">
                                        Please select a shipping address to activate payment.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Checkout
