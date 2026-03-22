# Worker Package

Background job processor using Bull queue.

## Structure

```
src/
├── workers/          # Job processors
├── queues/           # Queue definitions
├── services/         # Business services (email, etc.)
├── utils/            # Utility functions
└── config/           # Configuration files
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

## Job Queues

### Email Queue

- `send-email` - Send individual email
- `send-bulk-email` - Send emails to multiple recipients

### Order Queue

- `process-order` - Process new order
- `update-order-status` - Update order status

### Donation Queue

- `process-donation` - Process donation payment
- `update-campaign-total` - Update campaign totals

### Report Queue

- `generate-sales-report` - Generate sales reports
- `generate-donation-report` - Generate donation reports

## Features Implemented

- ✅ Bull queue for job processing
- ✅ Redis integration
- ✅ Email service with Nodemailer
- ✅ Email templates with Handlebars
- ✅ Error handling and retry logic
- ✅ Logging with Winston
- ✅ Graceful shutdown
- ✅ Multiple queue types

## Queue Configuration

Each queue is configured with:

- Automatic retries (exponential backoff)
- Job timeouts
- Auto-cleanup of completed jobs
- Error tracking
