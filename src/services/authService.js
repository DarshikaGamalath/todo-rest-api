
import jwt from 'jsonwebtoken'

// Temporary users for assignment login
const users = [
    { id: 1, username: 'alice', password: 'alice123' },
    { id: 2, username: 'bob', password: 'bob123' }
]

// Store valid refresh tokens
const refreshTokens = new Set()

// Generate access token
function generateAccessToken(user) {
    return jwt.sign(
        { id: user.id, username: user.username },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m' }
    )
}

// Generate refresh token
function generateRefreshToken(user) {
    return jwt.sign(
        { id: user.id, username: user.username, type: 'refresh' },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
    )
}

// Login
export function login(username, password) {
    const user = users.find(
        item => item.username === username && item.password === password
    )

    if (!user) {
        return null
    }

    const accessToken = generateAccessToken(user)
    const refreshToken = generateRefreshToken(user)

    refreshTokens.add(refreshToken)

    return {
        access_token: accessToken,
        refresh_token: refreshToken,
        token_type: 'Bearer',
        expires_in: 900
    }
}

// Refresh access token
export function refreshAccessToken(refreshToken) {
    if (!refreshTokens.has(refreshToken)) {
        return null
    }

    try {
        const decoded = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET
        )

        if (decoded.type !== 'refresh') {
            return null
        }

        const user = users.find(item => item.id === decoded.id)

        if (!user) {
            return null
        }

        // Rotate refresh token
        refreshTokens.delete(refreshToken)

        const newAccessToken = generateAccessToken(user)
        const newRefreshToken = generateRefreshToken(user)

        refreshTokens.add(newRefreshToken)

        return {
            access_token: newAccessToken,
            refresh_token: newRefreshToken,
            token_type: 'Bearer',
            expires_in: 900
        }
    } catch {
        return null
    }
}

// Logout
export function logout(refreshToken) {
    if (!refreshToken) {
        return false
    }

    return refreshTokens.delete(refreshToken)
}
