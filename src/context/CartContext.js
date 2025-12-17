import React from 'react'

const CartContext = React.createContext({
    cartList: [],
    addCartItem: () => {},
    removeCartItem: () => {},
    incrementCartItemQuantity: () => {},
    decrementCartItemQuantity: () => {},
    wishlistList: [],
    addWishlistItem: () => {},
    removeWishlistItem: () => {},
})

export default CartContext
