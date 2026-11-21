import express from 'express'

import indexRouter from './routes/index.js'
import usersRouter from './routes/users.js'
import todosRouter from './routes/todos.js'

const app = express()

// support for json
app.use(express.json({ strict: false }))

// define handlers for various routes
app.use('/', indexRouter)
app.use('/users', usersRouter)
app.use('/todos', todosRouter)
// Handle invalid JSON
// Handle invalid JSON
app.use((err, req, res, next) => {
    if (err.status === 400 && err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON format'
        })
    }

    next(err)
})
// export the app object to server.js where we referred to this
export default app
