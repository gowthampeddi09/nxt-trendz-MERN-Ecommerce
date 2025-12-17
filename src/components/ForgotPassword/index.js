import { useState } from 'react'
import { Link } from 'react-router-dom'
import './index.css'

const ForgotPassword = () => {
    const [email, setEmail] = useState('')
    const [isSubmitted, setIsSubmitted] = useState(false)

    const handleSubmit = (e) => {
        e.preventDefault()
        // Here we would call the backend
        setIsSubmitted(true)
    }

    return (
        <div className="login-page-container">
            <div className="login-card">
                <img
                    src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-logo-img.png"
                    className="login-brand-logo"
                    alt="website logo"
                />
                <h1 className="login-heading">Reset Password</h1>

                {!isSubmitted ? (
                    <form onSubmit={handleSubmit} style={{ width: '100%' }}>
                        <p style={{ color: '#c9d1d9', fontSize: '14px', marginBottom: '16px' }}>
                            Enter the email address associated with your account and we'll send you
                            a link to reset your password.
                        </p>
                        <div className="form-group">
                            <label className="form-label" htmlFor="email">
                                Email address
                            </label>
                            <input
                                type="email"
                                id="email"
                                className="form-input"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="signin-btn">
                            Send Reset Link
                        </button>
                    </form>
                ) : (
                    <div style={{ textAlign: 'center', color: '#c9d1d9' }}>
                        <p>Check your email!</p>
                        <p style={{ fontSize: '14px', color: '#8b949e', margin: '10px 0' }}>
                            We have sent a password reset link to{' '}
                            <strong style={{ color: '#c9d1d9' }}>{email}</strong>.
                        </p>
                    </div>
                )}
                <div className="separator"></div>
                <Link to="/login" className="create-account-link" style={{ fontSize: '14px' }}>
                    Return to sign in
                </Link>
            </div>
        </div>
    )
}

export default ForgotPassword
