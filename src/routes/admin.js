const express = require('express');
const { cancelOrder, findOrderById } = require('../services/orderService');
const { sendZendeskOutreach } = require('../services/zendeskService');

const router = express.Router();

router.get('/orders', (req, res) => {
  const { orders } = require('../data/orders');
  res.json(orders);
});

router.post('/orders/:id/cancel-and-outreach', async (req, res) => {
  const { id } = req.params;
  const { reasonCode = 'manual_cancel' } = req.body || {};

  const existingOrder = findOrderById(id);
  if (!existingOrder) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }

  if (existingOrder.status === 'cancelled') {
    return res.status(409).json({ success: false, error: 'Order already cancelled' });
  }

  const cancellation = cancelOrder(id, reasonCode);
  if (cancellation.error) {
    return res.status(cancellation.status).json({ success: false, error: cancellation.error });
  }

  try {
    const zendeskResult = await sendZendeskOutreach(cancellation.order);

    return res.json({
      success: true,
      message: 'Order cancelled and merchant outreach sent.',
      order: cancellation.order,
      zendesk: zendeskResult
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Order was cancelled but outreach failed.',
      details: error.message,
      order: cancellation.order
    });
  }
});

router.post('/outreach', async (req, res) => {
  const { merchantEmail, classification = 'Suspected fraud', notes = 'Internal note for test period.' } = req.body || {};

  if (!merchantEmail) {
    return res.status(400).json({ success: false, error: 'merchantEmail is required.' });
  }

  try {
    const zendeskResult = await sendZendeskOutreach({
      merchantEmail,
      merchantName: 'Merchant',
      subject: `Merchant outreach - ${classification}`,
      classification,
      notes,
      orderId: 'N/A'
    });

    return res.json({
      success: true,
      message: 'Merchant outreach finalized and Zendesk ticket created.',
      zendesk: zendeskResult,
      ticketUrl: zendeskResult.url
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Zendesk ticket creation failed.',
      details: error.message
    });
  }
});

module.exports = router;
