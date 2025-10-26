const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Import the User model

/**
 * @description Protects routes by verifying JWT token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const protect = async (req, res, next) => {
    let token;

    // Check if authorization header exists and starts with 'Bearer'
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
        // Get token from header (e.g., "Bearer YOUR_TOKEN_STRING")
        token = req.headers.authorization.split(' ')[1];

        // Verify token using the secret from your .env
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find the user by ID from the token payload and attach to req.user
        // .select('-password') excludes the password hash from the user object
        req.user = await User.findById(decoded.id).select('-password');

        // If user not found (e.g., user deleted but token still valid)
        if (!req.user) {
        return res.status(401).json({ msg: 'Not authorized, user not found' });
        }

        next(); // Call next middleware/route handler
    } catch (error) {
        console.error('Token verification failed:', error.message);
        return res.status(401).json({ msg: 'Not authorized, token failed' });
    }
    }

    // If no token is provided
    if (!token) {
    return res.status(401).json({ msg: 'Not authorized, no token' });
    }
};

module.exports = protect;