import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Cookies from 'js-cookie'
import API_BASE_URL from './config/api'

import LoginForm from './components/LoginForm'
import RegisterForm from './components/RegisterForm'
import Home from './components/Home'
import Products from './components/Products'
import ProductItemDetails from './components/ProductItemDetails'
import Cart from './components/Cart'
import NotFound from './components/NotFound'
import ProtectedRoute from './components/ProtectedRoute'
import CartContext from './context/CartContext'
import Profile from './components/Profile'
import ForgotPassword from './components/ForgotPassword'
import Checkout from './components/Checkout'
import Orders from './components/Orders'
import SellerDashboard from './components/SellerDashboard'
import Wishlist from './components/Wishlist'
import Subscription from './components/Subscription'
import PhotoStudio from './components/PhotoStudio'
import PrimeDealsSection from './components/PrimeDealsSection'
import AiChatWidget from './components/AiChatWidget'

import './App.css'

const App = () => {
    const [cartList, setCartList] = useState([])
    const [wishlistList, setWishlistList] = useState([])

    // Fetch Wishlist on Mount/Login
    const fetchWishlist = async () => {
        const jwtToken = Cookies.get('nxt_trendz_token')
        if (jwtToken) {
            const url = `${API_BASE_URL}/users/wishlist`
            const options = {
                headers: { Authorization: `Bearer ${jwtToken}` },
            }
            try {
                const response = await fetch(url, options)
                if (response.ok) {
                    const data = await response.json()
                    setWishlistList(data)
                }
            } catch (e) {
                console.error('Failed to fetch wishlist')
            }
        }
    }

    // Effect to load wishlist
    // Effect to load wishlist
    useEffect(() => {
        fetchWishlist()
    }, []) // Simplistic load. Ideally trigger on login success.

    const addCartItem = (product) => {
        setCartList((prevCartList) => {
            const productObject = prevCartList.find(
                (eachCartItem) => eachCartItem.id === product.id
            )
            if (productObject) {
                return prevCartList.map((eachCartItem) => {
                    if (productObject.id === eachCartItem.id) {
                        const updatedQuantity = eachCartItem.quantity + product.quantity
                        return { ...eachCartItem, quantity: updatedQuantity }
                    }
                    return eachCartItem
                })
            }
            return [...prevCartList, product]
        })
    }

    const removeCartItem = (id) => {
        setCartList((prevCartList) => prevCartList.filter((eachCartItem) => eachCartItem.id !== id))
    }

    const removeAllCartItems = () => {
        setCartList([])
    }

    const incrementCartItemQuantity = (id) => {
        setCartList((prevCartList) =>
            prevCartList.map((eachCartItem) => {
                if (id === eachCartItem.id) {
                    const updatedQuantity = eachCartItem.quantity + 1
                    return { ...eachCartItem, quantity: updatedQuantity }
                }
                return eachCartItem
            })
        )
    }

    const decrementCartItemQuantity = (id) => {
        setCartList((prevCartList) =>
            prevCartList.map((eachCartItem) => {
                if (id === eachCartItem.id) {
                    if (eachCartItem.quantity > 1) {
                        const updatedQuantity = eachCartItem.quantity - 1
                        return { ...eachCartItem, quantity: updatedQuantity }
                    }
                }
                return eachCartItem
            })
        )
        // Optional: Remove if quantity becomes 0? Usually handled by separate remove button or logic here.
        // For now, keeping minimum 1 as per standard pattern
    }

    // Wishlist Handlers
    const addWishlistItem = async (product) => {
        // Optimistic Update
        setWishlistList((prev) => [...prev, product])

        const jwtToken = Cookies.get('nxt_trendz_token')
        if (jwtToken) {
            try {
                await fetch(`${API_BASE_URL}/users/wishlist/${product.id}`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${jwtToken}` },
                })
            } catch (e) {
                console.error(e)
            }
        }
    }

    const removeWishlistItem = async (id) => {
        setWishlistList((prev) => prev.filter((item) => item.id !== id))

        const jwtToken = Cookies.get('nxt_trendz_token')
        if (jwtToken) {
            try {
                await fetch(`${API_BASE_URL}/users/wishlist/${id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${jwtToken}` },
                })
            } catch (e) {
                console.error(e)
            }
        }
    }

    return (
        <CartContext.Provider
            value={{
                cartList,
                addCartItem,
                removeCartItem,
                removeAllCartItems,
                wishlistList,
                addWishlistItem,
                removeWishlistItem,
                incrementCartItemQuantity,
                decrementCartItemQuantity,
            }}
        >
            <Routes>
                <Route exact path="/login" element={<LoginForm />} />
                <Route exact path="/register" element={<RegisterForm />} />
                <Route exact path="/forgot-password" element={<ForgotPassword />} />
                <Route element={<ProtectedRoute />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/products/:id" element={<ProductItemDetails />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/seller" element={<SellerDashboard />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/subscription" element={<Subscription />} />
                    <Route path="/ai-studio" element={<PhotoStudio />} />
                    <Route path="/prime-deals" element={<PrimeDealsSection />} />
                </Route>
                <Route path="/not-found" element={<NotFound />} />
                <Route path="*" element={<Navigate to="/not-found" />} />
            </Routes>
            <AiChatWidget />
        </CartContext.Provider>
    )
}

export default App
