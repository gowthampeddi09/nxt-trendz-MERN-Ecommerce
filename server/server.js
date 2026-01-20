const dotenv = require('dotenv')
const dotenvResult = dotenv.config()
const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const userRoutes = require('./routes/userRoutes')
const productRoutes = require('./routes/productRoutes')
const orderRoutes = require('./routes/orderRoutes')

const helmet = require('helmet')
const compression = require('compression')
const rateLimit = require('express-rate-limit')
const morgan = require('morgan')
const cookieParser = require('cookie-parser')

if (dotenvResult.error) {
    // console.error('Dotenv Error:', dotenvResult.error)
    // Suppress error in prod if we use env vars directly, but good to know
}

if (!process.env.JWT_SECRET) {
    console.error('FATAL ERROR: JWT_SECRET is not defined.')
    process.exit(1)
}

connectDB()

const app = express()

// CORS - Must be first to ensure headers are sent even on errors/limits
const allowedOrigins = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3001',
    'http://localhost:5000',
    'http://127.0.0.1:5000',
    process.env.CLIENT_URL,
    'https://nxt-trendz-mern-ecommerce.vercel.app',
].filter(Boolean)

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true)
            } else {
                console.log('Blocked Origin:', origin)
                callback(new Error('Not allowed by CORS'))
            }
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
)

// Security & Performance Middleware
app.use(helmet())
app.use(compression())
app.use(morgan('dev')) // Logger

// Rate Limiter
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Increased for dev
    message: 'Too many requests from this IP, please try again after 15 minutes',
})
app.use(limiter)
app.use(express.json())
app.use(cookieParser())

// Routes
const path = require('path')
const uploadRoutes = require('./routes/uploadRoutes')
const addressRoutes = require('./routes/addressRoutes')
const paymentRoutes = require('./routes/paymentRoutes')
const aiRoutes = require('./routes/aiRoutes')
const { notFound, errorHandler } = require('./middleware/errorMiddleware') // Import Error Middleware

app.use('/api/users', userRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/addresses', addressRoutes)
app.use('/api/payment', paymentRoutes)
app.use('/api/ai', aiRoutes)

// Make uploads folder static
const dirname = path.resolve()
app.use('/uploads', express.static(path.join(dirname, '/uploads')))

app.get('/', (req, res) => {
    res.send('Nxt Trendz Backend is Running!')
})

// Error Handling Middleware (Must be last)
app.use(notFound)
app.use(errorHandler)

// Start Server
// Start Server (with Socket.io)
const http = require('http')
const socket = require('./socket')

const PORT = process.env.PORT || 5000
const httpServer = http.createServer(app)
const io = socket.init(httpServer)

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id)
})

httpServer.listen(PORT, () => {
    console.log('Server (with Socket.io) is running on port ' + PORT)
})
