import { Navigate, Outlet } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Cookies from 'js-cookie'
import API_BASE_URL from '../../config/api'

const ProtectedRoute = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(null)

    useEffect(() => {
        const checkAuth = async () => {
            const jwtToken = Cookies.get('nxt_trendz_token')
            console.log('[ProtectedRoute] Checking Token:', jwtToken) // Debug Log

            if (!jwtToken) {
                console.log('[ProtectedRoute] No Token Found. Redirecting to Login.')
                setIsAuthenticated(false)
                return
            }

            try {
                console.log('[ProtectedRoute] Verifying with Backend...')
                const response = await fetch(`${API_BASE_URL}/users/me`, {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`,
                    },
                })
                if (response.ok) {
                    setIsAuthenticated(true)
                } else {
                    // Token invalid or backend rejected it (401/500)
                    console.log('[ProtectedRoute] Verification Failed. Clearing Cookie.')
                    Cookies.remove('nxt_trendz_token') // BREAK THE LOOP
                    setIsAuthenticated(false)
                }
            } catch (error) {
                console.log('[ProtectedRoute] Connection Error. Clearing Cookie.')
                Cookies.remove('nxt_trendz_token') // Safety net
                setIsAuthenticated(false)
            }
        }
        checkAuth()
    }, [])

    if (isAuthenticated === null) {
        // Show nothing or a spinner while checking
        return null
    }

    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

export default ProtectedRoute
