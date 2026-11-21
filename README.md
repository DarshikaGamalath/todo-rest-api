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

This assignment adds automated unit and integration tests, in addition to the manual REST Client checks completed in Assignment 4.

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