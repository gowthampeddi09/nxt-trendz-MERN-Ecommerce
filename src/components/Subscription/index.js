import { useState } from 'react'
import Header from '../Header'
import { Crown, Zap, Truck, Shield, CreditCard } from 'lucide-react'
import './index.css'

const Subscription = () => {
    const [plan, setPlan] = useState('monthly')

    const handleSubscribe = () => {
        alert('Mock Payment Integration: Subscription Successful! Welcome to Prime.')
        // Logic to update user role/status in backend would go here.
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
                        <div className="card-input-wrapper">
                            <label>Cardholder Name</label>
                            <input type="text" placeholder="John Doe" className="input-field" />
                        </div>
                        <div className="card-input-wrapper">
                            <label>Card Number</label>
                            <div className="input-with-icon">
                                <CreditCard className="input-icon" />
                                <input
                                    type="text"
                                    placeholder="0000 0000 0000 0000"
                                    className="input-field pl-10"
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="card-input-wrapper">
                                <label>Expiry Date</label>
                                <input type="text" placeholder="MM/YY" className="input-field" />
                            </div>
                            <div className="card-input-wrapper">
                                <label>CVV</label>
                                <input type="text" placeholder="123" className="input-field" />
                            </div>
                        </div>

                        <button className="subscribe-btn" onClick={handleSubscribe}>
                            Pay {plan === 'monthly' ? '₹129' : '₹999'} & Start Trial
                        </button>

                        <div className="secure-badge">
                            <Shield className="w-3 h-3 mr-1" />
                            <span>256-bit SSL Encrypted Payment</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Subscription
