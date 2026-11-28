# Todo REST API

## 1. Introduction

This project is a Todo REST API developed using Node.js and Express.js.

The API allows users to create, view, update, delete, and filter todo items.

## 2. Technologies Used

- Node.js
- Express.js
- UUID
- JavaScript
- REST Client extension in Visual Studio Code
- Supertest
- Swagger UI
- OpenAPI 3.0.3

## 3. Todo Data Structure

Each todo contains:

- `id` – Unique identifier generated using UUID.
- `title` – Required title of the task.
- `description` – Optional description.
- `state` – Todo state: `todo`, `doing`, or `done`. The default state is `todo`.
- `dueDate` – Optional due date.
- `createdAt` – Creation date and time.
- `updatedAt` – Last update date and time.

## 4. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/todos` | Create a new todo |
| GET | `/todos` | Get all todos |
| GET | `/todos?state=todo` | Filter todos by state |
| GET | `/todos/:id` | Get a todo by ID |
| PUT | `/todos/:id` | Update a todo |
| DELETE | `/todos/:id` | Delete a todo |

## 5. Validation and Error Handling

The API validates user input when creating and updating todo items.

The validation includes:

- Checking that the title is a non-empty string.
- Checking that the state is one of the allowed values: `todo`, `doing`, or `done`.
- Checking that the description is a string.
- Checking that the due date is valid and follows the `YYYY-MM-DD` format.
- Handling malformed JSON requests.

The API uses the following HTTP status codes:

- `200 OK` – Successful request.
- `201 Created` – Todo created successfully.
- `400 Bad Request` – Invalid input or malformed JSON.
- `404 Not Found` – Todo does not exist.
- `406 Not Acceptable` – Requested response format is not supported.

## 6. Testing

The API endpoints were tested manually using the REST Client extension in Visual Studio Code. These manual checks were completed as part of Assignment 4.

The tests included:

- Creating and retrieving todos.
- Filtering todos by state.
- Updating and deleting todos.
- Testing empty titles.
- Testing invalid states during creation and updating.
- Testing invalid descriptions.
- Testing invalid due dates.
- Testing missing todo IDs for GET, PUT, and DELETE requests.
- Testing malformed JSON.

## 7. Reflection

During this assignment, I learned how to create a REST API using Node.js and Express.js.

I practised implementing CRUD operations, handling HTTP requests and responses, generating unique IDs, and validating user input.

I also learned how to test API endpoints manually using the REST Client extension in Visual Studio Code.

This assignment improved my understanding of backend development, REST API functionality, and error handling.

---

# Assignment 5 – Testing and Refactoring

## 1. Refactoring

The Todo API was refactored to improve code organization and testability.

The Todo business logic was moved from `src/routes/todos.js` into a separate service file:

`src/services/todos.js`

The service module contains functions for:

- Getting all todos.
- Filtering todos by state.
- Creating a todo.
- Finding a todo by ID.
- Updating a todo.
- Deleting a todo.

The route file now handles HTTP requests, input validation, and HTTP responses, while the service file handles the Todo operations.

A reset function was added to clear the in-memory Todo data before each test. This makes the tests independent and improves test reliability.

## 2. Unit Testing

Unit tests were created using Node.js's built-in test runner (`node:test`) and `node:assert/strict`.

The tests check the Todo service functions, including:

- Creating and retrieving todos.
- Filtering todos by state.
- Updating existing todos.
- Deleting todos.
- Handling missing todo IDs.
- Checking that `updatedAt` changes after an update.
- Checking that unrelated fields remain unchanged.
- Checking that deleting one todo does not delete other todos.

One unit test checks whether the `updatedAt` timestamp changes after updating a Todo. The test waits 5 milliseconds before checking the timestamp. It passed in the current environment, although timing differences may occur on other systems.

## 3. Integration Testing

Integration tests were created using Supertest to test the REST API endpoints.

The integration tests check:

- Creating a todo.
- Getting all todos and a todo by ID.
- Filtering todos by state.
- Updating and deleting todos.
- Invalid input and missing resources.
- Invalid states during creation and updating.
- Null request bodies.
- Malformed JSON requests.
- Correct HTTP status codes and response data.

Each integration test starts with an empty Todo list and creates its own test data when needed. This makes the tests independent.

## 4. Running the Tests

Run all unit and integration tests using:

```bash
npm test
```

## 5. Test Results

The tests were executed successfully using `npm test`.

- Unit tests: 12 passed.
- Integration tests: 20 passed.
- Total tests: 32 passed.
- Failed tests: 0.
- Skipped tests: 0.

All unit and integration tests passed successfully.

## 6. Reflection

Refactoring helped separate the application logic from the API routes. This made the code easier to understand, maintain, and test.

Unit testing helped verify individual service functions, while integration testing helped verify that the API endpoints work correctly and return the expected responses.

I also learned how to test invalid inputs, handle errors, and make tests independent of each other.

This assignment improved my understanding of software testing, code quality, and maintainability.

---

# Assignment 6 – OpenAPI Documentation and CSV Support

## 1. OpenAPI Documentation

The Todo REST API is documented using OpenAPI 3.0.3.

The OpenAPI specification is defined in the `openapi.yaml` file.

The API documentation is available through Swagger UI at:

http://localhost:3000/doc

Swagger UI allows users to view and test the Todo API endpoints.

The documentation includes the five Todo operations for creating, retrieving, updating, and deleting todo items, including JSON and CSV response support.

## 2. CSV Support

The GET `/todos` endpoint supports two response formats:

