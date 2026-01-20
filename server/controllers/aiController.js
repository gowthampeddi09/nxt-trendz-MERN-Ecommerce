const asyncHandler = require('../middleware/asyncHandler')
const Product = require('../models/Product')

// @desc    Chat with TrendzGPT (OpenRouter)
// @route   POST /api/ai/chat
// @access  Public (or Protected)
const chatWithAssistant = asyncHandler(async (req, res) => {
    const { message } = req.body

    // Check Config
    if (!process.env.OPENROUTER_API_KEY) {
        console.error('OPENROUTER_API_KEY is missing.')
        res.status(500)
        throw new Error('Server AI Configuration Error: Missing Token')
    }

    if (!message) {
        res.status(400)
        throw new Error('Message is required')
    }

    // 1. Retrieve Context
    // 1. Retrieve Context (Smart Mix)
    // Fetch 3 top-rated items from each major category to give AI a better world view
    const products = await Product.aggregate([
        {
            $match: {
                category: { $in: ['Clothing', 'Electronics', 'Toys', 'Grocery', 'Appliances'] },
            },
        },
        { $sort: { rating: -1 } },
        {
            $group: {
                _id: '$category',
                items: {
                    $push: {
                        title: '$title',
                        price: '$price',
                        category: '$category',
                        rating: '$rating',
                    },
                },
            },
        },
        { $project: { items: { $slice: ['$items', 3] } } }, // Top 3 per category
    ])

    // Flatten aggregation result
    const flatList = products.reduce((acc, curr) => acc.concat(curr.items), [])

    const context = flatList
        .map((p) => `- [${p.category}] ${p.title} ($${p.price}) (Rating: ${p.rating})`)
        .join('\n')

    // 2. Prompt Engineering
    const systemPrompt = `You are TrendzGPT, a helpful shopping assistant for Nxt Trendz. 
Here are some top products:
${context}
Rules: Recommend relevant products. Be concise. answer in 1-2 sentences.`

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'HTTP-Referer': 'http://localhost:3000', // Required by OpenRouter for stats
                'X-Title': 'Nxt Trendz Local',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'meta-llama/llama-3.2-3b-instruct:free', // Free Open Source Model
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: message },
                ],
                max_tokens: 200,
            }),
        })

        if (!response.ok) {
            const err = await response.text()
            throw new Error(`OpenRouter API Error: ${response.status} ${err}`)
        }

        const result = await response.json()
        const text = result.choices[0]?.message?.content || "Sorry, I couldn't think of anything."

        res.json({ reply: text.trim() })
    } catch (e) {
        console.error('[AI Generation Error]', e)
        res.status(500)
        throw new Error('AI Service Failed: ' + e.message)
    }
})

// @desc    Semantic Search (OpenRouter)
// @route   POST /api/ai/search
// @access  Public
const semanticSearch = asyncHandler(async (req, res) => {
    const { query } = req.body

    if (!process.env.OPENROUTER_API_KEY) {
        const fallback = await Product.find({ title: { $regex: query, $options: 'i' } }).limit(5)
        return res.json({ results: fallback })
    }

    const products = await Product.find({}).select('id title description category')
    const context = JSON.stringify(products.slice(0, 15))

    const systemPrompt = `You are a search engine.
Products: ${context}
Task: Return a JSON array of the top 3 Product IDs that match the user query.
Example: [1001, 2005]
JSON ONLY. No text.`

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'Nxt Trendz Local',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'meta-llama/llama-3.2-3b-instruct:free',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: query },
                ],
                max_tokens: 50,
            }),
        })

        const result = await response.json()
        const text = result.choices[0]?.message?.content || '[]'

        const cleanText = text.replace(/[^0-9,[\]]/g, '')
        const matchedIds = JSON.parse(cleanText)

        const results = await Product.find({ id: { $in: matchedIds } })
        res.json({ results })
    } catch (e) {
        console.error('AI Search Error', e)
        const fallback = await Product.find({ title: { $regex: query, $options: 'i' } }).limit(5)
        res.json({ results: fallback })
    }
})

module.exports = { chatWithAssistant, semanticSearch }
