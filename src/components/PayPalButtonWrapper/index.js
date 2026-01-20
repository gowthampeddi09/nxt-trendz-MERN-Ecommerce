import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js'
import './index.css'

const initialOptions = {
    'client-id': 'AZci0Wh3wh7rU6xogYKK4KVk6clt4pXJAS69039KH4ijiVTWViicrALauCVcXe2mCY834-egb-FRx158',
    currency: 'USD',
    intent: 'capture',
}

const PayPalButtonWrapper = ({ amount, onSuccess, onError }) => {
    const styles = {
        layout: 'vertical',
        color: 'blue',
        shape: 'rect',
        label: 'paypal',
        height: 45,
    }

    // Convert INR to USD roughly for Sandbox testing (simulating 1 USD = 80 INR)
    const amountInUSD = (amount / 84).toFixed(2)

    return (
        <div className="paypal-button-container" style={{ minHeight: '150px' }}>
            {/* Use a key to force re-render only if amount changes significantly impact script (unlikely here) */}
            <PayPalScriptProvider options={initialOptions}>
                <PayPalButtons
                    style={styles}
                    forceReRender={[amountInUSD]}
                    createOrder={(data, actions) => {
                        return actions.order.create({
                            purchase_units: [
                                {
                                    description: 'Nxt Trendz Order',
                                    amount: {
                                        value: amountInUSD,
                                    },
                                },
                            ],
                        })
                    }}
                    onApprove={(data, actions) => {
                        return actions.order.capture().then((details) => {
                            onSuccess(details)
                        })
                    }}
                    onError={(err) => {
                        console.error('PayPal Error:', err)
                        if (onError) onError(err)
                    }}
                />
            </PayPalScriptProvider>
        </div>
    )
}

export default PayPalButtonWrapper