- `application/json`
- `text/csv`

Clients can select the preferred response format using the HTTP `Accept` header.

Example request for CSV:

```http
GET /todos?state=done
Accept: text/csv
```

The API converts Todo items into CSV format and returns them with the content type `text/csv`.

A CSV utility function was implemented in `src/services/todos.js`.

The function also handles special characters, including commas and quotation marks, to produce correctly formatted CSV values.

The API uses `res.vary('Accept')` to indicate that the response can vary depending on the requested response format.

## 3. Automated Tests

Additional integration and unit tests were implemented to verify:

- JSON response format.
- CSV response format.
- CSV response content type.
- CSV filtering by state.
- Empty CSV responses.
- Unsupported response formats.
- Correct escaping of commas and quotation marks in CSV values.

## 4. Test Results

The final tests were executed successfully using `npm test`.

- Unit tests: 13 passed.
- Integration tests: 25 passed.
- Total tests: 38 passed.
- Failed tests: 0.
- Skipped tests: 0.

All automated tests passed successfully.

## 5. Reflection

In this assignment, I learned how to document a REST API using OpenAPI and Swagger UI.

I also learned how HTTP content negotiation works using the `Accept` header and how to provide different response formats, such as JSON and CSV.

Implementing CSV conversion helped me understand how to handle special characters in CSV data.

The additional automated tests helped me verify that both response formats work correctly and that the API handles unsupported formats.

This assignment improved my understanding of API documentation, HTTP headers, data formats, and automated testing.

---

# Assignment 7 – JWT Authentication and Rate Limiting

## 1. JWT Authentication

JWT authentication was added to secure the Todo REST API.

The application uses two types of tokens:

- **Access token:** A short-lived token with an expiration time of 15 minutes.
- **Refresh token:** A longer-lived token with an expiration time of 7 days.

A valid access token is required to access protected API endpoints.

Clients send the access token using the HTTP Authorization header:

```http
Authorization: Bearer <access_token>
```

## 2. Login Endpoint

The login endpoint allows users to authenticate using a username and password.

Example request:

```http
POST /auth/login
Content-Type: application/json
```

Example request body:

```json
{
  "username": "alice",
  "password": "alice123"
}
```

When login is successful:

- An access token is returned in the JSON response.
- A refresh token is stored in an HTTP-only cookie.

For this assignment, temporary test users are stored in the application code.

## 3. Refresh Token

The refresh endpoint allows users to obtain a new access token using a valid refresh token.

The refresh token is read from the HTTP-only cookie.

When a valid refresh token is used:

- A new access token is generated.
- A new refresh token is generated.
- The old refresh token is invalidated.
- The new refresh token is stored in the cookie.

## 4. Logout

The logout endpoint allows users to log out.

When a user logs out:

- The refresh token is invalidated.
- The refresh-token cookie is cleared.

A logged-out refresh token cannot be used to obtain a new access token.

## 5. Rate Limiting

Rate limiting was implemented using the `express-rate-limit` package.

The authentication endpoints use a rate limiter with the following settings:

- Time window: 15 minutes.
- Maximum requests: 10 per IP address.
- Requests exceeding the limit receive `429 Too Many Requests`.

This helps protect authentication endpoints against excessive requests.

## 6. OpenAPI Documentation

The OpenAPI documentation was updated to include:

- Login endpoint.
- Refresh endpoint.
- Logout endpoint.
- Bearer token authentication.
- Refresh-token cookie security.
- Authentication requirements for protected endpoints.

Swagger UI can be used to view and test the authentication endpoints.

## 7. Swagger UI Testing

The authentication and Todo endpoints were tested using Swagger UI.

The tests included:

- Logging in with valid credentials.
- Obtaining a new access token using a refresh token.
- Logging out and invalidating the refresh token.
- Checking that refresh after logout returns `401 Unauthorized`.
- Checking that protected Todo endpoints reject requests without an access token.
- Accessing Todo endpoints with a valid access token.
- Creating, retrieving, updating, and deleting todos.
- Checking that a deleted Todo returns `404 Not Found` when requested again.

The rate limiter was also manually tested and returned `429 Too Many Requests` after the request limit was exceeded.

## 8. Automated Test Results

The existing automated tests were executed using:

```bash
npm test
```

The results were:

- Unit tests: 13 passed.
- Integration tests: 25 passed.
- Total tests: 38 passed.
- Failed tests: 0.
- Cancelled tests: 0.

All existing automated tests passed successfully.

## 9. Running the Project

### 9.1 Install Dependencies

```bash
npm install
```

### 9.2 Configure Environment Variables

Create a `.env` file in the project root directory.

Example configuration:

```dotenv
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
NODE_ENV=development
```

Use your own secret values. Do not upload the `.env` file to GitHub.

### 9.3 Start the Server

```bash
npm start
```

The server runs at:

http://localhost:3000

### 9.4 Open Swagger UI

http://localhost:3000/doc

### 9.5 Run Tests

```bash
npm test
```

## 10. Reflection

Through these assignments, I developed my understanding of backend development using Node.js and Express.js.

I learned how to create REST API endpoints, implement CRUD operations, validate user input, handle errors, and separate application logic into service modules.

I also learned how to write unit and integration tests, document APIs using OpenAPI and Swagger UI, and support different response formats such as JSON and CSV.

In Assignment 7, I gained practical experience with JWT authentication, access tokens, refresh tokens, HTTP-only cookies, logout functionality, and rate limiting.

These assignments improved my understanding of REST API development, authentication, API security, software testing, and code organization.