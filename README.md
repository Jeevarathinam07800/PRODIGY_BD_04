# User Management API with Redis Caching

## Prodigy InfoTech – Backend Development Internship

**Task:** 04 – Redis Caching

**Developer:** Jeevarathinam P

## Project Overview

This project implements a RESTful User Management API with Redis caching to improve response times and reduce database queries. The application uses Node.js, Express.js, MySQL, Prisma ORM and Memurai, a Redis-compatible server for Windows.

## Features

- User management with CRUD operations
- MySQL database integration
- Redis caching using Memurai
- Cache HIT and MISS detection
- Cache expiration with a 60-second TTL
- Automatic cache invalidation on CRUD write operations
- Response time measurement
- Input validation
- Duplicate email prevention
- Restricted database permissions
- Environment variable protection

## Technologies Used

- Node.js
- Express.js
- MySQL
- Prisma ORM 6.19.3
- Redis / Memurai
- Postman
- Visual Studio Code
- Git and GitHub

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Server status |
| GET | /users | Retrieve users with caching |
| GET | /users/:id | Retrieve a specific user |
| POST | /users | Create a user |
| PUT | /users/:id | Update a user |
| DELETE | /users/:id | Delete a user |
| GET | /cache/status | Check cache status and TTL |

## Caching Mechanism

1. The client sends a GET request.
2. The API checks Redis for cached user data.
3. If the data exists, Redis returns the cached response (CACHE HIT).
4. If the data does not exist, the API retrieves records from MySQL (CACHE MISS).
5. The retrieved records are stored in Redis with a TTL of 60 seconds.
6. Successful POST, PUT and DELETE operations are designed to invalidate the cached user list.

## Performance Benchmarking

Five local test trials were conducted using Postman.

| Trial | MySQL MISS (ms) | Redis HIT (ms) |
|---|---:|---:|
| 1 | 5.50 | 0.63 |
| 2 | 2.65 | 1.31 |
| 3 | 2.48 | 0.61 |
| 4 | 2.21 | 0.42 |
| 5 | 2.50 | 0.74 |
| Average | 3.068 | 0.742 |

### Performance Results

- Average MySQL MISS response time: 3.068 ms
- Average Redis HIT response time: 0.742 ms
- Average time saved: 2.326 ms
- Latency reduction: 75.81%
- Performance speedup: 4.13x

These results demonstrate the performance benefits of Redis caching under local test conditions.

## Installation and Setup

1. Clone the GitHub repository.
2. Install dependencies using `npm install`.
3. Install and start Redis or Memurai.
4. Create a MySQL database named `user_caching`.
5. Copy `.env.example` to `.env`.
6. Configure the database credentials and Redis URL.
7. Synchronize the database using `npx prisma db push` with an appropriately privileged database account.
8. Generate Prisma Client using `npx prisma generate`.
9. Configure the restricted runtime database account.
10. Start the application using `node server.js`.

Server URL: http://localhost:3000

## Project Structure

    UserCachingAPI/
    ├── prisma/
    │   └── schema.prisma
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── prisma.config.ts
    ├── server.js
    └── README.md

## Testing Status

Verified:

- MySQL database connection
- Redis connection
- Server startup
- CACHE HIT and CACHE MISS
- Duplicate email validation
- Cache status endpoint
- Five-trial performance benchmarking

Pending full verification:

- Automatic cache expiration
- POST, PUT and DELETE cache invalidation

## Limitations

This project is a local demonstration API. It caches the user list and does not implement authentication, distributed cache synchronization or Redis failure recovery.

## Conclusion

The Redis caching implementation achieved a 75.81% reduction in average server-side response latency across five local test trials. The project demonstrates the practical application of caching techniques in backend development.

## Author

Jeevarathinam P

Backend Development Intern – Prodigy InfoTech
