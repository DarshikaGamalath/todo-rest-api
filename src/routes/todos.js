
import express from 'express'

import { authenticateToken } from '../middleware/authMiddleware.js'

import {
    getAllTodos,
    getTodosByState,
    createTodo,
    getTodoById,
    updateTodo,
    deleteTodo,
    toCsv
} from '../services/todos.js'

const router = express.Router()

router.use(authenticateToken)

const validStates = ['todo', 'doing', 'done']

// Get all todos or filter by state
router.get('/', (req, res) => {
    // Tell caches that the response depends on the Accept header
    res.vary('Accept')

    const state = req.query.state

    // Validate state parameter
    if (
        state !== undefined &&
        !validStates.includes(state)
    ) {
        return res.status(400).json({
            error: 'Invalid state. Use todo, doing, or done'
        })
    }

    // Get todos
    const todos = state === undefined
        ? getAllTodos()
        : getTodosByState(state)

    // Check the requested response format
    const format = req.accepts([
        'application/json',
        'text/csv'
    ])

    // Return CSV format
    if (format === 'text/csv') {
        res.type('text/csv')
        return res.send(toCsv(todos))
    }

    // Return JSON format
    if (format === 'application/json') {
        return res.json(todos)
    }

    // Unsupported response format
    return res.status(406).json({
        error: 'Not Acceptable. Use application/json or text/csv'
    })
})

// Create a new todo
router.post('/', (req, res) => {

    // Validate request body
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        return res.status(400).json({
            error: 'Request body must be a JSON object'
        })
    }

    const data = req.body

    // Validate title
    if (
        !data?.title ||
        typeof data.title !== 'string' ||
        !data.title.trim()
    ) {
        return res.status(400).json({
            error: 'Title is required'
        })
    }

    // Validate state
    if (
        data.state !== undefined &&
        !validStates.includes(data.state)
    ) {
        return res.status(400).json({
            error: 'Invalid state. Use todo, doing, or done'
        })
    }

    // Validate description
    if (
        data.description !== undefined &&
        typeof data.description !== 'string'
    ) {
        return res.status(400).json({
            error: 'Description must be a string'
        })
    }

    // Validate dueDate
    if (
        data.dueDate !== undefined &&
        (
            typeof data.dueDate !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate) ||
            isNaN(Date.parse(data.dueDate)) ||
            new Date(data.dueDate).toISOString().slice(0, 10) !== data.dueDate
        )
    ) {
        return res.status(400).json({
            error: 'Due date must be a valid date in YYYY-MM-DD format'
        })
    }

    const newTodo = createTodo(data)

    return res.status(201).json(newTodo)
})

// Get one todo by ID
router.get('/:id', (req, res) => {
    const todo = getTodoById(req.params.id)

    if (!todo) {
        return res.status(404).json({
            error: 'Todo not found'
        })
    }

    return res.json(todo)
})

// Update a todo
router.put('/:id', (req, res) => {

    // Validate request body
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        return res.status(400).json({
            error: 'Request body must be a JSON object'
        })
    }

    const data = req.body

    // Validate title
    if (
        data?.title !== undefined &&
        (
            typeof data.title !== 'string' ||
            !data.title.trim()
        )
    ) {
        return res.status(400).json({
            error: 'Title must be a non-empty string'
        })
    }

    // Validate state
    if (
        data?.state !== undefined &&
        !validStates.includes(data.state)
    ) {
        return res.status(400).json({
            error: 'Invalid state. Use todo, doing, or done'
        })
    }

    // Validate description
    if (
        data?.description !== undefined &&
        typeof data.description !== 'string'
    ) {
        return res.status(400).json({
            error: 'Description must be a string'
        })
    }

    // Validate dueDate
    if (
        data?.dueDate !== undefined &&
        (
            typeof data.dueDate !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate) ||
            isNaN(Date.parse(data.dueDate)) ||
            new Date(data.dueDate).toISOString().slice(0, 10) !== data.dueDate
        )
    ) {
        return res.status(400).json({
            error: 'Due date must be a valid date in YYYY-MM-DD format'
        })
    }

    const updatedTodo = updateTodo(req.params.id, data)

    if (!updatedTodo) {
        return res.status(404).json({
            error: 'Todo not found'
        })
    }

    return res.json(updatedTodo)
})

// Delete a todo
router.delete('/:id', (req, res) => {
    const deleted = deleteTodo(req.params.id)

    if (!deleted) {
        return res.status(404).json({
            error: 'Todo not found'
        })
    }

    return res.status(200).json({
        message: 'Todo deleted successfully'
    })
})

export default router
