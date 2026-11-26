
import { v4 as uuidv4 } from 'uuid'

// Simulate the database
let todos = []

// Get all todos
export function getAllTodos() {
    return todos
}

// Get todos by state
export function getTodosByState(state) {
    return todos.filter(item => item.state === state)
}

// Create a new todo
export function createTodo(data) {
    const newTodo = {
        id: uuidv4(),
        title: data.title.trim(),
        description: data.description,
        state: data.state || 'todo',
        createdAt: new Date(),
        updatedAt: new Date(),
        dueDate: data.dueDate
    }

    todos.push(newTodo)

    return newTodo
}

// Get one todo by ID
export function getTodoById(id) {
    return todos.find(item => item.id === id)
}

// Update a todo
export function updateTodo(id, data) {
    const todo = getTodoById(id)

    if (!todo) {
        return null
    }

    if (data.title !== undefined) {
        todo.title = data.title.trim()
    }

    if (data.description !== undefined) {
        todo.description = data.description
    }

    if (data.dueDate !== undefined) {
        todo.dueDate = data.dueDate
    }

    if (data.state !== undefined) {
        todo.state = data.state
    }

    todo.updatedAt = new Date()

    return todo
}

// Delete a todo
export function deleteTodo(id) {
    const index = todos.findIndex(item => item.id === id)

    if (index === -1) {
        return false
    }

    todos.splice(index, 1)

    return true
}
// Reset todos for testing
export function resetTodos() {
    todos = []
}


const csvCell = value =>
    `"${String(value ?? '').replaceAll('"', '""')}"`

// Convert todos to CSV format
export function toCsv(todos) {
    const headers = [
        'id',
        'title',
        'description',
        'state',
        'createdAt',
        'updatedAt'
    ]

    const rows = todos.map(item => [
        item.id,
        item.title,
        item.description,
        item.state,
        item.createdAt.toISOString(),
        item.updatedAt.toISOString()
    ])

    return [
        headers.join(','),
        ...rows.map(row => row.map(csvCell).join(','))
    ].join('\n')
}

