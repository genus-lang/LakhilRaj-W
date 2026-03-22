# Shared Package

Common types, utilities, constants, and validation schemas shared across all packages.

## Structure

```
src/
├── types/            # TypeScript type definitions
├── constants/        # Application constants
├── utils/            # Utility functions
└── validators/       # Zod validation schemas
```

## Usage

```typescript
// In other packages
import { User, formatPrice, userSchema } from '@ngo-ecommerce/shared';
```

## Build

```bash
pnpm build
```

## Features

- ✅ TypeScript type definitions
- ✅ Zod validation schemas
- ✅ Utility functions
- ✅ Constants and enums
- ✅ Formatting helpers
- ✅ Validation helpers

## Type Exports

- User types
- Product types
- Order types
- Donation types
- API types

## Validator Exports

- User validators
- Product validators
- Order validators

## Utility Exports

- Format utilities (price, date, etc.)
- Validation utilities (email, phone, etc.)
