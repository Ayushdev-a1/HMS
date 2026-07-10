import { HOSPITAL_NAME, HOSPITAL_ADDRESS, HOSPITAL_PHONE, HOSPITAL_EMAIL, HOSPITAL_GST } from './constants';
import { format } from 'date-fns';

export const formatCurrency = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatDate = (dateStr: string): string => {
  try {
    return format(new Date(dateStr), 'dd MMM yyyy');
  } catch {
    return dateStr;
  }
};

export const formatDateTime = (dateStr: string): string => {
  try {
    return format(new Date(dateStr), 'dd MMM yyyy, hh:mm a');
  } catch {
    return dateStr;
  }
};

export const formatTime = (dateStr: string): string => {
  try {
    return format(new Date(dateStr), 'hh:mm a');
  } catch {
    return dateStr;
  }
};

export const formatPhone = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const generateInvoiceNumber = (): string => {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `INV-${year}${month}-${random}`;
};

export const generateInvoiceHTML = (invoice: any, patient: any): string => {
  const subtotal = invoice.items.reduce((sum: number, item: any) => sum + item.total, 0);
  const taxAmount = subtotal * (invoice.taxRate || 0.05);
  const discount = invoice.discount || 0;
  const total = subtotal + taxAmount - discount;

  const itemRows = invoice.items
    .map(
      (item: any) => `
      <tr>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${item.description}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB; text-align: right;">₹${item.unitPrice.toFixed(2)}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB; text-align: right; font-weight: 600;">₹${item.total.toFixed(2)}</td>
      </tr>
    `
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Invoice ${invoice.invoiceNumber}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, 'Helvetica Neue', Arial, sans-serif; color: #1A1D23; background: #fff; }
        .container { max-width: 700px; margin: 0 auto; padding: 40px 32px; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
        .hospital-name { font-size: 22px; font-weight: 700; color: #1A6FBF; margin-bottom: 4px; }
        .hospital-info { font-size: 12px; color: #6B7280; line-height: 1.6; }
        .invoice-badge { background: #E8F4FF; border: 2px solid #1A6FBF; border-radius: 8px; padding: 12px 20px; text-align: right; }
        .invoice-title { font-size: 20px; font-weight: 700; color: #1A6FBF; }
        .invoice-num { font-size: 13px; color: #6B7280; margin-top: 4px; }
        .section { display: flex; justify-content: space-between; margin-bottom: 32px; gap: 24px; }
        .info-block { flex: 1; }
        .info-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; color: #9CA3AF; margin-bottom: 8px; }
        .info-value { font-size: 14px; color: #1A1D23; line-height: 1.6; }
        .info-name { font-size: 16px; font-weight: 600; color: #1A1D23; margin-bottom: 4px; }
        .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .status-paid { background: #DCFCE7; color: #16A34A; }
        .status-pending { background: #FFF8E7; color: #D97706; }
        .status-overdue { background: #FDECEA; color: #E53935; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        thead { background: #1A6FBF; }
        thead th { color: #fff; padding: 12px; text-align: left; font-size: 13px; font-weight: 600; }
        thead th:last-child, thead th:nth-child(3), thead th:nth-child(2) { text-align: right; }
        thead th:nth-child(2) { text-align: center; }
        tbody tr:nth-child(even) { background: #F9FAFB; }
        .totals { display: flex; justify-content: flex-end; }
        .totals-table { width: 280px; }
        .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
        .totals-divider { border-top: 1px solid #E5E7EB; margin: 8px 0; }
        .totals-total { font-size: 17px; font-weight: 700; color: #1A6FBF; padding: 10px 0; }
        .footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid #E5E7EB; text-align: center; font-size: 12px; color: #9CA3AF; line-height: 1.8; }
        .gst-note { font-size: 11px; color: #9CA3AF; margin-top: 16px; }
        .watermark { color: #E8F4FF; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div>
            <div class="hospital-name">🏥 ${HOSPITAL_NAME}</div>
            <div class="hospital-info">
              ${HOSPITAL_ADDRESS}<br/>
              ${HOSPITAL_PHONE} | ${HOSPITAL_EMAIL}<br/>
              GST: ${HOSPITAL_GST}
            </div>
          </div>
          <div class="invoice-badge">
            <div class="invoice-title">INVOICE</div>
            <div class="invoice-num">${invoice.invoiceNumber}</div>
          </div>
        </div>

        <div class="section">
          <div class="info-block">
            <div class="info-label">Bill To</div>
            <div class="info-name">${patient?.name || 'N/A'}</div>
            <div class="info-value">
              ${patient?.phone || ''}<br/>
              ${patient?.email || ''}<br/>
              ${patient?.address || ''}
            </div>
          </div>
          <div class="info-block" style="text-align: right;">
            <div class="info-label">Invoice Details</div>
            <div class="info-value">
              <strong>Date:</strong> ${formatDate(invoice.date)}<br/>
              <strong>Due:</strong> ${formatDate(invoice.dueDate)}<br/>
              <strong>Status:</strong> <span class="status-badge status-${invoice.status}">${invoice.status.toUpperCase()}</span>
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align:center;">Qty</th>
              <th style="text-align:right;">Unit Price</th>
              <th style="text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows}
          </tbody>
        </table>

        <div class="totals">
          <div class="totals-table">
            <div class="totals-row"><span>Subtotal</span><span>₹${subtotal.toFixed(2)}</span></div>
            <div class="totals-row"><span>GST (5%)</span><span>₹${taxAmount.toFixed(2)}</span></div>
            ${discount > 0 ? `<div class="totals-row" style="color: #00A878;"><span>Discount</span><span>-₹${discount.toFixed(2)}</span></div>` : ''}
            <div class="totals-divider"></div>
            <div class="totals-row totals-total"><span>Total</span><span>₹${total.toFixed(2)}</span></div>
          </div>
        </div>

        <div class="gst-note">* All amounts include applicable GST. This is a computer-generated invoice.</div>

        <div class="footer">
          Thank you for choosing ${HOSPITAL_NAME}<br/>
          For queries: ${HOSPITAL_EMAIL} | ${HOSPITAL_PHONE}<br/>
          <em>Get well soon! 💙</em>
        </div>
      </div>
    </body>
    </html>
  `;
};
