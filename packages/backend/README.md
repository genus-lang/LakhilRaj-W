# Backend Package

Express.js REST API with TypeScript and Prisma ORM.

## Structure

```
src/
├── controllers/      # Request handlers
├── routes/           # API route definitions
├── middleware/       # Custom middleware
├── validators/       # Input validation schemas
├── services/         # Business logic
├── utils/            # Utility functions
└── lib/              # Third-party integrations
```

## Database Setup

```bash
# Generate Prisma client
pnpm prisma:generate

# Run migrations
pnpm prisma:migrate

# Open Prisma Studio
pnpm prisma:studio
```

## Development

```bash
pnpm dev
```

## Build & Start

```bash
pnpm build
pnpm start
```

## Features Implemented

- ✅ Express.js with TypeScript
- ✅ Prisma ORM with PostgreSQL schema
- ✅ JWT Authentication middleware
- ✅ Role-based authorization
- ✅ Input validation with Zod
- ✅ Error handling
- ✅ Logging with Winston
- ✅ Redis integration
- ✅ Rate limiting ready
- ✅ CORS configuration
- ✅ Security headers (Helmet)

## API Endpoints

### Auth

- POST `/api/v1/auth/register` - Register new user
- POST `/api/v1/auth/login` - User login
- POST `/api/v1/auth/refresh` - Refresh token
- POST `/api/v1/auth/logout` - Logout

### Products

- GET `/api/v1/products` - List products
- GET `/api/v1/products/:id` - Get product
- POST `/api/v1/products` - Create product (admin)
- PUT `/api/v1/products/:id` - Update product (admin)
- DELETE `/api/v1/products/:id` - Delete product (admin)

### Orders

- GET `/api/v1/orders` - List user orders
- GET `/api/v1/orders/:id` - Get order details
- POST `/api/v1/orders` - Create order
- PUT `/api/v1/orders/:id/status` - Update status

### Donations

- GET `/api/v1/donations` - List donations
- GET `/api/v1/donations/:id` - Get donation
- POST `/api/v1/donations` - Create donation
- GET `/api/v1/donations/campaign/:id` - Get campaign donations

### Users

- GET `/api/v1/users/profile` - Get profile
- PUT `/api/v1/users/profile` - Update profile
- GET `/api/v1/users` - List users (admin)
- GET `/api/v1/users/:id` - Get user (admin)
