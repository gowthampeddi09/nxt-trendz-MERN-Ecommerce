const { z } = require('zod')

const addressSchema = z.object({
    name: z.string().min(3, 'Name must be at least 3 characters long'),
    street: z.string().min(5, 'Street address must be at least 5 characters'),
    city: z.string().min(2, 'City is required'),
    state: z.string().min(2, 'State is required'),
    zipCode: z.string().regex(/^\d{6}$/, 'Zip Code must be exactly 6 digits'),
    phone: z.string().regex(/^\d{10}$/, 'Phone Number must be exactly 10 digits')
})

module.exports = addressSchema
