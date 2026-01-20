const express = require('express')
const router = express.Router()
const { chatWithAssistant, semanticSearch } = require('../controllers/aiController')

// Public routes for MVP
router.post('/chat', chatWithAssistant)
router.post('/search', semanticSearch)

module.exports = router
