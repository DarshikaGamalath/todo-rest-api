
import { describe, test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'

import {
    getAllTodos,
    getTodosByState,
    createTodo,
    getTodoById,
    updateTodo,
    deleteTodo,
    resetTodos,
    toCsv
} from '../services/todos.js'

describe('Todo Service Tests', () => {

    // Reset todos before every test
    beforeEach(() => {
        resetTodos()
    })

    // 1. Test getAllTodos
    test('getAllTodos should return an array', () => {
        const todos = getAllTodos()

        assert.ok(Array.isArray(todos))
        assert.equal(todos.length, 0)
    })

    // 2. Test createTodo
    test('createTodo should create a new todo', () => {
        const todo = createTodo({
            title: 'Learn unit testing',
            description: 'Practise Node.js tests'
        })

        assert.equal(todo.title, 'Learn unit testing')
        assert.equal(todo.description, 'Practise Node.js tests')
        assert.equal(todo.state, 'todo')
        assert.ok(todo.id)
        assert.ok(todo.createdAt)
        assert.ok(todo.updatedAt)
    })

    // 3. Test getTodoById
    test('getTodoById should find an existing todo', () => {
        const todo = createTodo({
            title: 'Test todo'
        })

        const result = getTodoById(todo.id)

        assert.deepStrictEqual(result, todo)
    })

    // 4. Test getTodoById with missing ID
    test('getTodoById should return undefined for a missing ID', () => {
        const result = getTodoById('non-existing-id')

        assert.equal(result, undefined)
    })

    // 5. Test getTodosByState
    test('getTodosByState should filter todos by state', () => {
        createTodo({
            title: 'Finished task',
            state: 'done'
        })

        createTodo({
            title: 'Current task',
            state: 'doing'
        })

        const result = getTodosByState('done')

        assert.equal(result.length, 1)
        assert.ok(result.every(todo => todo.state === 'done'))
    })

    // 6. Test updateTodo
    test('updateTodo should update an existing todo', () => {
        const todo = createTodo({
            title: 'Old title'
        })

        const updated = updateTodo(todo.id, {
            title: 'New title',
            state: 'doing'
        })

        assert.equal(updated.title, 'New title')
        assert.equal(updated.state, 'doing')
    })

    // 7. Test updateTodo with missing ID
    test('updateTodo should return null for a missing ID', () => {
        const result = updateTodo('non-existing-id', {
            title: 'New title'
        })

        assert.equal(result, null)
    })

    // 8. Test deleteTodo
    test('deleteTodo should delete an existing todo', () => {
        const todo = createTodo({
            title: 'Todo to delete'
        })

        const result = deleteTodo(todo.id)

        assert.equal(result, true)
        assert.equal(getTodoById(todo.id), undefined)
    })

    // 9. Test deleteTodo with missing ID
    test('deleteTodo should return false for a missing ID', () => {
        const result = deleteTodo('non-existing-id')

        assert.equal(result, false)
    })

    // 10. Test updatedAt after updating
    test('updateTodo should change updatedAt', async () => {
        const todo = createTodo({
            title: 'Original title'
        })

        const originalUpdatedAt = todo.updatedAt

        // Wait briefly to ensure the timestamp changes
        await new Promise(resolve => setTimeout(resolve, 5))

        const updated = updateTodo(todo.id, {
            title: 'Updated title'
        })

        assert.ok(updated.updatedAt > originalUpdatedAt)
    })

    // 11. Test unrelated fields remain unchanged
    test('updateTodo should keep unrelated fields unchanged', () => {
        const todo = createTodo({
            title: 'Original title',
            description: 'Original description',
            state: 'todo'
        })

        const updated = updateTodo(todo.id, {
            title: 'New title'
        })

        assert.equal(updated.title, 'New title')
        assert.equal(updated.description, 'Original description')
        assert.equal(updated.state, 'todo')
    })

    // 12. Test deleting one todo does not delete others
    test('deleteTodo should keep other todos', () => {
        const firstTodo = createTodo({
            title: 'First todo'
        })

        const secondTodo = createTodo({
            title: 'Second todo'
        })

        deleteTodo(firstTodo.id)

        assert.equal(getTodoById(firstTodo.id), undefined)
        assert.deepStrictEqual(getTodoById(secondTodo.id), secondTodo)
        assert.equal(getAllTodos().length, 1)
    })

    // 13. Test CSV escaping
    test('toCsv should escape commas and quotation marks', () => {
        const todos = [{
            id: '123',
            title: 'Read "REST", guide',
            description: 'Learn CSV',
            state: 'todo',
            createdAt: new Date('2026-11-25T10:00:00Z'),
            updatedAt: new Date('2026-11-25T10:00:00Z')
        }]

        const csv = toCsv(todos)

        assert.ok(
            csv.includes('"Read ""REST"", guide"')
        )
    })

})
