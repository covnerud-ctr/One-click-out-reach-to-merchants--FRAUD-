const { ENABLE_ZENDESK_REAL_CALLS, ZENDESK_SUBDOMAIN, ZENDESK_EMAIL, ZENDESK_API_TOKEN } = process.env;

function buildEmailContent(input) {
  const merchantName = input.merchantName || 'Merchant';
  const merchantEmail = input.merchantEmail || input.recipient || 'merchant@example.com';
  const orderId = input.orderId || 'N/A';
  const reasonCode = input.reasonCode || input.classification || 'manual_cancel';

  return {
    subject: input.subject || `Order ${orderId} has been cancelled`,
    body: `Hello ${merchantName},\n\nWe have cancelled order #${orderId} because it was flagged for ${reasonCode}.\n\nIf you have questions, contact support at support@company.example.\n\nRegards,\nFraud Operations Team`,
    recipient: merchantEmail
  };
}

function buildTicketPayload(payload) {
  const subject = payload.subject || `Merchant outreach - ${payload.classification || 'fraud review'}`;
  const email = payload.merchantEmail || payload.recipient || 'merchant@example.com';
  const notes = payload.notes || 'Internal note for testing; outreach finalised.';
  const classification = payload.classification || 'Suspected fraud';

  return {
    ticket: {
      subject,
      priority: 'normal',
      tags: ['merchant_outreach', 'fraud_internal_note', classification.toLowerCase().replace(/\s+/g, '_')],
      comment: {
        body: `Internal note for test period.\n\nClassification: ${classification}\nMerchant email: ${email}\nNotes: ${notes}`,
        public: false
      },
      requester: {
        name: 'Fraud Operations',
        email
      }
    }
  };
}

async function sendZendeskOutreach(input) {
  const emailContent = buildEmailContent(input);

  if (ENABLE_ZENDESK_REAL_CALLS === 'true') {
    if (!ZENDESK_SUBDOMAIN || !ZENDESK_EMAIL || !ZENDESK_API_TOKEN) {
      throw new Error('Zendesk credentials are missing. Set ZENDESK_SUBDOMAIN, ZENDESK_EMAIL, and ZENDESK_API_TOKEN.');
    }

    const authHeader = `Basic ${Buffer.from(`${ZENDESK_EMAIL}/token:${ZENDESK_API_TOKEN}`).toString('base64')}`;
    const response = await fetch(`https://${ZENDESK_SUBDOMAIN}.zendesk.com/api/v2/tickets.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
        Accept: 'application/json'
      },
      body: JSON.stringify(buildTicketPayload({ ...input, subject: emailContent.subject, recipient: emailContent.recipient }))
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data?.error?.message || data?.details || 'Zendesk ticket creation failed.';
      throw new Error(errorMessage);
    }

    const ticketId = data.ticket?.id;
    return {
      mode: 'real-zendesk',
      ticketId,
      subject: emailContent.subject,
      recipient: emailContent.recipient,
      sentAt: new Date().toISOString(),
      url: `https://${ZENDESK_SUBDOMAIN}.zendesk.com/agent/tickets/${ticketId}`
    };
  }

  return {
    mode: 'mock',
    ticketId: `ZD-MOCK-${Date.now()}`,
    subject: emailContent.subject,
    recipient: emailContent.recipient,
    sentAt: new Date().toISOString(),
    note: 'Zendesk mock mode enabled. Replace with real API calls in production.',
    url: `https://support.example.zendesk.com/agent/tickets/ZD-MOCK-${Date.now()}`
  };
}

module.exports = { sendZendeskOutreach, buildTicketPayload };
