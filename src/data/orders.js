const orders = [
  {
    id: '1001',
    merchantName: 'Northwind Goods',
    merchantEmail: 'merchant@northwind.example',
    orderAmount: 420.5,
    status: 'pending',
    reasonCode: 'suspicious_activity',
    createdAt: '2026-08-24T10:15:00Z'
  },
  {
    id: '1002',
    merchantName: 'Bluebell Commerce',
    merchantEmail: 'ops@bluebell.example',
    orderAmount: 820.0,
    status: 'pending',
    reasonCode: 'chargeback_risk',
    createdAt: '2026-08-24T11:20:00Z'
  },
  {
    id: '1003',
    merchantName: 'Harbor Market',
    merchantEmail: 'support@harbormarket.example',
    orderAmount: 160.0,
    status: 'cancelled',
    reasonCode: 'duplicate_order',
    createdAt: '2026-08-24T12:00:00Z'
  }
];

module.exports = { orders };
