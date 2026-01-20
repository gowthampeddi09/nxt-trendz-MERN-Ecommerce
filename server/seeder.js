const mongoose = require('mongoose')
const dotenv = require('dotenv')
const colors = require('colors')
// Node 18+ has fetch built-in, so no explicit require for 'axios' or 'node-fetch' is strictly needed.
const Product = require('./models/Product')

const User = require('./models/User')
const connectDB = require('./config/db')

dotenv.config()

// Hardcoded fallback in case API fails
const fallbackProducts = [
    {
        id: 1,
        image_url: 'https://assets.ccbp.in/frontend/react-js/ecommerce/clothes-cap.png',
        title: 'Wide Bowknot Hat',
        price: 288,
        brand: 'Sidewalk',
        rating: 4.5,
        category: 'Clothing',
        description: 'A stylish wide bowknot hat perfect for sunny days.',
        countInStock: 10,
        availability: 'In Stock',
    },
    {
        id: 2,
        image_url: 'https://assets.ccbp.in/frontend/react-js/ecommerce/clothes-hoodie.png',
        title: 'Plain Hoodie',
        price: 300,
        brand: 'Gap',
        rating: 4.1,
        category: 'Clothing',
        description: 'Comfortable plain hoodie for casual wear.',
        countInStock: 10,
        availability: 'In Stock',
    },
    // ... (Keep the list short for fallback)
]

const runSeeder = async () => {
    try {
        await connectDB()

        console.log('Clearing existing products...'.red.inverse)
        await Product.deleteMany()

        console.log('Finding a seller user...'.yellow)
        let seller = await User.findOne({})
        if (!seller) {
            console.log('Creating default admin...'.cyan)
            seller = await User.create({
                username: 'admin',
                password: 'password',
                name: 'Admin User',
                email: 'admin@example.com',
            })
        }

        console.log('Attempting to fetch data from External API...'.blue)
        let seedData = []

        try {
            // 1. Login to get Token
            // Adapting to standard CCBP login payload
            const loginResp = await fetch('https://apis.ccbp.in/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username: 'rahul', password: 'rahul@2021' }),
            })

            if (!loginResp.ok) throw new Error('Login failed')

            const loginData = await loginResp.json()
            const jwtToken = loginData.jwt_token

            // 2. Fetch Products
            const productResp = await fetch('https://apis.ccbp.in/products', {
                headers: {
                    Authorization: `Bearer ${jwtToken} `,
                },
            })

            if (!productResp.ok) throw new Error('Fetch products failed')

            const productData = await productResp.json()
            seedData = productData.products

            console.log(`Successfully fetched ${seedData.length} products from API!`.green.bold)
        } catch (apiError) {
            console.error(`API Fetch Failed: ${apiError.message} `.red)
            console.log('Using Fallback Data instead...'.yellow)
            seedData = fallbackProducts
        }

        // 3. Transform and Insert
        console.log('Inserting products...'.green)
        const finalProducts = seedData.map((p) => ({
            id: Number(p.id),
            title: p.title,
            brand: p.brand,
            price: p.price,
            image_url: p.image_url,
            rating: p.rating,
            category: p.category || 'Clothing', // Default if missing
            description: p.description || `Description for ${p.title}`, // Default if missing
            countInStock: 25,
            availability: 'In Stock',
            seller: seller._id,
            total_reviews: Math.floor(Math.random() * 50),
        }))

        await Product.insertMany(finalProducts)

        console.log('Data Imported Successfully!'.green.inverse)
        process.exit()
    } catch (err) {
        console.error(`${err} `.red.inverse)
        process.exit(1)
    }
}

runSeeder()
