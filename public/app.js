const resultBox = document.getElementById('result');
const ordersContainer = document.getElementById('orders');
const queueList = document.getElementById('queueList');
const merchantTable = document.getElementById('merchantTable');
const classificationType = document.getElementById('classificationType');
const outreachButton = document.getElementById('outreachButton');
const completeButton = document.getElementById('completeButton');
const merchantEmail = document.getElementById('merchantEmail');
const confirmOverlay = document.getElementById('confirmOverlay');
const confirmText = document.getElementById('confirmText');
const confirmYes = document.getElementById('confirmYes');
const confirmCancel = document.getElementById('confirmCancel');

let outreachConfirmationNeeded = false;
let ticketUrl = '';

const fraudRows = [
  {
    id: 'FR-1042',
    merchant: 'NetOnNet AB',
    merchantOrderId: 'M-88321',
    orderId: 'ORD-83401',
    email: 'fraud@netonnet.se',
    status: 'Suspected',
    classification: 'Not classified',
    risk: 'High',
    reason: 'Repeated chargeback pattern'
  },
  {
    id: 'FR-1043',
    merchant: 'Nordic Home Goods',
    merchantOrderId: 'M-90211',
    orderId: 'ORD-83402',
    email: 'ops@nordichomegoods.com',
    status: 'Suspected',
    classification: 'Not classified',
    risk: 'Medium',
    reason: 'Order mismatch / IP anomaly'
  },
  {
    id: 'FR-1044',
    merchant: 'Kraftkraft',
    merchantOrderId: 'M-11993',
    orderId: 'ORD-83403',
    email: 'merchant@kraftkraft.se',
    status: 'Cleared',
    classification: 'Not suspected',
    risk: 'Low',
    reason: 'Verified transaction'
  }
];

const queueItems = [
  { id: 'P1', label: 'MANUAL_INVESTIGATION_ON_BUSINESS_BANK_ACCOUNT', tag: 'UPDATE' },
  { id: 'P1', label: 'FAILED_EXPOSURE_VELOCITY', tag: 'UPDATE' },
  { id: 'P1', label: 'SAME_FINGERPRINT_MULTIPLE_BUYERS', tag: 'UPDATE' },
  { id: 'P1', label: 'SAME_FINGERPRINT_MULTIPLE_BUYERS', tag: 'UPDATE' },
  { id: 'P2', label: 'MERCHANT_BUYER_LEGAL_REP_ASSOCIATION', tag: 'UPDATE' },
  { id: 'P2', label: 'COMMON_DOMAIN_WHEN_COMPANY_DOMAIN_EXISTS', tag: 'UPDATE' },
  { id: 'P2', label: 'MERCHANT_BUYER_LEGAL_REP_ASSOCIATION', tag: 'UPDATE' },
  { id: 'P2', label: 'MERCHANT_BUYER_LEGAL_REP_ASSOCIATION', tag: 'UPDATE' },
  { id: 'P2', label: 'EMAIL_NAME_CONTAINS_NUMBERS', tag: 'UPDATE' },
  { id: 'P2', label: 'EMAIL_NAME_CONTAINS_NUMBERS', tag: 'UPDATE' },
  { id: 'P2', label: 'COMMON_DOMAIN_WHEN_COMPANY_DOMAIN_EXISTS', tag: 'UPDATE' },
  { id: 'P2', label: 'COMPANY_DOMAIN_NOT_MATCHED', tag: 'UPDATE' },
  { id: 'P2', label: 'COMMON_DOMAIN_WHEN_COMPANY_DOMAIN_EXISTS', tag: 'UPDATE' }
];

const merchants = [
  'BESPOKE FIRMHOUSE FURNITURE LTD',
  'GUARANTEED ROOFING SOLUTIONS LTD',
  'KPMGSK Gölberg ek. För.',
  'BG Produktor AB',
  'BHOTELL AS',
  'TOUR THE FJORDS AS',
  'TALERPATI. WESTERLUND',
  'BILTREND VESTERLÅN AS',
  'SPAREBANK 1 UTVIKLING DA',
  'Pawel Socha',
  'Salong Alanya AB',
  'LUKKANEEN SIRI EVELINA',
  'NM PROPERTY SERVICES LTD',
  'SAARI SERVICE KY',
  'Marres Hair Vision AB',
  'T.P.L. Record Aktiebolag'
];

