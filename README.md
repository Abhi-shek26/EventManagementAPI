# Event Management REST API
This project is a complete REST API for managing events and user registrations. It is built with Node.js, Express, and PostgreSQL, designed to handle event creation, user registration with constraints, and data retrieval with custom sorting.
The primary goal of this API is to provide a robust backend service that enforces specific business logic rules, such as capacity limits, preventing double registrations, and disallowing actions on past events.

# Tech Stack
* Backend: Node.js, Express.js
* Database: PostgreSQL
* Database Driver: node-postgres (pg)
* Environment Variables: dotenv

# Folder Structure
The project follows a modular structure to ensure separation of concerns and maintainability.
```
/event-management-api
├── src/
│   ├── config/           # Database connection setup
│   ├── controllers/      # Business logic for endpoints
│   ├── middlewares/      # Custom middleware (e.g., error handling)
│   ├── models/           # Database queries and data access logic
│   └── routes/           # API route definitions
├── .env                  # Environment variables
├── .gitignore
├── package.json
└── README.md
```

# Database Schema
The database consists of three tables to manage a many-to-many relationship between users and events.
* users: Stores user information (id, name, email).
* events: Stores event details (id, title, date_time, location, capacity).
* registrations: A join table linking users and events (user_id, event_id).

# Setup and Installation
Follow these steps to set up the project locally.


## Clone the repository:

```bash
git clone <your-repository-url>
cd event-management-api
```
## Install dependencies:

```bash
npm install
```

## Set up the database:

* Ensure PostgreSQL is running.
* Create a database (e.g., event_management_db).
* Execute the SQL commands in database.sql (or see Database Schema) to create the tables.
```sql
-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL
);

-- Events Table
CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    date_time TIMESTAMPTZ NOT NULL,
    location VARCHAR(255) NOT NULL,
    capacity INT NOT NULL
);

-- Registrations Join Table (Many-to-Many)
CREATE TABLE registrations (
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    event_id INT REFERENCES events(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, event_id)
);
```

## Configure environment variables:
** Create a .env file in the root directory and populate it with your database credentials.

```
DB_USER=your_postgres_username
DB_HOST=localhost
DB_DATABASE=event_management_db
DB_PASSWORD=your_postgres_password
DB_PORT=5432
PORT=3000
```
## Start the server:

```bash
node src/index.js
```

The API will be available at http://localhost:3000.

# API Endpoints:

All endpoints are prefixed with /api.

## a. Create Event
* Creates a new event.
* Endpoint: POST /events
* Request Body:
```json
{
  "title": "Annual Tech Summit",
  "date_time": "2025-11-20T09:00:00Z",
  "location": "IIT Indore",
  "capacity": 100
}
```
* Success Response (201 Created):

```json
{
  "message": "Event created successfully",
  "eventId": 1
}
```
* Failure Responses:
```json
400 Bad Request: If capacity is not a positive integer or exceeds 1000.
```

## b. Get Event Details
* Retrieves all data for a specific event, including a list of registered users.
* Endpoint: GET /events/:id
* Success Response (200 OK):

```json
{
  "id": 1,
  "title": "Annual Tech Summit",
  "date_time": "2025-11-20T09:00:00.000Z",
  "location": "IIT Indore",
  "capacity": 100,
  "registrations": [
    { "id": 101, "name": "Ak", "email": "ak@gmail.com" }
  ]
}
```
* Failure Responses:
```json
404 Not Found: If an event with the specified id does not exist.
```

## c. Register for Event
* Registers a user for an event.
* Endpoint: POST /events/:id/register
* Request Body:

```json
{
  "userId": 101
}
```
* Success Response (201 Created):

```json
{ "message": "Successfully registered for the event." }
```
* Failure Responses:
```json
400 Bad Request: If the event is in the past.

404 Not Found: If the event or user does not exist.

409 Conflict: If the event is full or if the user is already registered.
```
## d. Cancel Registration
* Cancels a user's registration for an event.
* Endpoint: DELETE /events/:eventId/registrations/:userId
* Success Response (200 OK):

```json
{ "message": "Registration successfully cancelled." }
```
* Failure Responses:
```json
404 Not Found: If the specified registration does not exist.
```

## e. List Upcoming Events
* Returns a list of all future events, sorted first by date (ascending) and then by location (alphabetically).
* Endpoint: GET /events
* Success Response (200 OK):

```json
[
  {
    "id": 2,
    "title": "AI Workshop",
    "date_time": "2025-11-20T14:00:00.000Z",
    "location": "IIT Indore",
    "capacity": 50
  },
  {
    "id": 1,
    "title": "Inter IIT Tech Meet",
    "date_time": "2025-11-20T09:00:00.000Z",
    "location": "IIT PATNA",
    "capacity": 100
  }
]
```
## f. Get Event Stats
* Returns registration statistics for a specific event.
* Endpoint: GET /events/:id/stats
* Success Response (200 OK):

```json
{
  "totalRegistrations": 25,
  "remainingCapacity": 75,
  "percentageCapacityUsed": "25.00%"
}
```
* Failure Responses:
```json
404 Not Found: If the event does not exist.
```

## g. Create User (Helper)
* A helper endpoint to create new users for testing purposes.
* Endpoint: POST /users
* Request Body:

```json
{
  "name": "Ak",
  "email": "ak@gmail.com"
}
```
* Success Response (201 Created):

```json
{
  "message": "User created successfully",
  "user": { "id": 102, "name": "Ak", "email": "ak@gmail.com" }
}
```
* Failure Responses:
```json
409 Conflict: If a user with the same email already exists.
```
## Error Codes

The API returns standardized error responses to make debugging and error handling predictable.

| Status Code | Message             | Description                                                                    |
|-------------|---------------------|--------------------------------------------------------------------------------|
| `400`       | Bad Request         | The request could not be understood by the server due to malformed syntax. This includes invalid input, such as an incorrect capacity value or an attempt to register for an event with a date in the past. |
| `404`       | Not Found           | The server could not find the requested resource. This applies to non-existent events, users, or registrations. |
| `409`       | Conflict            | The request could not be completed because of a conflict with the current state of the resource. This occurs when trying to create a user with an email that already exists, registering a user for an event they are already registered for, or registering for an event that is at full capacity. |
| `500`       | Internal Server Error | The server encountered an unexpected condition that prevented it from fulfilling the request. This is a generic error for any server-side issue that is not covered by other status codes. |
