
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import fs from 'node:fs'
import YAML from 'yaml'

import indexRouter from './routes/index.js'
import usersRouter from './routes/users.js'
import todosRouter from './routes/todos.js'

const app = express()

// Read the OpenAPI YAML file
const openApiDocument = YAML.parse(
    fs.readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8')
)

// Support for JSON
app.use(express.json({ strict: false }))

// Swagger API documentation
app.use('/doc', swaggerUi.serve, swaggerUi.setup(openApiDocument))

// Define handlers for various routes
app.use('/', indexRouter)
app.use('/users', usersRouter)
app.use('/todos', todosRouter)

// Handle invalid JSON
app.use((err, req, res, next) => {
    if (err.status === 400 && err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON format'
        })
    }

    next(err)
})

// Export the app object to server.js
export default app
