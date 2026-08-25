# One Click Outreach — Fraud Merchant Outreach

This project is a small internal admin workflow for fraud review teams. It allows a fraud agent to classify a case, confirm merchant outreach, and create a Zendesk ticket for follow-up.

## What this project does

- Shows a fraud queue in an admin-style dashboard
- Lets the agent choose a fraud classification
- Handles the internal confirmation flow before outreach is sent
- Creates a Zendesk ticket as an internal note during the test period
- Exposes a small API layer for testing and future integration with a real fraud system

## Quick start

```bash
npm install
node server.js
```

Then open:

```text
http://localhost:3000
```

## Environment setup

Create a `.env` file based on `.env.example` in the project root.

```env
PORT=3000
ZENDESK_SUBDOMAIN=two8315
ZENDESK_EMAIL=risk_operations@two.inc
ZENDESK_API_TOKEN=YOUR_ZENDESK_API_TOKEN
ENABLE_ZENDESK_REAL_CALLS=true
```

Important:
- Never commit `.env` to Git
- Keep API tokens in a secure secret store in production

## How the workflow works

1. A fraud case is selected from the queue.
2. The agent chooses a classification such as:
   - Not suspected
   - Suspected first-party fraud
   - Suspected third-party fraud
3. If the case is marked as suspected, the button `Reach out to merchant` appears.
4. Clicking it starts a confirmation flow.
5. After confirmation, the app creates a Zendesk ticket and returns the ticket link.
6. The app is designed for internal testing before production rollout.

## API endpoints

### GET /api/orders
Returns the demo order data used by the dashboard.

### POST /api/orders/:id/cancel-and-outreach
Cancels an order and triggers merchant outreach.

### POST /api/outreach
Creates the internal Zendesk ticket associated with merchant outreach.

Example:

```bash
curl -X POST http://localhost:3000/api/outreach \
  -H "Content-Type: application/json" \
  -d '{"merchantEmail":"fraud@merchant.example","classification":"Suspected third-party fraud","notes":"Internal note for test period"}'
```

## Testing checklist

- Use mock mode for safe local testing
- Enable real Zendesk calls only after verifying the flow
- Confirm the returned Zendesk ticket URL opens correctly
- Check the ticket content matches the expected internal-note format

## Security notes

- `.env` is ignored by Git
- `node_modules` is ignored by Git
- `.DS_Store` should not be committed

## Suggested next steps

- Replace demo data with real fraud table data
- Include actual case IDs and merchant data in the Zendesk ticket
- Add audit logging and role-based permissions
- Connect this flow to your real fraud system in production
