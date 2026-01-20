const mongoose = require('mongoose')

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(
            process.env.MONGO_URI || 'mongodb://localhost:27017/nxt_trendz',
            {
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            }
        )
        console.log(`MongoDB Connected: ${conn.connection.host}`)
    } catch (error) {
        console.error(`Error: ${error.message} - Retrying in 5 seconds...`)
        setTimeout(connectDB, 5000)
    }
}

module.exports = connectDB
