import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Cookies from 'js-cookie'
import { BsSearch } from 'react-icons/bs'
import io from 'socket.io-client'

import API_BASE_URL from '../../config/api'
import CartContext from '../../context/CartContext'

import './index.css'

const Header = () => {
    const navigate = useNavigate()
    const [globalSearch, setGlobalSearch] = useState('')
    const [notification, setNotification] = useState(null) // Toast message

    // Socket Connection
    useEffect(() => {
        // API_BASE_URL is like 'http://localhost:5000/api'. We need 'http://localhost:5000'
        const socketUrl = API_BASE_URL.replace('/api', '')
        const socket = io(socketUrl)

        socket.on('connect', () => {
            // console.log('Connected to socket')
        })

        socket.on('order_updated', (data) => {
            setNotification(`Txn Update: Order ${data.orderId.slice(-4)} is now ${data.status}!`)
            setTimeout(() => setNotification(null), 5000)
        })

        return () => {
            socket.disconnect()
        }
    }, [])

    const onSearch = (e) => {
        if (e.key === 'Enter') {
            navigate(`/products?search=${globalSearch}`)
        }
    }

    const onClickLogout = () => {
        Cookies.remove('nxt_trendz_token')
        navigate('/login', { replace: true })
    }

    const renderCartIcon = () => (
        <CartContext.Consumer>
            {(value) => {
                const { cartList } = value
                const cartItemsCount = cartList.length
                return (
                    <>
                        <span className="cart-count-badge">{cartItemsCount}</span>
                    </>
                )
            }}
        </CartContext.Consumer>
    )

    return (
        <nav className="nav-header">
            {/* Toast Notification */}
            {notification && (
                <div className="socket-toast">
                    <p>{notification}</p>
                </div>
            )}

            <div className="nav-content">
                <div className="nav-bar-mobile-logo-container">
                    <Link to="/">
                        <img
                            className="website-logo"
                            src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-logo-img.png"
                            alt="website logo"
                        />
                    </Link>
                    <button type="button" className="nav-mobile-btn" onClick={onClickLogout}>
                        <img
                            src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-log-out-img.png"
                            alt="nav logout"
                            className="nav-bar-img"
                        />
                    </button>
                </div>

                <div className="nav-bar-large-container">
                    <Link to="/">
                        <img
                            className="website-logo"
                            src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-logo-img.png"
                            alt="website logo"
                        />
                    </Link>

                    {/* Global Search Omnibar */}
                    <div className="global-search-container">
                        <BsSearch className="global-search-icon" />
                        <input
                            type="search"
                            className="global-search-input"
                            placeholder="Search products..."
                            value={globalSearch}
                            onChange={(e) => setGlobalSearch(e.target.value)}
                            onKeyDown={onSearch}
                        />
                    </div>

                    <ul className="nav-menu">
                        <li className="nav-menu-item">
                            <Link to="/" className="nav-link">
                                Home
                            </Link>
                        </li>

                        <li className="nav-menu-item">
                            <Link to="/products" className="nav-link">
                                Products
                            </Link>
                        </li>

                        <li className="nav-menu-item">
                            <Link to="/cart" className="nav-link">
                                Cart
                                {renderCartIcon()}
                            </Link>
                        </li>
                        <li className="nav-menu-item">
                            <Link to="/orders" className="nav-link">
                                My Orders
                            </Link>
                        </li>
                        <li className="nav-menu-item">
                            <Link to="/profile" className="nav-link">
                                Profile
                            </Link>
                        </li>
                        <li className="nav-menu-item">
                            <Link to="/seller" className="nav-link">
                                Seller
                            </Link>
                        </li>
                    </ul>
                    <button type="button" className="logout-desktop-btn" onClick={onClickLogout}>
                        Logout
                    </button>
                </div>
            </div>
            <div className="nav-menu-mobile">
                <ul className="nav-menu-list-mobile">
                    <li className="nav-menu-item-mobile">
                        <Link to="/" className="nav-link">
                            <img
                                src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-home-icon.png"
                                alt="nav home"
                                className="nav-bar-img"
                            />
                        </Link>
                    </li>

                    <li className="nav-menu-item-mobile">
                        <Link to="/products" className="nav-link">
                            <img
                                src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-products-icon.png"
                                alt="nav products"
                                className="nav-bar-img"
                            />
                        </Link>
                    </li>
                    <li className="nav-menu-item-mobile">
                        <Link to="/orders" className="nav-link">
                            <span style={{ fontSize: '20px' }}>📦</span>
                        </Link>
                    </li>
                    <li className="nav-menu-item-mobile">
                        <Link to="/cart" className="nav-link">
                            <img
                                src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-cart-icon.png"
                                alt="nav cart"
                                className="nav-bar-img"
                            />
                            {renderCartIcon()}
                        </Link>
                    </li>
                    <li className="nav-menu-item-mobile">
                        <Link to="/seller" className="nav-link">
                            <span style={{ fontSize: '20px' }}>🏪</span>
                        </Link>
                    </li>
                </ul>
            </div>
        </nav>
    )
}

export default Header
