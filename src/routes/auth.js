
import express from 'express'
import rateLimit from 'express-rate-limit'

import {
    login,
    refreshAccessToken,
    logout
} from '../services/authService.js'

const router = express.Router()

// Rate limiter for authentication endpoints
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 10,                // Maximum 10 requests
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: 'Too many requests. Please try again later.'
    }
})

// Refresh token cookie settings
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/auth'
}

// Login endpoint
router.post('/login', authLimiter, (req, res) => {
    const { username, password } = req.body

    if (!username || !password) {
        return res.status(400).json({
            error: 'Username and password are required'
        })
    }

    const result = login(username, password)

    if (!result) {
        return res.status(401).json({
            error: 'Invalid username or password'
        })
    }

    const { refresh_token, ...response } = result

    return res
        .cookie('refresh_token', refresh_token, cookieOptions)
        .status(200)
        .json(response)
})

// Refresh endpoint
router.post('/refresh', authLimiter, (req, res) => {
    const refreshToken = req.cookies?.refresh_token

    if (!refreshToken) {
        return res.status(401).json({
            error: 'Refresh token is missing'
        })
    }

    const result = refreshAccessToken(refreshToken)

    if (!result) {
        res.clearCookie('refresh_token', cookieOptions)

        return res.status(401).json({
            error: 'Invalid or expired refresh token'
        })
    }

    const { refresh_token, ...response } = result

    return res
        .cookie('refresh_token', refresh_token, cookieOptions)
        .status(200)
        .json(response)
})

// Logout endpoint
router.post('/logout', (req, res) => {
    const refreshToken = req.cookies?.refresh_token

    logout(refreshToken)

    return res
        .clearCookie('refresh_token', cookieOptions)
        .status(200)
        .json({
            message: 'Logged out successfully'
        })
})

export default router
