import { useState, useEffect } from 'react'
import Cookies from 'js-cookie'
import { useNavigate, Link } from 'react-router-dom'
import { useGoogleLogin } from '@react-oauth/google'

import API_BASE_URL from '../../config/api'

import './index.css'

const images = [
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2071&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2070&auto=format&fit=crop',
]

const LoginForm = () => {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [showSubmitError, setShowSubmitError] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')
    const [currentImageIndex, setCurrentImageIndex] = useState(0)

    const navigate = useNavigate()

    const onSubmitSuccess = (jwtToken) => {
        Cookies.set('nxt_trendz_token', jwtToken, {
            expires: 30,
            path: '/',
        })
        console.log('[LoginForm] Cookie Set. verification:', Cookies.get('nxt_trendz_token'))
        navigate('/', { replace: true })
    }

    const onSubmitFailure = (errorMessage) => {
        setShowSubmitError(true)
        setErrorMsg(errorMessage)
    }

    // Carousel Timer
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentImageIndex((prev) => (prev + 1) % images.length)
        }, 4000)
        return () => clearInterval(timer)
    }, [])

    // Check auth on mount via API instead of cookie
    // Check auth on mount via Cookie (matches ProtectedRoute logic)
    useEffect(() => {
        const jwtToken = Cookies.get('nxt_trendz_token')
        if (jwtToken) {
            navigate('/', { replace: true })
        }
    }, [navigate])

    const submitForm = async (event) => {
        event.preventDefault()
        const userDetails = { username, password }
        const url = `${API_BASE_URL}/users/login`
        const options = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include', // Important
            body: JSON.stringify(userDetails),
        }

        try {
            const response = await fetch(url, options)
            const data = await response.json() // Restored missing line
            console.log('Backend Response:', data)
            if (response.ok === true) {
                console.log('Login Success! Token:', data.jwt_token)
                onSubmitSuccess(data.jwt_token)
            } else {
                onSubmitFailure(data.error_msg)
            }
        } catch (e) {
            onSubmitFailure('Connection Error')
        }
    }

    const googleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                const url = `${API_BASE_URL}/users/google-login`
                const options = {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ access_token: tokenResponse.access_token }),
                }
                const response = await fetch(url, options)
                const data = await response.json()

                if (response.ok === true) {
                    onSubmitSuccess(data.jwt_token)
                } else {
                    onSubmitFailure(data.error_msg)
                }
            } catch (error) {
                onSubmitFailure('Google Login Failed')
            }
        },
        onError: () => onSubmitFailure('Google Login Failed'),
    })

    return (
        <div className="split-screen-container">
            {/* Left Box: Carousel Banner */}
            <div
                className="left-panel"
                style={{ backgroundImage: `url(${images[currentImageIndex]})` }}
            >
                <div className="banner-overlay">
                    <div className="banner-logo-container">
                        <img
                            src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-logo-img.png"
                            alt="logo"
                            className="banner-logo"
                        />
                    </div>
                    <div className="banner-text">
                        <h1>
                            Capturing Moments,
                            <br />
                            Creating Memories
                        </h1>
                        <div className="carousel-indicators">
                            {images.map((_, index) => (
                                <span
                                    key={index}
                                    className={`dot ${index === currentImageIndex ? 'active' : ''}`}
                                    onClick={() => setCurrentImageIndex(index)}
                                ></span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Box: Form */}
            <div className="right-panel">
                <div className="form-wrapper">
                    <h1 className="form-heading">Sign in</h1>
                    <p className="form-subheading">
                        New to Nxt Trendz?{' '}
                        <Link to="/register" className="highlight-link">
                            Create an account
                        </Link>
                    </p>

                    <form onSubmit={submitForm} className="login-form">
                        <div className="input-group">
                            <input
                                type="text"
                                className="styled-input"
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>

                        <div className="input-group">
                            <input
                                type="password"
                                className="styled-input"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <div className="form-actions">
                            <label className="checkbox-container">
                                <input type="checkbox" />
                                <span className="checkmark"></span>
                                Remember me
                            </label>
                            <Link to="/forgot-password" className="forgot-link">
                                Forgot password?
                            </Link>
                        </div>

                        <button type="submit" className="submit-btn">
                            Sign In
                        </button>

                        {showSubmitError && <p className="error-text">{errorMsg}</p>}

                        <div className="divider">
                            <span>Or sign in with</span>
                        </div>

                        <div className="social-buttons">
                            <button
                                type="button"
                                className="social-btn"
                                onClick={() => googleLogin()}
                            >
                                <img
                                    src="https://img.icons8.com/color/48/000000/google-logo.png"
                                    alt="Google"
                                />
                                Google
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default LoginForm
