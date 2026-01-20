import { BsPlusSquare, BsDashSquare } from 'react-icons/bs'
import { AiFillCloseCircle } from 'react-icons/ai'

import CartContext from '../../context/CartContext'

import './index.css'

const CartItem = (props) => (
    <CartContext.Consumer>
        {(value) => {
            const { removeCartItem, addCartItem } = value
            const { cartItemDetails } = props
            const { id, title, brand, quantity, price, imageUrl, image_url } = cartItemDetails
            const image = imageUrl || image_url

            const onRemoveCartItem = () => {
                removeCartItem(id)
            }

            const onDecrementCartItemQuantity = () => {
                if (quantity > 1) {
                    addCartItem({ ...cartItemDetails, quantity: -1 })
                } else {
                    removeCartItem(id)
                }
            }

            const onIncrementCartItemQuantity = () => {
                addCartItem({ ...cartItemDetails, quantity: 1 })
            }

            return (
                <li className="cart-item">
                    <img className="cart-product-image" src={image} alt={title} />
                    <div className="cart-item-details-container">
                        <div className="cart-product-title-brand-container">
                            <p className="cart-product-title">{title}</p>
                            <p className="cart-product-brand">by {brand}</p>
                        </div>
                        <div className="cart-quantity-container">
                            <button
                                type="button"
                                className="quantity-controller-button"
                                onClick={onDecrementCartItemQuantity}
                            >
                                <BsDashSquare color="#52606D" size={12} />
                            </button>
                            <p className="cart-quantity">{quantity}</p>
                            <button
                                type="button"
                                className="quantity-controller-button"
                                onClick={onIncrementCartItemQuantity}
                            >
                                <BsPlusSquare color="#52606D" size={12} />
                            </button>
                        </div>
                        <div className="total-price-remove-container">
                            <p className="cart-total-price">Rs {price * quantity}/-</p>
                            <button
                                className="remove-button"
                                type="button"
                                onClick={onRemoveCartItem}
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                    <button className="delete-button" type="button" onClick={onRemoveCartItem}>
                        <AiFillCloseCircle color="#616E7C" size={20} />
                    </button>
                </li>
            )
        }}
    </CartContext.Consumer>
)

export default CartItem
