import { useState, useEffect, useContext } from 'react'
import Header from '../Header'
import Cookies from 'js-cookie'
import { User, Mail, Star, LogOut, Camera } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import CartContext from '../../context/CartContext'
import API_BASE_URL from '../../config/api'
import './index.css'

const Profile = () => {
    const navigate = useNavigate()
    const { wishlistList } = useContext(CartContext)
    const [user, setUser] = useState({
        username: '',
        email: '',
        role: '',
        joinDate: '',
        isPrime: false,
    })
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const getProfile = async () => {
            const jwtToken = Cookies.get('nxt_trendz_token')
            if (!jwtToken) return navigate('/login')

            try {
                const response = await fetch(`${API_BASE_URL}/users/me`, {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`,
                    },
                })

                if (response.ok) {
                    const data = await response.json()
                    setUser(data)
                } else {
                    // Fallback or Redirect
                }
            } catch (error) {
                console.error('Failed to fetch profile')
            } finally {
                setIsLoading(false)
            }
        }
        getProfile()
    }, [navigate])

    const handleLogout = () => {
        Cookies.remove('nxt_trendz_token')
        navigate('/login')
    }

    const handleImageUpload = async (event) => {
        const file = event.target.files[0]
        if (!file) return

        // Convert to Base64
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = async () => {
            const base64Image = reader.result

            // Upload to Backend
            const jwtToken = Cookies.get('nxt_trendz_token')
            try {
                const response = await fetch(`${API_BASE_URL}/users/profile`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${jwtToken}`,
                    },
                    body: JSON.stringify({ avatarUrl: base64Image }),
                })
                if (response.ok) {
                    const updatedUser = await response.json()
                    setUser(updatedUser)
                }
            } catch (error) {
                console.error('Failed to upload image')
            }
        }
    }

    const getInitials = (name) => {
        return name ? name.charAt(0).toUpperCase() : 'U'
    }

    if (isLoading) {
        return (
            <>
                <Header />
                <div
                    className="profile-container"
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '80vh',
                    }}
                >
                    <p style={{ color: 'white' }}>Loading Profile...</p>
                </div>
            </>
        )
    }

    return (
        <>
            <Header />
            <div className="profile-container">
                <div className="profile-card">
                    <div className="profile-header">
                        <div className="avatar-large">
                            {user.avatarUrl ? (
                                <img
                                    src={user.avatarUrl}
                                    alt="avatar"
                                    className="avatar-img-full"
                                />
                            ) : (
                                getInitials(user.username)
                            )}
                            <label htmlFor="avatar-upload" className="edit-avatar-badge">
                                <Camera className="w-4 h-4" />
                            </label>
                            <input
                                id="avatar-upload"
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={handleImageUpload}
                            />
                        </div>
                        <h1>{user.username}</h1>
                        <span className="role-badge">
                            {user.isPrime ? (
                                <span className="prime-tag">Prime Member</span>
                            ) : (
                                'Member'
                            )}
                        </span>
                    </div>

                    <div className="profile-details">
                        <div className="detail-item">
                            <Mail className="detail-icon" />
                            <div>
                                <label>Email</label>
                                <p>{user.email}</p>
                            </div>
                        </div>
                        <div className="detail-item">
                            <Star className="detail-icon" />
                            <div>
                                <label>Wishlist Items</label>
                                <p>{wishlistList.length}</p>
                            </div>
                        </div>
                    </div>

                    <div className="profile-actions">
                        {!user.isPrime && (
                            <button
                                className="upgrade-btn"
                                onClick={() => navigate('/subscription')}
                            >
                                Upgrade to Prime
                            </button>
                        )}
                        <button className="logout-btn-large" onClick={handleLogout}>
                            <LogOut className="w-4 h-4 mr-2" /> Logout
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Profile
