import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import { BsPlusSquare, BsDashSquare } from 'react-icons/bs'

import API_BASE_URL from '../../config/api'
import CartContext from '../../context/CartContext'
import Header from '../Header'

import ReviewSection from '../ReviewSection' // Added import

import './index.css'

const apiStatusConstants = {
    initial: 'INITIAL',
    success: 'SUCCESS',
    failure: 'FAILURE',
    inProgress: 'IN_PROGRESS',
}

const ProductItemDetails = () => {
    const [productData, setProductData] = useState({})
    const [similarProductsData, setSimilarProductsData] = useState([])
    const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial)
    const [quantity, setQuantity] = useState(1)

    const { id } = useParams()

    useEffect(() => {
        getProductData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id])

    const getFormattedData = (data) => ({
        availability: data.availability,
        brand: data.brand,
        description: data.description,
        id: data.id,
        imageUrl: data.image_url,
        price: data.price,
        rating: data.rating,
        title: data.title,
        totalReviews: data.total_reviews,
        reviews: data.reviews || [], // Added reviews field
    })

    const getProductData = async () => {
        setApiStatus(apiStatusConstants.inProgress)
        const jwtToken = Cookies.get('jwt_token')
        const apiUrl = `${API_BASE_URL}/products/${id}`
        const options = {
            headers: {
                Authorization: `Bearer ${jwtToken}`,
            },
            method: 'GET',
        }
        const response = await fetch(apiUrl, options)
        if (response.ok) {
            const fetchedData = await response.json()
            const updatedData = getFormattedData(fetchedData)
            const updatedSimilarProductsData = fetchedData.similar_products.map(
                (eachSimilarProduct) => getFormattedData(eachSimilarProduct)
            )
            setProductData(updatedData)
            setSimilarProductsData(updatedSimilarProductsData)
            setApiStatus(apiStatusConstants.success)
        } else {
            setApiStatus(apiStatusConstants.failure)
        }
    }

    const onDecrementQuantity = () => {
        if (quantity > 1) {
            setQuantity((prev) => prev - 1)
        }
    }

    const onIncrementQuantity = () => {
        setQuantity((prev) => prev + 1)
    }

    const renderLoadingView = () => (
        <div className="products-details-loader-container">
            <Loader type="ThreeDots" color="#0b69ff" height="50" width="50" />
        </div>
    )

    const renderFailureView = () => (
        <div className="product-details-error-view-container">
            <img
                alt="error view"
                src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-error-view-img.png"
                className="error-view-image"
            />
            <h1 className="product-not-found-heading">Product Not Found</h1>
            <Link to="/products">
                <button type="button" className="button">
                    Continue Shopping
                </button>
            </Link>
        </div>
    )

    const renderProductDetailsView = () => (
        <CartContext.Consumer>
            {(value) => {
                const { addCartItem } = value
                const {
                    availability,
                    brand,
                    description,
                    imageUrl,
                    price,
                    rating,
                    title,
                    totalReviews,
                } = productData

                const onClickAddToCart = () => {
                    addCartItem({ ...productData, quantity })
                }

                return (
                    <div className="product-details-success-view">
                        <div className="product-details-container">
                            <img src={imageUrl} alt="product" className="product-image" />
                            <div className="product">
                                <h1 className="product-name">{title}</h1>
                                <p className="price-details">Rs {price}/-</p>
                                <div className="rating-and-reviews-count">
                                    <div className="rating-container">
                                        <p className="rating">{rating}</p>
                                        <img
                                            src="https://assets.ccbp.in/frontend/react-js/star-img.png"
                                            alt="star"
                                            className="star"
                                        />
                                    </div>
                                    <p className="reviews-count">{totalReviews} Reviews</p>
                                </div>
                                <p className="product-description">{description}</p>
                                <div className="label-value-container">
                                    <p className="label">Available:</p>
                                    <p className="value">{availability}</p>
                                </div>
                                <div className="label-value-container">
                                    <p className="label">Brand:</p>
                                    <p className="value">{brand}</p>
                                </div>
                                <hr className="horizontal-line" />
                                <div className="quantity-container">
                                    <button
                                        type="button"
                                        className="quantity-controller-button"
                                        onClick={onDecrementQuantity}
                                    >
                                        <BsDashSquare className="quantity-controller-icon" />
                                    </button>
                                    <p className="quantity">{quantity}</p>
                                    <button
                                        type="button"
                                        className="quantity-controller-button"
                                        onClick={onIncrementQuantity}
                                    >
                                        <BsPlusSquare className="quantity-controller-icon" />
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    className="button add-to-cart-btn"
                                    onClick={onClickAddToCart}
                                >
                                    ADD TO CART
                                </button>
                            </div>
                        </div>

                        <ReviewSection
                            reviews={productData.reviews}
                            onReviewAdded={getProductData}
                        />

                        <h1 className="similar-products-heading">Similar Products</h1>
                        <ul className="similar-products-list">
                            {similarProductsData.map((eachSimilarProduct) => (
                                <Link
                                    to={`/products/${eachSimilarProduct.id}`}
                                    className="similar-product-item"
                                    key={eachSimilarProduct.id}
                                    onClick={() => window.scrollTo(0, 0)}
                                >
                                    <img
                                        src={eachSimilarProduct.imageUrl}
                                        className="similar-product-image"
                                        alt={`similar product ${eachSimilarProduct.title}`}
                                    />
                                    <p className="similar-product-title">
                                        {eachSimilarProduct.title}
                                    </p>
                                    <p className="similar-product-brand">
                                        by {eachSimilarProduct.brand}
                                    </p>
                                    <div className="similar-product-price-rating-container">
                                        <p className="similar-product-price">
                                            Rs {eachSimilarProduct.price}/-
                                        </p>
                                        <div className="similar-product-rating-container">
                                            <p className="similar-product-rating">
                                                {eachSimilarProduct.rating}
                                            </p>
                                            <img
                                                src="https://assets.ccbp.in/frontend/react-js/star-img.png"
                                                alt="star"
                                                className="similar-product-star"
                                            />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </ul>
                    </div>
                )
            }}
        </CartContext.Consumer>
    )

    const renderProductDetails = () => {
        switch (apiStatus) {
            case apiStatusConstants.success:
                return renderProductDetailsView()
            case apiStatusConstants.failure:
                return renderFailureView()
            case apiStatusConstants.inProgress:
                return renderLoadingView()
            default:
                return null
        }
    }

    return (
        <>
            <Header />
            <div className="product-item-details-container">{renderProductDetails()}</div>
        </>
    )
}

export default ProductItemDetails
