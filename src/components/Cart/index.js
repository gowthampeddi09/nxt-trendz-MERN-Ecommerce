import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../Header'
import CartContext from '../../context/CartContext'
import CartItem from '../CartItem/index'
import './index.css'

const Cart = () => {
    const navigate = useNavigate()
    const { cartList, removeAllCartItems } = useContext(CartContext)
    const showEmptyView = cartList.length === 0

    return (
        <>
            <Header />
            <div className="cart-container">
                {showEmptyView ? (
                    <div className="empty-cart-view">
                        <img
                            src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-cart-img.png"
                            alt="cart"
                            className="cart-img"
                        />
                        <h1 className="cart-empty-heading">Your Cart Is Empty</h1>
                        <button
                            type="button"
                            className="checkout-button" // Reusing styles or defining new ones
                            onClick={() => navigate('/products')}
                        >
                            Shop Now
                        </button>
                    </div>
                ) : (
                    <div className="cart-content-container">
                        <div className="cart-content">
                            <h1 className="cart-heading">My Cart</h1>
                            <button
                                type="button"
                                className="remove-all-btn"
                                onClick={removeAllCartItems}
                                style={{
                                    marginBottom: '10px',
                                    color: '#0b69ff',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                }}
                            >
                                Remove All
                            </button>
                            <ul className="cart-list">
                                {cartList.map((eachCartItem) => (
                                    <CartItem
                                        key={eachCartItem.id}
                                        cartItemDetails={eachCartItem}
                                    />
                                ))}
                            </ul>

                            <div className="cart-summary-container">
                                <div className="summary-card glass-panel">
                                    <h2 className="summary-heading">Order Summary</h2>
                                    <div className="summary-row">
                                        <span>Subtotal ({cartList.length} items)</span>
                                        <span>
                                            ₹{' '}
                                            {cartList.reduce(
                                                (acc, item) => acc + item.price * item.quantity,
                                                0
                                            )}
                                        </span>
                                    </div>
                                    <div className="summary-row">
                                        <span>Shipping</span>
                                        <span className="free-text">FREE</span>
                                    </div>
                                    <hr className="summary-divider" />
                                    <div className="summary-row total-row">
                                        <span>Total</span>
                                        <span>
                                            ₹{' '}
                                            {cartList.reduce(
                                                (acc, item) => acc + item.price * item.quantity,
                                                0
                                            )}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        className="checkout-btn-primary"
                                        onClick={() => navigate('/checkout')}
                                    >
                                        Proceed to Checkout
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}

export default Cart
