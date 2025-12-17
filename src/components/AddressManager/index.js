import { useState, useEffect } from 'react'
import { Plus, Trash2, Pencil } from 'lucide-react'
import API_BASE_URL from '../../config/api'
import './index.css'

const AddressManager = ({ onSelectAddress, selectedAddressId }) => {
    const [addresses, setAddresses] = useState([])
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [errorMsg, setErrorMsg] = useState('')

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        street: '',
        city: '',
        state: '',
        zipCode: '',
        phone: '',
    })

    useEffect(() => {
        fetchAddresses()
    }, [])

    const fetchAddresses = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/addresses`, { credentials: 'include' })
            if (response.ok) {
                const data = await response.json()
                setAddresses(data)
                // Auto-select default if none selected
                if (!selectedAddressId && data.length > 0) {
                    const def = data.find((a) => a.isDefault) || data[0]
                    onSelectAddress(def)
                }
            }
        } catch (error) {
            console.error('Failed to fetch addresses')
        }
    }

    const resetForm = () => {
        setFormData({ name: '', street: '', city: '', state: '', zipCode: '', phone: '' })
        setShowForm(false)
        setEditingId(null)
        setErrorMsg('')
    }

    const handleEdit = (e, addr) => {
        e.stopPropagation()
        setFormData({
            name: addr.name,
            street: addr.street,
            city: addr.city,
            state: addr.state,
            zipCode: addr.zipCode,
            phone: addr.phone,
        })
        setEditingId(addr._id)
        setShowForm(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setErrorMsg('')

        // Regex Validation (Frontend)
        if (!/^[a-zA-Z\s]+$/.test(formData.name))
            return setErrorMsg('Name should only contain letters.')
        if (!/^\d{10}$/.test(formData.phone))
            return setErrorMsg('Phone Number must be exactly 10 digits.')
        if (!/^\d{6}$/.test(formData.zipCode))
            return setErrorMsg('Zip Code must be exactly 6 digits.')

        try {
            const url = editingId
                ? `${API_BASE_URL}/addresses/${editingId}`
                : `${API_BASE_URL}/addresses`

            const method = editingId ? 'PUT' : 'POST'

            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(formData),
            })

            const data = await response.json()

            if (response.ok) {
                if (editingId) {
                    setAddresses(addresses.map((a) => (a._id === editingId ? data : a)))
                } else {
                    setAddresses([...addresses, data])
                }
                onSelectAddress(data)
                resetForm()
            } else {
                setErrorMsg(data.error_msg || data.message || 'Failed to save address')
            }
        } catch (error) {
            setErrorMsg('Something went wrong. Please try again.')
        }
    }

    const handleDelete = async (e, id) => {
        e.stopPropagation()
        if (!window.confirm('Delete this address?')) return
        try {
            const response = await fetch(`${API_BASE_URL}/addresses/${id}`, {
                method: 'DELETE',
                credentials: 'include',
            })
            if (response.ok) {
                setAddresses(addresses.filter((a) => a._id !== id))
                if (selectedAddressId === id) onSelectAddress(null)
            }
        } catch (error) {
            alert('Failed to delete')
        }
    }

    return (
        <div className="address-manager">
            <h3>Select Shipping Address</h3>

            <div className="address-list">
                {addresses.map((addr) => (
                    <div
                        key={addr._id}
                        className={`address-card ${
                            selectedAddressId === addr._id ? 'selected' : ''
                        }`}
                        onClick={() => onSelectAddress(addr)}
                    >
                        <div className="address-header">
                            <span className="addr-name">{addr.name}</span>
                            <div className="card-actions">
                                <button
                                    className="icon-btn edit-btn"
                                    onClick={(e) => handleEdit(e, addr)}
                                >
                                    <Pencil size={16} />
                                </button>
                                <button
                                    className="icon-btn del-btn"
                                    onClick={(e) => handleDelete(e, addr._id)}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        <p>{addr.street}</p>
                        <p>
                            {addr.city}, {addr.state} - {addr.zipCode}
                        </p>
                        <p>Phone: {addr.phone}</p>
                        {selectedAddressId === addr._id && (
                            <div className="check-mark">Selected</div>
                        )}
                    </div>
                ))}
            </div>

            {!showForm ? (
                <button
                    className="add-addr-btn"
                    onClick={() => {
                        resetForm()
                        setShowForm(true)
                    }}
                >
                    <Plus size={18} /> Add New Address
                </button>
            ) : (
                <form onSubmit={handleSubmit} className="addr-form">
                    <h3 className="form-title">{editingId ? 'Edit Address' : 'Add New Address'}</h3>
                    {errorMsg && <p className="form-error">{errorMsg}</p>}

                    <div className="form-grid">
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                placeholder="e.g. John Doe"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Phone Number</label>
                            <input
                                placeholder="e.g. 9876543210"
                                value={formData.phone}
                                onChange={(e) =>
                                    setFormData({ ...formData, phone: e.target.value })
                                }
                                required
                            />
                        </div>
                        <div className="form-group full-width">
                            <label>Street Address</label>
                            <input
                                placeholder="e.g. Flat 304, Sunshine Apts"
                                value={formData.street}
                                onChange={(e) =>
                                    setFormData({ ...formData, street: e.target.value })
                                }
                                required
                            />
                        </div>
                        <div className="form-row-three">
                            <div className="form-group">
                                <label>City</label>
                                <input
                                    placeholder="City"
                                    value={formData.city}
                                    onChange={(e) =>
                                        setFormData({ ...formData, city: e.target.value })
                                    }
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>State</label>
                                <input
                                    placeholder="State"
                                    value={formData.state}
                                    onChange={(e) =>
                                        setFormData({ ...formData, state: e.target.value })
                                    }
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Zip Code</label>
                                <input
                                    placeholder="Zip"
                                    value={formData.zipCode}
                                    onChange={(e) =>
                                        setFormData({ ...formData, zipCode: e.target.value })
                                    }
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="cancel-btn" onClick={resetForm}>
                            Cancel
                        </button>
                        <button type="submit" className="save-btn">
                            {editingId ? 'Update Address' : 'Save Address'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}

export default AddressManager