const merchantEmails = [
  'fraud@bespoke.example',
  'ops@guaranteedroofing.example',
  'admin@kpmgse.example',
  'support@bgproduktor.se',
  'merchant@bhotell.no',
  'team@tourthefjords.no',
  'hello@talerpati.fi',
  'team@biltend.se',
  'support@sparebank1.no',
  'pawel@pawelsocha.se',
  'info@salongalanya.se',
  'sales@lukkanen.fi',
  'merchant@nmproperty.com',
  'care@saari.service',
  'hello@marreshair.se',
  'contact@tplrecord.se'
];

function renderFraudTable() {
  ordersContainer.innerHTML = `
    <table class="fraud-table">
      <thead>
        <tr>
          <th>Merchant</th>
          <th>Merchant order ID</th>
          <th>Order ID</th>
          <th>Email</th>
          <th>Risk</th>
          <th>Reason</th>
          <th>Classification</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        ${fraudRows
          .map((row) => {
            const isSuspected = row.classification.includes('Suspected');
            return `
              <tr>
                <td>${row.merchant}</td>
                <td>${row.merchantOrderId}</td>
                <td>${row.orderId}</td>
                <td><a href="mailto:${row.email}">${row.email}</a></td>
                <td>${row.risk}</td>
                <td>${row.reason}</td>
                <td>
                  <select data-classification-id="${row.id}">
                    <option value="Not suspected" ${row.classification === 'Not suspected' ? 'selected' : ''}>Not suspected</option>
                    <option value="Suspected first-party fraud" ${row.classification === 'Suspected first-party fraud' ? 'selected' : ''}>Suspected first-party fraud</option>
                    <option value="Suspected third-party fraud" ${row.classification === 'Suspected third-party fraud' ? 'selected' : ''}>Suspected third-party fraud</option>
                  </select>
                </td>
                <td>${row.status}</td>
                <td>
                  <div class="action-stack">
                    <button class="secondary" data-update-id="${row.id}">Update</button>
                    ${isSuspected ? `<button class="primary" data-outreach-id="${row.id}">Reach out to merchant</button>` : ''}
                  </div>
                </td>
              </tr>
            `;
          })
          .join('')}
      </tbody>
    </table>
  `;

  document.querySelectorAll('[data-update-id]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.updateId;
      const row = fraudRows.find((entry) => entry.id === id);
      const select = document.querySelector(`[data-classification-id="${id}"]`);
      row.classification = select.value;
      row.status = row.classification === 'Not suspected' ? 'Cleared' : 'Suspected';
      renderFraudTable();
      resultBox.textContent = JSON.stringify({
        event: 'classification_updated',
        rowId: id,
        merchant: row.merchant,
        classification: row.classification,
        merchantEmail: row.email
      }, null, 2);
    });
  });

  document.querySelectorAll('[data-outreach-id]').forEach((button) => {
    button.addEventListener('click', async () => {
      const id = button.dataset.outreachId;
      const row = fraudRows.find((entry) => entry.id === id);
      const response = await fetch(`/api/orders/${row.orderId}/cancel-and-outreach`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reasonCode: row.classification.toLowerCase().replace(/\s+/g, '_') })
      });

      const payload = await response.json();
      resultBox.textContent = JSON.stringify({
        event: 'merchant_outreach_sent',
        merchant: row.merchant,
        merchantEmail: row.email,
        orderId: row.orderId,
        response: payload
      }, null, 2);
    });
  });
}

