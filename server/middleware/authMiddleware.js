const jwt = require('jsonwebtoken')
const User = require('../models/User')

const protect = async (req, res, next) => {
    let token

    // Check for cookie first (Preferred)
    // Check for cookie first (Preferred)
    if (req.cookies.nxt_trendz_token) {
        token = req.cookies.nxt_trendz_token
    } else if (req.cookies.jwt_token) {
        token = req.cookies.jwt_token
    }
    // Fallback to Header (Legacy support)
    else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1]
    }

    if (token) {
        try {
            if (!process.env.JWT_SECRET) {
                throw new Error('JWT_SECRET is not defined in environment variables')
            }
            const decoded = jwt.verify(token, process.env.JWT_SECRET)
            req.user = await User.findById(decoded.id).select('-password')
            if (!req.user) {
                return res.status(401).json({ error_msg: 'Not authorized, user not found' })
            }
            next()
        } catch (error) {
            console.error(error)
            res.status(401).json({ error_msg: 'Not authorized, token failed' })
        }
    } else {
        res.status(401).json({ error_msg: 'Not authorized, no token' })
    }
}

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next()
    } else {
        res.status(401).json({ error_msg: 'Not authorized as an admin' })
    }
}

const prime = (req, res, next) => {
    if (req.user && (req.user.role === 'prime' || req.user.role === 'admin')) {
        next()
    } else {
        res.status(401).json({ error_msg: 'Prime access required' })
    }
}

module.exports = { protect, admin, prime }
