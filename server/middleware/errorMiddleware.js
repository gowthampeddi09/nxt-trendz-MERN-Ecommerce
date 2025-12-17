
const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`)
    res.status(404)
    next(error)
}

const errorHandler = (err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode
    res.status(statusCode)

    console.error(err.stack)

    res.json({
        error_msg: err.message, // Standardized key 'error_msg' for frontend compatibility
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    })
}

module.exports = { notFound, errorHandler }
