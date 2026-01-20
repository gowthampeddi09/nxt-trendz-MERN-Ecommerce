import { useState, useRef } from 'react'
import Header from '../Header'
import API_BASE_URL from '../../config/api'
import Cookies from 'js-cookie'
import { Plus, Trash2, Package } from 'lucide-react'
import ImageUploader from '../ImageUploader' // Added

import './index.css'

const SellerDashboard = () => {
    const [title, setTitle] = useState('')
    const [price, setPrice] = useState('')
    const [description, setDescription] = useState('')
    const [brand, setBrand] = useState('')
    const [category, setCategory] = useState('Clothing')
    const [stock, setStock] = useState('') // Added stock state
    const [imageUrl, setImageUrl] = useState('')

    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSubmitting(true)
        const jwtToken = Cookies.get('nxt_trendz_token')

        try {
            const response = await fetch(`${API_BASE_URL}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${jwtToken}`,
                },
                body: JSON.stringify({
                    title,
                    price: Number(price),
                    description,
                    brand,
                    category,
                    countInStock: Number(stock), // Added
                    image_url: imageUrl,
                }),
            })

            if (response.ok) {
                alert('Product Created Successfully!')
                setTitle('')
                setPrice('')
                setDescription('')
            } else {
                const data = await response.json()
                alert(data.error_msg || 'Failed to create product. (Are you an admin?)')
            }
        } catch (error) {
            console.error(error)
            alert('Failed to connect')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleMarkDelivered = async (orderId) => {
        if (!window.confirm('Mark this order as Delivered?')) return

        const jwtToken = Cookies.get('nxt_trendz_token')
        try {
            const response = await fetch(`${API_BASE_URL}/orders/${orderId}/deliver`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${jwtToken}` },
            })
            if (response.ok) {
                // Update local state to show 'Delivered' immediately
                setStats((prev) => ({
                    ...prev,
                    recentOrders: prev.recentOrders.map((order) =>
                        order.id === orderId ? { ...order, isDelivered: true } : order
                    ),
                }))
                alert('Order marked as Delivered!')
            } else {
                alert('Failed to update status')
            }
        } catch (error) {
            console.error(error)
            alert('Connection Failed')
        }
    }

    const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0, recentOrders: [] })

    // Fetch Stats on Mount
    useState(() => {
        const fetchStats = async () => {
            const jwtToken = Cookies.get('nxt_trendz_token')
            try {
                // Using the new stats endpoint
                const response = await fetch(`${API_BASE_URL}/orders/stats`, {
                    headers: { Authorization: `Bearer ${jwtToken}` },
                })
                const data = await response.json()
                if (response.ok) {
                    setStats(data)
                }
            } catch (e) {
                console.error('Failed to fetch stats')
            }
        }
        fetchStats()
    }, [])

    return (
        <>
            <Header />
            <div className="seller-container">
                <div className="seller-header">
                    <h1>
                        <Package className="w-6 h-6 inline mr-2" /> Seller Portal
                    </h1>
                    <p>Manage your inventory</p>
                </div>

                {/* Stats Section */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <h3>Total Revenue</h3>
                        <p className="stat-value">₹{stats.totalRevenue?.toLocaleString()}</p>
                    </div>
                    <div className="stat-card">
                        <h3>Total Orders</h3>
                        <p className="stat-value">{stats.totalOrders}</p>
                    </div>
                    <div className="stat-card">
                        <h3>Active Products</h3>
                        <p className="stat-value">--</p>
                    </div>
                </div>

                {/* Recent Orders Section */}
                <div className="recent-orders-section">
                    <h2>Recent Orders</h2>
                    <table className="orders-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Date</th>
                                <th>Amount</th>
                                <th>Payment</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.recentOrders?.length > 0 ? (
                                stats.recentOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>#{order.id.slice(-6).toUpperCase()}</td>
                                        <td>{new Date(order.date).toLocaleDateString()}</td>
                                        <td>₹{order.total}</td>
                                        <td>
                                            <span
                                                className={`status-badge ${
                                                    order.isPaid ? 'paid' : 'pending'
                                                }`}
                                            >
                                                {order.isPaid ? 'Paid' : 'Pending'}
                                            </span>
                                        </td>
                                        <td>
                                            {order.isDelivered ? (
                                                <span className="status-badge paid">Delivered</span>
                                            ) : (
                                                <button
                                                    className="action-btn"
                                                    onClick={() => handleMarkDelivered(order.id)}
                                                >
                                                    Mark Delivered
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="4"
                                        style={{ textAlign: 'center', padding: '20px' }}
                                    >
                                        No recent orders found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Add Product Form */}
                <div className="add-product-card">
                    <h2>Add New Product</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Product Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                className="seller-input"
                                placeholder="iPhone 15 Pro, Nike Air Max, etc."
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Price (Rs)</label>
                                <div className="input-icon-wrapper">
                                    <span className="currency-symbol">₹</span>
                                    <input
                                        type="number"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        required
                                        className="seller-input with-icon"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Stock Quantity</label>
                                <input
                                    type="number"
                                    value={stock}
                                    onChange={(e) => setStock(e.target.value)}
                                    required
                                    className="seller-input"
                                    placeholder="Available units"
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Brand</label>
                                <input
                                    type="text"
                                    value={brand}
                                    onChange={(e) => setBrand(e.target.value)}
                                    required
                                    className="seller-input"
                                    placeholder="Brand name"
                                />
                            </div>
                            <div className="form-group">
                                <label>Country of Origin</label>
                                <select className="seller-input">
                                    <option value="India (+91)">India (+91)</option>
                                    <option value="USA (+1)">USA (+1)</option>
                                    <option value="UK (+44)">UK (+44)</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Category</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="seller-input"
                            >
                                <option value="Clothing">Clothing</option>
                                <option value="Electronics">Electronics</option>
                                <option value="Appliances">Appliances</option>
                                <option value="Grocery">Grocery</option>
                                <option value="Toys">Toys</option>
                                <option value="Home">Home & Kitchen</option>
                                <option value="Beauty">Beauty</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Product Image</label>
                            <ImageUploader onUploadSuccess={(url) => setImageUrl(url)} />
                            {imageUrl && (
                                <p style={{ fontSize: '12px', color: '#10b981', marginTop: '5px' }}>
                                    Image uploaded successfully!
                                </p>
                            )}
                        </div>

                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                className="seller-input"
                                rows="4"
                                placeholder="Detailed product description..."
                            />
                        </div>

                        <button type="submit" className="create-btn" disabled={isSubmitting}>
                            {isSubmitting ? 'Creating...' : 'Create Product'}
                        </button>
                    </form>
                </div>
            </div>
        </>
    )
}

export default SellerDashboard
