const mongoose = require('mongoose')
const dotenv = require('dotenv')
const User = require('./models/User')
const Product = require('./models/Product')
const connectDB = require('./config/db')

dotenv.config()

connectDB()

const importData = async () => {
    try {
        // 1. Clear existing data
        await Product.deleteMany()
        await User.deleteMany()

        console.log('Data Destroyed!')

        // 2. Create Admin User
        // In a real app, password should be hashed. For now, we store plain or hash later.
        // Let's use bcrypt if installed, or plain for this step if I don't want to complicate imports yet.
        const bcrypt = require('bcrypt')
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash('password123', salt)

        const createdUsers = await User.insertMany([
            {
                username: 'rahul',
                password: hashedPassword,
                role: 'admin',
            },
            {
                username: 'gowtham',
                password: hashedPassword,
                role: 'user',
            }
        ])

        console.log('Users Imported!')

        // 3. Fetch Products from External API
        // Need to login first to get token
        console.log('Logging in to external API...')
        const loginRes = await fetch('https://apis.ccbp.in/login', {
            method: 'POST',
            body: JSON.stringify({ username: 'rahul', password: 'rahul@2021' }), // Common test credentials
            headers: {
                'Content-Type': 'application/json'
            }
        })

        if (!loginRes.ok) {
            throw new Error('Failed to login to external API to fetch data')
        }

        const loginData = await loginRes.json()
        const jwtToken = loginData.jwt_token
        console.log('Got JWT Token, fetching products...')

        // We need 'node-fetch' or just use 'axios' if installed? I didn't install axios/node-fetch in backend.
        // I only installed: express mongoose cors dotenv nodemon jsonwebtoken bcrypt
        // I need to install 'axios' to fetch data.
        // OR use built-in 'fetch' if Node 18+ (User has Node 20).

        console.log('Fetching products from external API...')
        // Support pagination or just fetch a large chunk. The API supports limit.
        const response = await fetch('https://apis.ccbp.in/products?limit=100', {
            headers: {
                Authorization: `Bearer ${jwtToken}`
            }
        })
        const data = await response.json()
        const products = data.products

        if (!products) {
            throw new Error('No products found in response')
        }

        // 4. Map and Insert Products
        // We need to fetch details for EACH product to get specific descriptions/similar products?
        // The list API returns basic info. The details API returns more. 
        // For a "startup" quality, we want rich data.
        // Let's fetch details for the first 20 items to save time, or all if fast.

        const detailedProducts = []
        console.log(`Processing ${products.length} products...`)

        for (const p of products) {
            // Fetch details
            const detailRes = await fetch(`https://apis.ccbp.in/products/${p.id}`, {
                headers: {
                    Authorization: `Bearer ${jwtToken}`
                }
            })
            if (detailRes.ok) {
                const detailData = await detailRes.json()
                // Dynamic Category Assignment
                const t = detailData.title.toLowerCase()
                let assignedCategory = 'Clothing' // Default

                if (t.includes('toy') || t.includes('game') || t.includes('bear') || t.includes('lego') || t.includes('rabbit')) {
                    assignedCategory = 'Toys'
                } else if (t.includes('shirt') || t.includes('trousers') || t.includes('dress') || t.includes('hoodie') || t.includes('fit') || t.includes('saree') || t.includes('kurta')) {
                    assignedCategory = 'Clothing'
                } else if (t.includes('mobile') || t.includes('phone') || t.includes('laptop') || t.includes('bluetooth') || t.includes('watch') || t.includes('speaker')) {
                    assignedCategory = 'Electronics'
                } else if (t.includes('mixer') || t.includes('grinder') || t.includes('fryer') || t.includes('iron')) {
                    assignedCategory = 'Appliances'
                } else if (t.includes('tea') || t.includes('chocolate') || t.includes('oil') || t.includes('sugar') || t.includes('almonds')) {
                    assignedCategory = 'Grocery'
                }

                detailedProducts.push({
                    id: detailData.id,
                    title: detailData.title,
                    brand: detailData.brand,
                    price: detailData.price,
                    image_url: detailData.image_url,
                    rating: detailData.rating,
                    category: assignedCategory,
                    description: detailData.description,
                    availability: detailData.availability,
                    total_reviews: detailData.total_reviews,
                    similar_products: detailData.similar_products.map(sp => ({
                        id: sp.id,
                        title: sp.title,
                        brand: sp.brand,
                        price: sp.price,
                        image_url: sp.image_url,
                        rating: sp.rating,
                        style: sp.style,
                        total_reviews: sp.total_reviews,
                        description: sp.description,
                        availability: sp.availability
                    }))
                })
            }
        }

        await Product.insertMany(detailedProducts)

        console.log('Products Imported!')
        process.exit()
    } catch (error) {
        console.error(`${error}`)
        process.exit(1)
    }
}

importData()
