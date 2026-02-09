# Task Management System

A full-stack task management application with role-based access control (RBAC), built with Next.js and Express.js.

## Table of Contents

- [Project Setup](#project-setup)
- [Architecture Overview](#architecture-overview)
- [RBAC Implementation](#rbac-implementation)
- [Caching Strategy](#caching-strategy)
- [Trade-offs and Production Considerations](#trade-offs-and-production-considerations)

## Project Setup

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas)
- Redis instance (Upstash Redis recommended, or local Redis)
- Bun (optional, for client package management)

### Server Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Configure environment variables in `.env`:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRES_IN=1h
   UPSTASH_REDIS_REST_URL=your_upstash_redis_url
   UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

   The server will run on `http://localhost:5000`

### Client Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   # or if using Bun:
   bun install
   ```

3. Create a `.env.local` file based on `.env.example`:
   ```bash
   cp .env.example .env.local
   ```

4. Configure environment variables in `.env.local`:
   ```env
   NEXT_PUBLIC_SERVER_URL=http://localhost:5000
   ```

5. Start the development server:
   ```bash
   npm run dev
   # or if using Bun:
   bun dev
   ```

   The client will run on `http://localhost:3000`

### Initial Setup Notes

- Ensure MongoDB is running and accessible
- Redis is optional but recommended for production. The application will work without Redis but caching will be disabled.
- Create an initial admin user through the signup endpoint or directly in MongoDB

## Architecture Overview

### Technology Stack

**Backend:**
- **Runtime:** Node.js with ES modules
- **Framework:** Express.js 5.x
- **Database:** MongoDB with Mongoose ODM
- **Cache:** Upstash Redis (serverless Redis)
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** Joi
- **Password Hashing:** bcrypt

**Frontend:**
- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **UI Components:** shadcn/ui (Radix UI primitives)
- **Styling:** Tailwind CSS
- **State Management:** React Context API
- **Form Handling:** React Hook Form with Zod validation

### Architecture Pattern

The application follows a **layered architecture** pattern:

```
┌─────────────────────────────────────┐
│         Client (Next.js)            │
│  - Pages & Components               │
│  - API Routes (Next.js API)        │
│  - Auth Context                     │
└──────────────┬──────────────────────┘
               │ HTTP/REST
┌──────────────▼──────────────────────┐
│      Server (Express.js)            │
│                                     │
│  ┌──────────────────────────────┐  │
│  │      Routes Layer            │  │
│  │  - auth.routes.js            │  │
│  │  - task.routes.js            │  │
│  │  - user.routes.js            │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │   Middleware Layer           │  │
│  │  - auth.middleware.js        │  │
│  │  - rbac.middleware.js        │  │
│  │  - validate.middleware.js    │  │
│  │  - error.middleware.js       │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │    Controllers Layer         │  │
│  │  - auth.controller.js        │  │
│  │  - task.controller.js        │  │
│  │  - user.controller.js        │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │     Services Layer           │  │
│  │  - auth.service.js           │  │
│  │  - task.service.js           │  │
│  │  - user.service.js           │  │
│  │  (Business Logic + Cache)    │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │   Repositories Layer         │  │
│  │  - task.repository.js        │  │
│  │  - user.repository.js        │  │
│  │  (Data Access)               │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │      Models Layer            │  │
│  │  - task.model.js             │  │
│  │  - user.model.js             │  │
│  └──────────┬───────────────────┘  │
└─────────────┼───────────────────────┘
              │
    ┌─────────┴─────────┐
    │                   │
┌───▼────┐        ┌─────▼────┐
│ MongoDB│        │  Redis   │
└────────┘        └──────────┘
```

### Key Design Decisions

1. **Separation of Concerns:** Clear separation between routes, controllers, services, and repositories
2. **Middleware Chain:** Authentication and authorization handled through Express middleware
3. **Service Layer Caching:** Caching logic resides in the service layer, keeping controllers thin
4. **Repository Pattern:** Data access abstracted through repository functions
5. **Error Handling:** Centralized error handling middleware
6. **Async Handling:** Utility wrapper for async route handlers to catch errors

## RBAC Implementation

### Role Hierarchy

The system implements three roles with distinct permissions:

1. **Admin**
   - Full access to all tasks
   - Can create and manage users
   - Can view all users

2. **Manager**
   - Can create tasks
   - Can view tasks they created
   - Can update task status

3. **User**
   - Can view tasks assigned to them
   - Can update status of tasks assigned to them

### Implementation Details

#### 1. Role Storage

Roles are stored in the User model:
```javascript
role: {
  type: String,
  enum: ["admin", "manager", "user"],
  default: "user",
}
```

#### 2. Authentication Middleware (`auth.middleware.js`)

- Validates JWT token from `Authorization` header
- Extracts user information and attaches to `req.user`
- Required for all protected routes

#### 3. Authorization Middleware (`rbac.middleware.js`)

The `authorize` middleware function checks if the user's role is in the allowed roles list:

```javascript
const authorize = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };
};
```

#### 4. Route Protection

Routes are protected using middleware composition:

```javascript
// Only managers can create tasks
router.post(
  "/",
  auth,                           // 1. Authenticate user
  authorize(["manager"]),          // 2. Check if role is "manager"
  validate(createTaskSchema),      // 3. Validate request body
  asyncHandler(createTask),        // 4. Execute controller
);

// Only admins can create users
router.post(
  "/",
  auth,
  authorize(["admin"]),
  validate(createUserSchema),
  asyncHandler(createUserController),
);
```

#### 5. Data-Level Authorization

Beyond route-level authorization, the system implements data-level filtering:

**Task Repository (`task.repository.js`):**
```javascript
export const findTasksByRole = (role, userId) => {
  if (role === "admin") return Task.find();                    // All tasks
  if (role === "manager") return Task.find({ createdBy: userId }); // Own tasks
  return Task.find({ assignedTo: userId });                    // Assigned tasks
};
```

**Task Service (`task.service.js`):**
```javascript
// Users can only update tasks assigned to them
if (user.role === "user" && task.assignedTo.toString() !== user.id) {
  throw new Error("Forbidden");
}
```

### RBAC Flow

```
Request → Auth Middleware → RBAC Middleware → Controller → Service → Repository
           (JWT Verify)      (Role Check)      (Request)   (Business) (Data)
```

## Caching Strategy

### Cache Technology

The application uses **Upstash Redis** (serverless Redis) for caching task data. Redis is optional - the application gracefully degrades if Redis is not configured.

### Cache Key Strategy

Cache keys are role-aware and user-specific:

```javascript
export const tasksCacheKey = (role, userId) =>
  role === "admin" ? "tasks:admin:all" : `tasks:${role}:${userId}`;
```

**Key Patterns:**
- Admin: `tasks:admin:all` (single key for all tasks)
- Manager: `tasks:manager:{userId}` (per manager)
- User: `tasks:user:{userId}` (per user)

### Caching Implementation

#### 1. Cache-Aside Pattern

The application uses the **cache-aside** pattern:

```javascript
export const getTasks = async (user) => {
  const key = tasksCacheKey(user.role, user.id);

  // 1. Try to read from cache
  if (redis) {
    const cached = await redis.get(key);
    if (cached) return JSON.parse(cached);
  }

  // 2. If cache miss, fetch from database
  const tasks = await findTasksByRole(user.role, user.id);
  
  // 3. Store in cache for future requests
  if (redis) {
    await redis.set(key, JSON.stringify(tasks), { ex: 300 }); // 5 min TTL
  }

  return tasks;
};
```

#### 2. Cache Invalidation Strategy

**Current Implementation: Full Cache Flush**

When tasks are created or updated, the entire cache database is flushed:

```javascript
export const createNewTask = async (data, managerId) => {
  const task = await createTask({ ...data, createdBy: managerId });

  if (redis) {
    await redis.flushdb(); // Flush entire cache
  }
  return task;
};
```

**Why Full Flush?**
- Simplicity: Ensures consistency without complex invalidation logic
- Task relationships: A new task might affect multiple user views (admin sees all, manager sees their tasks)
- Low risk: Cache rebuilds quickly on next request

#### 3. Cache Configuration

- **TTL:** 300 seconds (5 minutes) for task lists
- **Fallback:** Application continues to work if Redis fails (graceful degradation)
- **Error Handling:** Cache errors are logged but don't break the application

### Cache Flow Diagram

```
GET /tasks
    │
    ├─→ Check Redis Cache
    │   ├─→ Cache Hit → Return Cached Data
    │   └─→ Cache Miss → Continue
    │
    ├─→ Query MongoDB
    │
    └─→ Store in Redis (TTL: 5min)
        └─→ Return Data

POST /tasks (Create)
    │
    ├─→ Create in MongoDB
    │
    └─→ Flush Redis Cache
        └─→ Return Created Task

PATCH /tasks/:id (Update)
    │
    ├─→ Update in MongoDB
    │
    └─→ Flush Redis Cache
        └─→ Return Updated Task
```

## Trade-offs and Production Considerations

### Current Trade-offs

#### 1. Cache Invalidation: Full Flush vs. Selective Invalidation

**Current Approach:** Full cache flush (`flushdb()`)

**Pros:**
- ✅ Simple implementation
- ✅ Guarantees consistency
- ✅ No complex invalidation logic needed
- ✅ Works well for small to medium datasets

**Cons:**
- ❌ Inefficient for large caches (flushes unrelated data)
- ❌ Higher cache miss rate after updates
- ❌ Not scalable for high-traffic scenarios

**Production Recommendation:**
Implement selective cache invalidation:
```javascript
// Invalidate specific keys instead of flushing all
const keysToInvalidate = [
  "tasks:admin:all",
  `tasks:manager:${managerId}`,
  `tasks:user:${assignedUserId}`
];
await Promise.all(keysToInvalidate.map(key => redis.del(key)));
```

#### 2. Cache TTL: Fixed vs. Adaptive

**Current Approach:** Fixed 5-minute TTL

**Pros:**
- ✅ Predictable cache behavior
- ✅ Simple to implement

**Cons:**
- ❌ May serve stale data for up to 5 minutes
- ❌ Doesn't adapt to data change frequency

**Production Recommendation:**
- Use shorter TTL (1-2 minutes) for frequently updated data
- Implement cache warming for critical paths
- Consider event-driven cache invalidation

#### 3. Error Handling: Graceful Degradation

**Current Approach:** Cache failures don't break the application

**Pros:**
- ✅ High availability
- ✅ Resilient to Redis outages

**Cons:**
- ❌ Silent failures might mask issues
- ❌ No retry logic for transient failures

**Production Recommendation:**
- Add monitoring/alerting for cache failures
- Implement retry logic with exponential backoff
- Use circuit breaker pattern for Redis

#### 4. Authentication: JWT Storage

**Current Approach:** JWT stored in memory (client-side)

**Pros:**
- ✅ Stateless authentication
- ✅ Scalable across servers

**Cons:**
- ❌ No server-side revocation
- ❌ Token theft risk

**Production Recommendation:**
- Implement refresh tokens
- Add token blacklisting for logout
- Use httpOnly cookies for sensitive applications
- Shorten JWT expiration times

#### 5. Database Queries: No Indexing Strategy Documented

**Current Approach:** Basic indexes on `email`, `assignedTo`, `createdBy`

**Production Recommendations:**
- Add compound indexes for common query patterns
- Monitor slow queries
- Consider read replicas for scaling reads
- Implement database connection pooling

### Production Checklist

#### Security
- [ ] Use environment-specific secrets (never commit `.env` files)
- [ ] Implement rate limiting (e.g., `express-rate-limit`)
- [ ] Add CORS configuration for production domains
- [ ] Enable HTTPS/TLS
- [ ] Implement input sanitization (XSS protection)
- [ ] Add request size limits
- [ ] Implement password complexity requirements
- [ ] Add account lockout after failed login attempts

#### Performance
- [ ] Implement database connection pooling
- [ ] Add database indexes for query optimization
- [ ] Implement pagination for list endpoints
- [ ] Add request compression (gzip/brotli)
- [ ] Implement CDN for static assets
- [ ] Add response caching headers
- [ ] Optimize bundle size (code splitting)

#### Monitoring & Observability
- [ ] Add application logging (Winston, Pino)
- [ ] Implement error tracking (Sentry, Rollbar)
- [ ] Add performance monitoring (APM)
- [ ] Set up health check endpoints
- [ ] Monitor Redis cache hit/miss rates
- [ ] Track database query performance
- [ ] Set up alerts for critical errors

#### Scalability
- [ ] Implement horizontal scaling (load balancer)
- [ ] Use session store (Redis) if moving to sessions
- [ ] Consider message queue for async operations
- [ ] Implement database read replicas
- [ ] Add API versioning strategy
- [ ] Plan for database sharding if needed

#### DevOps
- [ ] Set up CI/CD pipeline
- [ ] Implement automated testing (unit, integration, e2e)
- [ ] Add database migrations strategy
- [ ] Set up staging environment
- [ ] Implement blue-green or canary deployments
- [ ] Add backup and disaster recovery plan
- [ ] Document runbooks for common issues

#### Code Quality
- [ ] Add TypeScript to server codebase
- [ ] Implement comprehensive error handling
- [ ] Add input validation for all endpoints
- [ ] Write unit tests for services and repositories
- [ ] Add integration tests for API endpoints
- [ ] Implement code linting and formatting (Prettier, ESLint)

### Environment-Specific Configurations

**Development:**
- Local MongoDB instance
- Optional Redis (can work without it)
- Detailed error messages
- Hot reloading

**Staging:**
- Staging MongoDB cluster
- Redis required
- Production-like error handling
- Performance monitoring enabled

**Production:**
- Production MongoDB cluster with replicas
- Redis cluster with persistence
- Minimal error details (security)
- Full monitoring and alerting
- Rate limiting enabled
- HTTPS enforced

---

## API Endpoints

### Authentication
- `POST /auth/signup` - User registration
- `POST /auth/login` - User login

### Tasks
- `GET /tasks` - Get tasks (role-based filtering)
- `POST /tasks` - Create task (manager only)
- `PATCH /tasks/:id` - Update task status

### Users
- `GET /users` - Get all users (admin only)
- `POST /users` - Create user (admin only)

## License

ISC
