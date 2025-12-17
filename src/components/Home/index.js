import { Link } from 'react-router-dom'
import { ShoppingBag, ArrowRight, Star, Zap } from 'lucide-react'
import Header from '../Header'

import './index.css'

const Home = () => {
    return (
        <>
            <Header />
            <div className="home-container">
                <div className="hero-content fade-in">
                    <div className="badge-container">
                        <span className="new-badge">
                            <Zap className="w-3 h-3 mr-1" /> New Season Available
                        </span>
                    </div>
                    <h1 className="home-heading">
                        Clothes That <br />
                        <span className="gradient-text">Get You Noticed</span>
                    </h1>
                    <p className="home-description">
                        Fashion is part of the daily air and it does not change all the time, with
                        all the events. You can even see the approaching of a revolution in clothes.
                        You can see and feel everything in clothes.
                    </p>
                    <div className="hero-actions">
                        <Link to="/products">
                            <button type="button" className="shop-now-button">
                                Shop Now <ArrowRight className="w-4 h-4 ml-2" />
                            </button>
                        </Link>
                        <div className="review-preview">
                            <div className="avatars">
                                <div className="avatar">A</div>
                                <div className="avatar">B</div>
                                <div className="avatar">C</div>
                            </div>
                            <div className="rating-text">
                                <div className="stars">
                                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                </div>
                                <span>Loved by 10k+ Customers</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="hero-image-container fade-in">
                    <div className="glass-card float-animation">
                        <img
                            src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-home-img.png"
                            alt="clothes that get you noticed"
                            className="home-desktop-img"
                        />
                    </div>
                    {/* Decorative Background Elements */}
                    <div className="blob blob-1"></div>
                    <div className="blob blob-2"></div>
                </div>
            </div>
        </>
    )
}

export default Home
