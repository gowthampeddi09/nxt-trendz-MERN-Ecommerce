import { Component } from 'react'
import Cookies from 'js-cookie'
import { ThreeDots } from 'react-loader-spinner'
import Header from '../Header'
import API_BASE_URL from '../../config/api'
import OrderStatusTimeline from './OrderStatusTimeline'
import './index.css'

const apiStatusConstants = {
    initial: 'INITIAL',
    success: 'SUCCESS',
    failure: 'FAILURE',
    inProgress: 'IN_PROGRESS',
}

class Orders extends Component {
    constructor(props) {
        super(props)
        this.state = {
            ordersList: [],
            apiStatus: apiStatusConstants.initial,
        }

        this.getOrders = this.getOrders.bind(this)
        this.renderOrdersListView = this.renderOrdersListView.bind(this)
        this.renderLoadingView = this.renderLoadingView.bind(this)
        this.renderFailureView = this.renderFailureView.bind(this)
        this.renderAllOrders = this.renderAllOrders.bind(this)
    }

    componentDidMount() {
        this.getOrders()
    }

    async getOrders() {
        this.setState({
            apiStatus: apiStatusConstants.inProgress,
        })

        const jwtToken = Cookies.get('nxt_trendz_token')

        const apiUrl = `${API_BASE_URL}/orders/myorders`
        const options = {
            headers: {
                Authorization: `Bearer ${jwtToken}`,
            },
            method: 'GET',
        }

        try {
            const response = await fetch(apiUrl, options)
            if (response.ok) {
                const fetchedData = await response.json()
                this.setState({
                    ordersList: fetchedData,
                    apiStatus: apiStatusConstants.success,
                })
            } else {
                this.setState({
                    apiStatus: apiStatusConstants.failure,
                })
            }
        } catch (e) {
            this.setState({
                apiStatus: apiStatusConstants.failure,
            })
        }
    }

    renderOrdersListView() {
        const { ordersList } = this.state
        const shouldShowOrdersList = ordersList.length > 0

        return shouldShowOrdersList ? (
            <div className="orders-content">
                <h1 className="orders-heading">My Orders</h1>
                <ul className="orders-list">
                    {ordersList.map((order) => (
                        <li key={order._id} className="order-item">
                            <div className="order-header">
                                <p className="order-id">
                                    Order ID: #{order._id.slice(-6).toUpperCase()}
                                </p>
                                <p className="order-date">
                                    {new Date(order.createdAt).toLocaleDateString()}
                                </p>
                                <span
                                    className={`order-status ${order.isPaid ? 'paid' : 'pending'}`}
                                >
                                    {order.isPaid ? 'Paid' : 'Processing'}
                                </span>
                            </div>

                            <OrderStatusTimeline
                                status={
                                    order.status || (order.isDelivered ? 'Delivered' : 'Pending')
                                }
                                dates={{
                                    Pending: order.createdAt,
                                    Processed: order.processedAt,
                                    Shipped: order.shippedAt,
                                    Delivered: order.deliveredAt,
                                }}
                            />

                            <div className="order-products">
                                {order.orderItems.map((item) => (
                                    <div
                                        key={item.product || item._id}
                                        className="order-product-row"
                                    >
                                        <img
                                            src={item.image_url || item.imageUrl}
                                            alt={item.title}
                                            className="order-thumb"
                                        />
                                        <div className="order-details-col">
                                            <p className="order-product-name">{item.title}</p>
                                            <p className="order-qty">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="order-price">Rs {item.price}/-</p>
                                    </div>
                                ))}
                            </div>
                            <div className="order-footer">
                                <p className="total-label">Total Amount:</p>
                                <p className="total-value">Rs {order.totalPrice.toFixed(2)}/-</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        ) : (
            <div className="no-orders-view">
                <h1 className="no-orders-heading">No Orders Found</h1>
                <p className="no-orders-description">
                    Looks like you haven&apos;t placed any orders yet.
                </p>
            </div>
        )
    }

    renderLoadingView() {
        return (
            <div className="orders-loader-container">
                <ThreeDots color="#0b69ff" height="50" width="50" />
            </div>
        )
    }

    renderFailureView() {
        return (
            <div className="orders-error-view-container">
                <h1 className="orders-failure-heading-text">Oops! Something Went Wrong</h1>
                <p className="orders-failure-description">
                    We are having some trouble processing your request. Please try again.
                </p>
                <button type="button" className="orders-failure-button" onClick={this.getOrders}>
                    Retry
                </button>
            </div>
        )
    }

    renderAllOrders() {
        const { apiStatus } = this.state

        switch (apiStatus) {
            case apiStatusConstants.success:
                return this.renderOrdersListView()
            case apiStatusConstants.failure:
                return this.renderFailureView()
            case apiStatusConstants.inProgress:
                return this.renderLoadingView()
            default:
                return null
        }
    }

    render() {
        return (
            <>
                <Header />
                <div className="orders-container">{this.renderAllOrders()}</div>
            </>
        )
    }
}

export default Orders
