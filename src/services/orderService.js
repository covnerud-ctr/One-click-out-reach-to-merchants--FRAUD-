const { orders } = require('../data/orders');

function findOrderById(id) {
  return orders.find((order) => order.id === id);
}

function cancelOrder(id, reasonCode) {
  const order = findOrderById(id);

  if (!order) {
    return { error: 'Order not found', status: 404 };
  }

  if (order.status === 'cancelled') {
    return { error: 'Order is already cancelled', status: 409 };
  }

  order.status = 'cancelled';
  order.reasonCode = reasonCode || order.reasonCode;
  order.cancelledAt = new Date().toISOString();

  return { order };
}

module.exports = { findOrderById, cancelOrder };
