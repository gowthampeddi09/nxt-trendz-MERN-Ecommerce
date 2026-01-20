import { useState, useEffect } from 'react'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { useSearchParams } from 'react-router-dom'
import Cookies from 'js-cookie'

import API_BASE_URL from '../../config/api'
import FiltersGroup from '../FiltersGroup'
import ProductCard from '../ProductCard'
import ProductsHeader from '../ProductsHeader'

import './index.css'

const categoryOptions = [
    { name: 'Clothing', categoryId: '1' },
    { name: 'Electronics', categoryId: '2' },
    { name: 'Appliances', categoryId: '3' },
    { name: 'Grocery', categoryId: '4' },
    { name: 'Toys', categoryId: '5' },
]

const sortbyOptions = [
    { optionId: 'PRICE_HIGH', displayText: 'Price (High-Low)' },
    { optionId: 'PRICE_LOW', displayText: 'Price (Low-High)' },
]

const ratingsList = [
    {
        ratingId: '4',
        imageUrl: 'https://assets.ccbp.in/frontend/react-js/rating-four-stars-img.png',
    },
    {
        ratingId: '3',
        imageUrl: 'https://assets.ccbp.in/frontend/react-js/rating-three-stars-img.png',
    },
    {
        ratingId: '2',
        imageUrl: 'https://assets.ccbp.in/frontend/react-js/rating-two-stars-img.png',
    },
    { ratingId: '1', imageUrl: 'https://assets.ccbp.in/frontend/react-js/rating-one-star-img.png' },
]

const apiStatusConstants = {
    initial: 'INITIAL',
    inprogress: 'IN PROGRESS',
    success: 'SUCCESS',
    failure: 'FAILURE',
}

