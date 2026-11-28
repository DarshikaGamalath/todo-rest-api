
import { describe, test, before, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'

import app from '../app.js'
import { resetTodos } from '../services/todos.js'

let accessToken

describe('Todo API Integration Tests', () => {

    // Login before running the tests
    before(async () => {
        const res = await request(app)
            .post('/auth/login')
            .send({
                username: 'alice',
                password: 'alice123'
            })
            .expect(200)

        accessToken = res.body.access_token
    })

    // Helper function for authenticated requests
    function authRequest(method, path) {
        return request(app)[method](path)
            .set('Authorization', `Bearer ${accessToken}`)
    }

    // Reset todos before every test
    beforeEach(() => {
        resetTodos()
    })

    // 1. Test POST /todos
    test('POST /todos should create a new todo', async () => {
        const res = await authRequest('post', '/todos')
            .send({
                title: 'Integration test todo',
                description: 'Testing with Supertest'
            })
            .expect('Content-Type', /json/i)
            .expect(201)

        assert.equal(res.body.title, 'Integration test todo')
        assert.equal(res.body.state, 'todo')
        assert.ok(res.body.id)
    })

    // 2. Test GET /todos
    test('GET /todos should return an array of todos', async () => {
        await authRequest('post', '/todos')
            .send({ title: 'Todo for GET all test' })
            .expect(201)

        const res = await authRequest('get', '/todos')
            .expect('Content-Type', /json/i)
            .expect(200)

        assert.ok(Array.isArray(res.body))
        assert.equal(res.body.length, 1)
    })

    // 3. Test GET /todos/:id
    test('GET /todos/:id should return the correct todo', async () => {
        const created = await authRequest('post', '/todos')
            .send({ title: 'Todo for GET by ID test' })
            .expect(201)

        const res = await authRequest('get', `/todos/${created.body.id}`)
            .expect('Content-Type', /json/i)
            .expect(200)

        assert.equal(res.body.id, created.body.id)
        assert.equal(res.body.title, 'Todo for GET by ID test')
    })

    // 4. Test GET /todos?state=todo
    test('GET /todos?state=todo should filter todos', async () => {
        await authRequest('post', '/todos')
            .send({ title: 'Todo for filtering test' })
            .expect(201)

        const res = await authRequest('get', '/todos?state=todo')
            .expect(200)

        assert.equal(res.body.length, 1)
        assert.ok(res.body.every(todo => todo.state === 'todo'))
    })

    // 5. Test PUT /todos/:id
    test('PUT /todos/:id should update a todo', async () => {
        const created = await authRequest('post', '/todos')
            .send({ title: 'Original integration todo' })
            .expect(201)

        const res = await authRequest('put', `/todos/${created.body.id}`)
            .send({
                title: 'Updated integration test',
                state: 'doing'
            })
            .expect(200)

        assert.equal(res.body.title, 'Updated integration test')
        assert.equal(res.body.state, 'doing')
    })

    // 6. Test DELETE /todos/:id
    test('DELETE /todos/:id should delete a todo', async () => {
        const created = await authRequest('post', '/todos')
            .send({ title: 'Todo for DELETE test' })
            .expect(201)

        await authRequest('delete', `/todos/${created.body.id}`)
            .expect(200)

        await authRequest('get', `/todos/${created.body.id}`)
            .expect(404)
    })

    // 7. Test invalid POST request
    test('POST /todos should return 400 for an empty title', async () => {
        const res = await authRequest('post', '/todos')
            .send({ title: '' })
            .expect(400)

        assert.equal(res.body.error, 'Title is required')
    })

    // 8. Test invalid state filter
    test('GET /todos should return 400 for an invalid state', async () => {
        const res = await authRequest('get', '/todos?state=waiting')
            .expect(400)

        assert.equal(
            res.body.error,
            'Invalid state. Use todo, doing, or done'
        )
    })

    // 9. Test missing todo
    test('GET /todos/:id should return 404 for a missing todo', async () => {
        const res = await authRequest('get', '/todos/non-existing-id')
            .expect(404)

        assert.equal(res.body.error, 'Todo not found')
    })

    // 10. Test updating a missing todo
    test('PUT /todos/:id should return 404 for a missing todo', async () => {
        const res = await authRequest('put', '/todos/non-existing-id')
            .send({ title: 'Updated title' })
            .expect(404)

        assert.equal(res.body.error, 'Todo not found')
    })

    // 11. Test deleting a missing todo
    test('DELETE /todos/:id should return 404 for a missing todo', async () => {
        const res = await authRequest('delete', '/todos/non-existing-id')
            .expect(404)

        assert.equal(res.body.error, 'Todo not found')
    })

    // 12. Test invalid description when creating a todo
    test('POST /todos should return 400 for an invalid description', async () => {
        const res = await authRequest('post', '/todos')
            .send({
                title: 'Test todo',
                description: 123
            })
            .expect(400)

        assert.equal(res.body.error, 'Description must be a string')
    })

    // 13. Test invalid dueDate when creating a todo
    test('POST /todos should return 400 for an invalid dueDate', async () => {
        const res = await authRequest('post', '/todos')
            .send({
                title: 'Test todo',
                dueDate: '2026-15-40'
            })
            .expect(400)

        assert.equal(
            res.body.error,
            'Due date must be a valid date in YYYY-MM-DD format'
        )
    })

    // 14. Test invalid description when updating a todo
    test('PUT /todos/:id should return 400 for an invalid description', async () => {
        const created = await authRequest('post', '/todos')
            .send({ title: 'Test update' })
            .expect(201)

        const res = await authRequest('put', `/todos/${created.body.id}`)
            .send({ description: 123 })
            .expect(400)

        assert.equal(res.body.error, 'Description must be a string')
    })

    // 15. Test invalid dueDate when updating a todo
    test('PUT /todos/:id should return 400 for an invalid dueDate', async () => {
        const created = await authRequest('post', '/todos')
            .send({ title: 'Test update' })
            .expect(201)

        const res = await authRequest('put', `/todos/${created.body.id}`)
            .send({ dueDate: '2026-15-40' })
            .expect(400)

        assert.equal(
            res.body.error,
            'Due date must be a valid date in YYYY-MM-DD format'
        )
    })

    // 16. Test invalid state when creating a todo
    test('POST /todos should return 400 for an invalid state', async () => {
        const res = await authRequest('post', '/todos')
            .send({
                title: 'Test invalid state',
                state: 'waiting'
            })
            .expect(400)

        assert.equal(
            res.body.error,
            'Invalid state. Use todo, doing, or done'
        )
    })

    // 17. Test invalid state when updating a todo
    test('PUT /todos/:id should return 400 for an invalid state', async () => {
        const created = await authRequest('post', '/todos')
            .send({ title: 'Test update state' })
            .expect(201)

        const res = await authRequest('put', `/todos/${created.body.id}`)
            .send({ state: 'waiting' })
            .expect(400)

        assert.equal(
            res.body.error,
            'Invalid state. Use todo, doing, or done'
        )
    })

    // 18. Test null body when creating a todo
    test('POST /todos should return 400 for a null body', async () => {
        const res = await authRequest('post', '/todos')
            .set('Content-Type', 'application/json')
            .send('null')
            .expect(400)

        assert.equal(
            res.body.error,
            'Request body must be a JSON object'
        )
    })

    // 19. Test null body when updating a todo
    test('PUT /todos/:id should return 400 for a null body', async () => {
        const created = await authRequest('post', '/todos')
            .send({ title: 'Test null update' })
            .expect(201)

        const res = await authRequest('put', `/todos/${created.body.id}`)
            .set('Content-Type', 'application/json')
            .send('null')
            .expect(400)

        assert.equal(
            res.body.error,
            'Request body must be a JSON object'
        )
    })

    // 20. Test malformed JSON
    test('POST /todos should return 400 for malformed JSON', async () => {
        const res = await request(app)
            .post('/todos')
            .set('Content-Type', 'application/json')
            .send('{"title":')
            .expect(400)

        assert.equal(res.body.error, 'Invalid JSON format')
    })

    // 21. Test JSON response format
    test('GET /todos should return JSON when requested', async () => {
        await authRequest('post', '/todos')
            .send({ title: 'JSON format test' })
            .expect(201)

        const res = await authRequest('get', '/todos')
            .set('Accept', 'application/json')
            .expect('Content-Type', /application\/json/)
            .expect(200)

        assert.ok(Array.isArray(res.body))
        assert.equal(res.body[0].title, 'JSON format test')
    })

    // 22. Test CSV response format
    test('GET /todos should return CSV when requested', async () => {
        await authRequest('post', '/todos')
            .send({
                title: 'CSV format test',
                description: 'Testing CSV output',
                state: 'doing'
            })
            .expect(201)

        const res = await authRequest('get', '/todos')
            .set('Accept', 'text/csv')
            .expect('Content-Type', /text\/csv/)
            .expect(200)

        assert.match(res.text, /id,title,description,state,createdAt,updatedAt/)
        assert.match(res.text, /CSV format test/)
        assert.match(res.text, /Testing CSV output/)
        assert.match(res.text, /doing/)
    })

    // 23. Test CSV filtering by state
    test('GET /todos?state=doing should return filtered CSV', async () => {
        await authRequest('post', '/todos')
            .send({ title: 'Doing todo', state: 'doing' })
            .expect(201)

        await authRequest('post', '/todos')
            .send({ title: 'Done todo', state: 'done' })
            .expect(201)

        const res = await authRequest('get', '/todos?state=doing')
            .set('Accept', 'text/csv')
            .expect('Content-Type', /text\/csv/)
            .expect(200)

        assert.match(res.text, /Doing todo/)
        assert.doesNotMatch(res.text, /Done todo/)
    })

    // 24. Test empty CSV response
    test('GET /todos should return CSV headers when no todos exist', async () => {
        const res = await authRequest('get', '/todos')
            .set('Accept', 'text/csv')
            .expect('Content-Type', /text\/csv/)
            .expect(200)

        assert.equal(
            res.text,
            'id,title,description,state,createdAt,updatedAt'
        )
    })

    // 25. Test unsupported response format
    test('GET /todos should return 406 for an unsupported format', async () => {
        const res = await authRequest('get', '/todos')
            .set('Accept', 'application/xml')
            .expect(406)

        assert.equal(
            res.body.error,
            'Not Acceptable. Use application/json or text/csv'
        )
    })

})
