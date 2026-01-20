import { Link } from 'react-router-dom'
import { useContext } from 'react'
import { Heart } from 'lucide-react'
import CartContext from '../../context/CartContext'
import './index.css'

const ProductCard = (props) => {
    const { productData } = props
    const { title, brand, imageUrl, image_url, rating, price, id } = productData
    const image = imageUrl || image_url

    const { wishlistList, addWishlistItem, removeWishlistItem } = useContext(CartContext)
    const isWishlisted = wishlistList.some((item) => item.id === id)

    const toggleWishlist = (event) => {
        event.preventDefault()
        if (isWishlisted) {
            removeWishlistItem(id)
        } else {
            addWishlistItem(productData)
        }
    }

    return (
        <li className="product-item">
            <Link to={`/products/${id}`} className="link-item">
                <img src={image} alt={title} className="thumbnail" />

                <div className="product-header">
                    <h1 className="title">{title}</h1>
                    <button type="button" className="wishlist-btn" onClick={toggleWishlist}>
                        <Heart
                            size={22}
                            color={isWishlisted ? 'rgb(11, 105, 255)' : '#94a3b8'}
                            fill={isWishlisted ? 'rgb(11, 105, 255)' : 'none'}
                        />
                    </button>
                </div>

                <p className="brand">by {brand}</p>

                <div className="product-details">
                    <p className="price">Rs {price}/-</p>
                    <div className="rating-container">
                        <p className="rating">{rating}</p>
                        <img
                            src="https://assets.ccbp.in/frontend/react-js/star-img.png"
                            alt="star"
                            className="star"
                        />
                    </div>
                </div>
            </Link>
        </li>
    )
}
export default ProductCard