const AllProductsSection = () => {
    const [productsList, setProductsList] = useState([])
    const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial)

    const [searchParams] = useSearchParams()
    const initialSearch = searchParams.get('search') || ''

    // Separate UI state from Fetch state
    const [searchInput, setSearchInput] = useState(initialSearch)

    // Fetch params combined state
    const [fetchParams, setFetchParams] = useState({
        activeOptionId: sortbyOptions[0].optionId,
        activeCategoryId: '',
        activeRatingId: '',
        dateSearch: initialSearch, // using dateSearch to denote 'committed search'
    })

    // To map back to usage in child components
    const { activeOptionId, activeCategoryId, activeRatingId } = fetchParams

    const getProducts = async () => {
        setApiStatus(apiStatusConstants.inprogress)
        const jwtToken = Cookies.get('jwt_token') || Cookies.get('nxt_trendz_token')

        // Note: using fetchParams state inside async function
        const {
            activeOptionId: sort,
            activeCategoryId: cat,
            activeRatingId: rate,
            dateSearch: search,
        } = fetchParams

        // HYBRID SEARCH STRATEGY
        // 1. If User Searches -> Use AI Semantic Search (Smart)
        // 2. If Filter/Sort only -> Use Standard DB Query (Fast)

        let apiUrl = `${API_BASE_URL}/products?sort_by=${sort}&category=${cat}&rating=${rate}&limit=100`
        let options = {
            headers: { Authorization: `Bearer ${jwtToken}` },
            method: 'GET',
        }

        try {
            let fetchedData = null

            if (search && search.trim().length > 0) {
                // Use AI Endpoint
                apiUrl = `${API_BASE_URL}/ai/search`
                options = {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${jwtToken}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ query: search }),
                }

                const response = await fetch(apiUrl, options)
                if (response.ok) {
                    const data = await response.json() // { results: [] }
                    fetchedData = { products: data.results }
                } else {
                    // Fallback to standard regex if AI fails
                    apiUrl = `${API_BASE_URL}/products?title_search=${search}`
                    const fbRes = await fetch(apiUrl, {
                        headers: { Authorization: `Bearer ${jwtToken}` },
                    })
                    if (fbRes.ok) fetchedData = await fbRes.json()
                }
            } else {
                // Standard Fetch
                const response = await fetch(apiUrl, options)
                if (response.ok) {
                    fetchedData = await response.json()
                }
            }

            if (fetchedData) {
                const updatedData = fetchedData.products.map((product) => ({
                    title: product.title,
                    brand: product.brand,
                    price: product.price,
                    id: product.id,
                    imageUrl: product.image_url,
                    rating: product.rating,
                }))
                setProductsList(updatedData)
                setApiStatus(apiStatusConstants.success)
            } else {
                setApiStatus(apiStatusConstants.failure)
            }
        } catch (e) {
            console.error(e)
            setApiStatus(apiStatusConstants.failure)
        }
    }

    // Sync with URL params
    useEffect(() => {
        const query = searchParams.get('search') || ''
        setSearchInput(query)
        setFetchParams((prev) => ({ ...prev, dateSearch: query }))
    }, [searchParams])

    useEffect(() => {
        getProducts()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchParams])

    // Removed redundant changeSearchInput/enterSearchInput handlers as they are no longer used by sidebar
    // But keeping setters if needed for internal logic, though Global Search drives via URL now.

    const changeCategory = (id) => {
        setFetchParams((prev) => ({ ...prev, activeCategoryId: id }))
    }

    const changeRating = (id) => {
        setFetchParams((prev) => ({ ...prev, activeRatingId: id }))
    }

    const changeSortby = (id) => {
        setFetchParams((prev) => ({ ...prev, activeOptionId: id }))
    }

    const changeSearchInput = (event) => {
        setSearchInput(event.target.value)
    }

    const enterSearchInput = (event) => {
        if (event.key === 'Enter') {
            setFetchParams((prev) => ({ ...prev, dateSearch: searchInput }))
        }
    }

    const clearFilter = () => {
        setSearchInput('')
        setFetchParams((prev) => ({
            ...prev,
            activeCategoryId: '',
            activeRatingId: '',
            dateSearch: '',
        }))
    }

    const renderProductsList = () => {
        return (
            <>
                {productsList.length === 0 ? (
                    <div className="no-products-view">
                        <img
                            src="https://assets.ccbp.in/frontend/react-js/nxt-trendz/nxt-trendz-no-products-view.png"
                            className="no-products-img"
                            alt="no products"
                        />
                        <h1 className="no-products-heading">No Products Found</h1>
                        <p className="no-products-description">
                            We could not find any products. Try other filters.
                        </p>
                    </div>
                ) : (
                    <div className="all-products-container">
                        <ProductsHeader
                            activeOptionId={activeOptionId}
                            sortbyOptions={sortbyOptions}
                            changeSortby={changeSortby}
                        />
                        <ul className="products-list">
                            {productsList.map((product) => (
                                <ProductCard productData={product} key={product.id} />
                            ))}
                        </ul>
                    </div>
                )}
            </>
        )
    }

    const renderLoader = () => (
        <div className="all-products-container">
            <SkeletonTheme baseColor="#1e293b" highlightColor="#334155">
                <div
                    className="products-loader-container"
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                        gap: '24px',
                        width: '100%',
                    }}
                >
                    {Array(6)
                        .fill()
                        .map((_, i) => (
                            <div key={i}>
                                <Skeleton
                                    height={200}
                                    borderRadius={12}
                                    style={{ marginBottom: 12 }}
                                />
                                <Skeleton height={24} width="80%" style={{ marginBottom: 8 }} />
                                <Skeleton height={20} width="60%" />
                            </div>
                        ))}
                </div>
            </SkeletonTheme>
        </div>
    )

    const renderFailureView = () => (
        <div className="products-error-view-container">
            <img
                src="https://assets.ccbp.in/frontend/react-js/nxt-trendz/nxt-trendz-products-error-view.png"
                alt="products failure"
                className="products-failure-img"
            />
            <h1 className="product-failure-heading-text">Oops! Something Went Wrong</h1>
            <p className="products-failure-description">
                We are having some trouble processing your request. Please try again.
            </p>
        </div>
    )

    const renderAllProducts = () => {
        switch (apiStatus) {
            case apiStatusConstants.success:
                return renderProductsList()
            case apiStatusConstants.failure:
                return renderFailureView()
            case apiStatusConstants.inprogress:
                return renderLoader()
            default:
                return null
        }
    }

    return (
        <div className="all-products-section">
            <FiltersGroup
                clearFilter={clearFilter}
                changeCategory={changeCategory}
                changeRating={changeRating}
                activeCategoryId={activeCategoryId}
                activeRatingId={activeRatingId}
                ratingsList={ratingsList}
                categoryOptions={categoryOptions}
            />

            {renderAllProducts()}
        </div>
    )
}

export default AllProductsSection
