import { useContext } from 'react'
import CartContext from '../../context/CartContext'
import Header from '../Header'
import ProductCard from '../ProductCard'
import './index.css'

const Wishlist = () => {
    const { wishlistList } = useContext(CartContext)

    return (
        <>
            <Header />
            <div className="wishlist-container">
                <div className="wishlist-content">
                    <h1 className="wishlist-heading">My Wishlist</h1>
                    {wishlistList.length === 0 ? (
                        <div className="empty-wishlist-view">
                            <img
                                src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-empty-cart-img.png"
                                alt="empty wishlist"
                                className="empty-wishlist-img"
                            />
                            <p>Your wishlist is empty</p>
                        </div>
                    ) : (
                        <ul className="products-list">
                            {wishlistList.map((product) => (
                                <ProductCard productData={product} key={product.id} />
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </>
    )
}

export default Wishlist
