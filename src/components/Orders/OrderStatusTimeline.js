import React from 'react'
import { Check, Clock, Package, Truck } from 'lucide-react'
import './OrderStatusTimeline.css'

const OrderStatusTimeline = ({ status, dates }) => {
    const steps = [
        { label: 'Pending', icon: Clock, key: 'Pending' },
        { label: 'Processed', icon: Package, key: 'Processed' },
        { label: 'Shipped', icon: Truck, key: 'Shipped' },
        { label: 'Delivered', icon: Check, key: 'Delivered' },
    ]

    const getCurrentStepIndex = () => {
        return steps.findIndex((step) => step.key === status)
    }

    const currentStep = getCurrentStepIndex()

    return (
        <div className="order-timeline">
            {steps.map((step, index) => {
                const Icon = step.icon
                const isActive = index <= currentStep
                const isCompleted = index < currentStep

                return (
                    <div key={step.key} className={`timeline-step ${isActive ? 'active' : ''}`}>
                        <div className="step-icon-container">
                            <div
                                className={`step-icon ${isCompleted ? 'completed' : ''} ${
                                    isActive ? 'current' : ''
                                }`}
                            >
                                <Icon size={16} />
                            </div>
                            {index < steps.length - 1 && (
                                <div
                                    className={`step-line ${isCompleted ? 'completed' : ''}`}
                                ></div>
                            )}
                        </div>
                        <div className="step-label">
                            <span className="label-text">{step.label}</span>
                            {isActive && dates[step.key] && (
                                <span className="step-date">
                                    {new Date(dates[step.key]).toLocaleDateString()}
                                </span>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

export default OrderStatusTimeline
