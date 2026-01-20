import { useState } from 'react'
import Header from '../Header'
import { Crown, Zap, Truck, Shield } from 'lucide-react'
import PayPalButtonWrapper from '../PayPalButtonWrapper'
import './index.css'

import API_BASE_URL from '../../config/api'
import Cookies from 'js-cookie'

const Subscription = () => {
    const [plan, setPlan] = useState('monthly')

    const handleSubscribe = async () => {
        // Mock Payment Integration
        const jwtToken = Cookies.get('nxt_trendz_token')

        try {
            const response = await fetch(`${API_BASE_URL}/users/mock-upgrade`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${jwtToken}`,
                    'Content-Type': 'application/json',
                },
            })

            if (response.ok) {
                alert('Mock Payment Integration: Subscription Successful! Welcome to Prime.')
                window.location.reload() // Reload to reflect changes
            } else {
                alert('Upgrade failed. Please try again.')
            }
        } catch (e) {
            console.error(e)
            alert('Connection failed')
        }
    }

    return (
        <>
            <Header />
            <div className="subscription-container">
                <div className="subscription-header">
                    <Crown className="crown-icon" />
                    <h1>Join Nxt Trendz Prime</h1>
                    <p>Unlock exclusive benefits, free delivery, and more.</p>
                </div>

                <div className="toggle-container">
                    <button
                        className={`toggle-btn ${plan === 'monthly' ? 'active' : ''}`}
                        onClick={() => setPlan('monthly')}
                    >
                        Monthly
                    </button>
                    <button
                        className={`toggle-btn ${plan === 'yearly' ? 'active' : ''}`}
                        onClick={() => setPlan('yearly')}
                    >
                        Yearly (Save 20%)
                    </button>
                </div>

                <div className="pricing-card">
                    <div className="price-tag">
                        <span className="currency">₹</span>
                        <span className="amount">{plan === 'monthly' ? '129' : '999'}</span>
                        <span className="period">/{plan === 'monthly' ? 'mo' : 'yr'}</span>
                    </div>

                    <ul className="features-list">
                        <li>
                            <Truck className="feature-icon" />
                            <span>Free Fast Delivery on all orders</span>
                        </li>
                        <li>
                            <Zap className="feature-icon" />
                            <span>Early access to Lightning Deals</span>
                        </li>
                        <li>
                            <Shield className="feature-icon" />
                            <span>Extended Warranty Protection</span>
                        </li>
                    </ul>

                    <div className="payment-form-container">
                        <h3>Secure Payment</h3>

                        <div className="subscription-summary">
                            <p>
                                You are upgrading to{' '}
                                <strong>{plan === 'monthly' ? 'Monthly' : 'Yearly'}</strong> Plan
                            </p>
                            <p className="total-amount-display">
                                Total to Pay: ₹{plan === 'monthly' ? '129' : '999'}
                            </p>
                        </div>

                        <PayPalButtonWrapper
                            amount={plan === 'monthly' ? 129 : 999}
                            onSuccess={handleSubscribe}
                            onError={() => alert('Payment failed. Please try again.')}
                        />

                        <div className="secure-badge">
                            <Shield className="w-3 h-3 mr-1" />
                            <span>Powered by PayPal Secure Payments</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Subscription
