import { useState } from 'react'
import Cookies from 'js-cookie'
import { useParams } from 'react-router-dom'
import API_BASE_URL from '../../config/api'
import './index.css'

const ReviewSection = ({ reviews = [], onReviewAdded }) => {
    const { id } = useParams()
    const [rating, setRating] = useState(5)
    const [comment, setComment] = useState('')
    const [imageUrl, setImageUrl] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [canReview, setCanReview] = useState(false)
    const [loadingAuth, setLoadingAuth] = useState(true)

    // Check if user is eligible to review on mount
    useState(() => {
        const checkEligibility = async () => {
            const jwtToken = Cookies.get('nxt_trendz_token')
            if (!jwtToken) {
                setLoadingAuth(false)
                return
            }

            try {
                const response = await fetch(`${API_BASE_URL}/products/${id}/check-purchased`, {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`,
                    },
                })
                if (response.ok) {
                    const data = await response.json()
                    setCanReview(data.canReview)
                }
            } catch (err) {
                console.error('Failed to check review eligibility', err)
            } finally {
                setLoadingAuth(false)
            }
        }
        checkEligibility()
    }, [id])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        const jwtToken = Cookies.get('nxt_trendz_token')
        if (!jwtToken) {
            setError('Please login to write a review')
            return
        }

        try {
            const response = await fetch(`${API_BASE_URL}/products/${id}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${jwtToken}`,
                },
                body: JSON.stringify({ rating, comment, imageUrl }),
            })

            const data = await response.json()

            if (response.ok) {
                setSuccess('Review submitted successfully!')
                setComment('')
                setImageUrl('')
                if (onReviewAdded) onReviewAdded() // Callback to refresh parent
            } else {
                setError(data.message || 'Failed to submit review')
            }
        } catch (err) {
            setError('Something went wrong')
        }
    }

    return (
        <div className="reviews-section">
            <h2 className="reviews-heading">Customer Reviews</h2>

            {/* Create Review Form - Conditionally Rendered */}
            {!loadingAuth && (
                <>
                    {canReview ? (
                        <form className="review-form" onSubmit={handleSubmit}>
                            <h3 className="form-title">Write a Review</h3>
                            {error && <p className="error-msg">{error}</p>}
                            {success && <p className="success-msg">{success}</p>}

                            <div className="form-group">
                                <label>Rating</label>
                                <select
                                    value={rating}
                                    onChange={(e) => setRating(e.target.value)}
                                    className="rating-select"
                                >
                                    <option value="5">5 - Excellent</option>
                                    <option value="4">4 - Very Good</option>
                                    <option value="3">3 - Good</option>
                                    <option value="2">2 - Fair</option>
                                    <option value="1">1 - Poor</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Comment</label>
                                <textarea
                                    rows="3"
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Share your thoughts..."
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Photo URL (Optional)</label>
                                <input
                                    type="text"
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                    placeholder="https://example.com/image.jpg"
                                />
                            </div>

                            <button type="submit" className="submit-review-btn">
                                Submit Review
                            </button>
                        </form>
                    ) : (
                        <div className="review-permission-notice">
                            <p>
                                You must purchase this verified product and have it delivered to
                                write a review.
                            </p>
                        </div>
                    )}
                </>
            )}

            {/* List Reviews */}
            <ul className="reviews-list">
                {reviews && reviews.length > 0 ? (
                    reviews.map((review, index) => (
                        <li key={index} className="review-item">
                            <div className="review-header">
                                <div className="reviewer-avatar">
                                    {review.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="reviewer-info">
                                    <p className="reviewer-name">{review.name}</p>
                                    <div className="review-stars">
                                        {[...Array(5)].map((_, i) => (
                                            <span
                                                key={i}
                                                className={
                                                    i < review.rating ? 'star filled' : 'star'
                                                }
                                            >
                                                ★
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <p className="review-date">
                                    {new Date(review.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                            <p className="review-comment">{review.comment}</p>
                            {review.imageUrl && (
                                <img
                                    src={review.imageUrl}
                                    alt="Review attachment"
                                    className="review-image"
                                />
                            )}
                        </li>
                    ))
                ) : (
                    <p className="no-reviews">
                        No reviews yet. Be the first to share your experience!
                    </p>
                )}
            </ul>
        </div>
    )
}

export default ReviewSection
