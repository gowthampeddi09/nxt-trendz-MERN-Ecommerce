import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API_BASE_URL from '../../config/api'

import './index.css'

const images = [
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2071&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2070&auto=format&fit=crop',
]

const RegisterForm = () => {
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showSubmitError, setShowSubmitError] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')
    const [currentImageIndex, setCurrentImageIndex] = useState(0)

    const navigate = useNavigate()

    // Carousel Timer
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentImageIndex((prev) => (prev + 1) % images.length)
        }, 4000)
        return () => clearInterval(timer)
    }, [])

    const onSubmitSuccess = () => {
        navigate('/login', { replace: true })
    }

    const onSubmitFailure = (errorMessage) => {
        setShowSubmitError(true)
        setErrorMsg(errorMessage)
    }

    const submitForm = async (event) => {
        event.preventDefault()
        const userDetails = { username, email, password }
        const url = `${API_BASE_URL}/users/register`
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
            const data = await response.json()
            if (response.ok === true) {
                onSubmitSuccess()
            } else {
                onSubmitFailure(data.error_msg)
            }
        } catch (e) {
            onSubmitFailure('Something went wrong. Please try again')
        }
    }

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
                            Join the Revolution,
                            <br />
                            Define Your Style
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
                    <h1 className="form-heading">Create Account</h1>
                    <p className="form-subheading">
                        Already have an account?{' '}
                        <Link to="/login" className="highlight-link">
                            Log in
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
                                type="email"
                                className="styled-input"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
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
                                <input type="checkbox" required />
                                <span className="checkmark"></span>I agree to the{' '}
                                <span className="highlight-link" style={{ marginLeft: '4px' }}>
                                    Terms & Conditions
                                </span>
                            </label>
                        </div>

                        <button type="submit" className="submit-btn">
                            Register And Fly
                        </button>

                        {showSubmitError && <p className="error-text">{errorMsg}</p>}
                    </form>
                </div>
            </div>
        </div>
    )
}

export default RegisterForm
