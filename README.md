# One Click Outreach MVP

This project is a simple admin portal prototype for cancelling an order and sending merchant outreach through Zendesk.

## Features

- View merchant orders in an admin portal
- One-click cancel action
- Merchant outreach trigger via Zendesk mock service
- Audit-style response payload in the UI
- Real Zendesk API hook stub ready for production integration

## Run locally

```bash
npm install
npm start
```

Then open:

```text
http://localhost:3000
```

## Production Zendesk integration

1. Copy `.env.example` to `.env`
2. Fill in Zendesk credentials
3. Set `ENABLE_ZENDESK_REAL_CALLS=true`
4. Replace the mock implementation in `src/services/zendeskService.js` with real Zendesk API calls

## API example

```bash
curl -X POST http://localhost:3000/api/orders/1001/cancel-and-outreach \
  -H "Content-Type: application/json" \
  -d '{"reasonCode":"manual_cancel"}'
```

## Notes

This is intentionally a small MVP to demonstrate the workflow without requiring a live Zendesk account.

HELLO CAROLINE!!