function renderQueue() {
  queueList.innerHTML = queueItems
    .map(
      (item) => `
        <div class="queue-item">
          <div class="queue-left">
            <span class="icon">⌕</span>
          </div>
          <div class="queue-main">
            <div class="queue-line">
              <span class="priority">${item.id}</span>
              <button class="update-btn">UPDATE</button>
            </div>
            <div class="queue-label">${item.label}</div>
          </div>
        </div>
      `
    )
    .join('');

  document.querySelectorAll('.update-btn').forEach((button) => {
    button.addEventListener('click', () => {
      const row = button.closest('.queue-item');
      const label = row.querySelector('.queue-label').textContent;
      const email = merchantEmails[Math.floor(Math.random() * merchantEmails.length)];
      merchantEmail.textContent = email;
      classificationType.value = '';
      outreachButton.classList.add('hidden');
      outreachConfirmationNeeded = false;
      const message = `Selected case: ${label}`;
      document.querySelector('.modal-header .title').textContent = message;
    });
  });
}

function renderMerchantTable() {
  merchantTable.innerHTML = merchants
    .map(
      (merchant, index) => `
        <div class="merchant-row">
          <span>${merchant}</span>
          <span>${['GB', 'SE', 'NO', 'FI', 'US'][index % 5]}</span>
        </div>
      `
    )
    .join('');
}

function hideConfirmOverlay() {
  confirmOverlay.classList.add('hidden');
}

function showConfirmOverlay(message) {
  confirmText.textContent = message;
  confirmOverlay.classList.remove('hidden');
}

classificationType.addEventListener('change', () => {
  const selected = classificationType.value;
  if (selected === 'Suspected first-party fraud' || selected === 'Suspected third-party fraud') {
    outreachButton.classList.remove('hidden');
  } else {
    outreachButton.classList.add('hidden');
    outreachConfirmationNeeded = false;
    hideConfirmOverlay();
  }
});

confirmCancel.addEventListener('click', () => {
  outreachConfirmationNeeded = false;
  hideConfirmOverlay();
});

confirmYes.addEventListener('click', async () => {
  const selectedType = classificationType.value || 'Suspected fraud';
  const email = merchantEmail.textContent;

  hideConfirmOverlay();

  try {
    const response = await fetch('/api/outreach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchantEmail: email,
        classification: selectedType,
        notes: 'Internal note for test period. Fraud agent confirmed merchant outreach.'
      })
    });

    const payload = await response.json();
    const ticketUrl = payload.ticketUrl || payload.zendesk?.url || 'https://support.example.zendesk.com/agent/tickets/test';

    const result = document.createElement('div');
    result.className = 'toast';
    result.innerHTML = `
      <div><strong>Outreach finalised</strong></div>
      <div>Classification: ${selectedType}</div>
      <div>Merchant: ${email}</div>
      <div>Internal note created for test period.</div>
      <a href="${ticketUrl}" target="_blank" rel="noreferrer">Open Zendesk ticket</a>
    `;
    document.body.appendChild(result);

    setTimeout(() => result.remove(), 5000);
  } catch (error) {
    const result = document.createElement('div');
    result.className = 'toast';
    result.innerHTML = `
      <div><strong>Outreach failed</strong></div>
      <div>${error.message || 'Unknown error'}</div>
    `;
    document.body.appendChild(result);
    setTimeout(() => result.remove(), 5000);
  }

  outreachConfirmationNeeded = false;
});

outreachButton.addEventListener('click', () => {
  const selectedType = classificationType.value;
  const email = merchantEmail.textContent;

  if (!selectedType || !(selectedType === 'Suspected first-party fraud' || selectedType === 'Suspected third-party fraud')) {
    return;
  }

  if (!outreachConfirmationNeeded) {
    outreachConfirmationNeeded = true;
    showConfirmOverlay(
      `Click again to confirm. This creates an internal note for testing and finalises the outreach in Zendesk for ${email}.`
    );
    return;
  }

  showConfirmOverlay(
    `The outreach is being finalised. This is an internal note during the test period. Click yes to continue to the Zendesk ticket.`
  );
  confirmYes.focus();
});

async function loadOrders() {
  const response = await fetch('/api/orders');
  const orders = await response.json();

  if (!orders || !Array.isArray(orders)) {
    return;
  }

  renderFraudTable();
  resultBox.textContent = JSON.stringify({
    event: 'fraud_table_loaded',
    count: orders.length
  }, null, 2);
}

renderQueue();
renderMerchantTable();
loadOrders();
