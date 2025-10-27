import { TransportEntry } from '@/types';

export const generateInvoiceHTML = (entries: TransportEntry[]): string => {
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const invoiceNo = `DL-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  
  const subtotal = entries.reduce((sum, e) => sum + e.totalRent, 0);
  const gst = subtotal * 0.18;
  const grandTotal = subtotal + gst;

  const entriesHTML = entries.map((entry, index) => `
    <tr>
      <td style="padding: 8px; border: 1px solid #ddd;">${String(index + 1).padStart(4, '0')}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${new Date(entry.date).toLocaleDateString('en-IN')}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${entry.vehicleNumber}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${entry.fromPlace}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${entry.toPlace}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${entry.goodsWeight}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${entry.rent.toFixed(2)}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${entry.collectionPointAmount.toFixed(2)}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${entry.holting.toFixed(2)}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${entry.totalRent.toFixed(2)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 40px;
          color: #000;
        }
        .header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 32px;
          font-weight: bold;
          color: #2563EB;
        }
        .company-info {
          text-align: left;
        }
        .invoice-info {
          text-align: right;
        }
        .section-title {
          font-size: 18px;
          font-weight: bold;
          margin: 20px 0 10px;
          color: #2563EB;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 20px 0;
        }
        th {
          background-color: #2563EB;
          color: white;
          padding: 12px 8px;
          text-align: left;
          border: 1px solid #ddd;
          font-size: 11px;
        }
        td {
          font-size: 11px;
        }
        .totals {
          margin-top: 20px;
          float: right;
          width: 300px;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #ddd;
        }
        .grand-total {
          background-color: #2563EB;
          color: white;
          padding: 12px;
          font-weight: bold;
          font-size: 18px;
        }
        .bank-details {
          margin-top: 100px;
          padding: 20px;
          background-color: #f8f9fa;
          border-radius: 8px;
        }
        .footer {
          margin-top: 40px;
          font-size: 12px;
          color: #666;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-info">
          <div class="logo">DIVYA LOGISTICS</div>
          <p style="margin: 5px 0;">Gurudatta Apt, Shop No 1, Plot No 43/44</p>
          <p style="margin: 5px 0;">Near Bhaji Market, Vishwas Nagar road</p>
          <p style="margin: 5px 0;">Ashok Nagar, Satpur, Nashik-422012</p>
          <p style="margin: 5px 0;">Mob: 9373990397 / 9922990396</p>
          <p style="margin: 5px 0;">Email: services.divyalogistic@gmail.com</p>
          <p style="margin: 10px 0 0; font-weight: bold;">GSTIN: 27BVTPG2886D1Z6</p>
        </div>
        <div class="invoice-info">
          <p style="margin: 5px 0;"><strong>Invoice No.</strong> ${invoiceNo}</p>
          <p style="margin: 5px 0;"><strong>Date:</strong> ${currentDate}</p>
          <p style="margin: 5px 0;"><strong>Billing Branch:</strong> Nashik</p>
        </div>
      </div>

      <div class="section-title">To:</div>
      <p style="margin: 5px 0;"><strong>CESARE BONETTI INTERNATIONAL PVT. LTD.</strong></p>
      <p style="margin: 5px 0;">Gate no. 135 To 140, Gonde Dumble, Igatpuri, Nashik 422403</p>
      <p style="margin: 5px 0;"><strong>GSTIN:</strong> 27AAHCC1670N1ZC</p>

      <div class="section-title">Transport Details:</div>
      <table>
        <thead>
          <tr>
            <th>LR No.</th>
            <th>LR Date</th>
            <th>Vehicle No.</th>
            <th>From</th>
            <th>To</th>
            <th>Weight (Kg)</th>
            <th>Freight (₹)</th>
            <th>Extra Collection Amt (₹)</th>
            <th>Holting (₹)</th>
            <th>Total (₹)</th>
          </tr>
        </thead>
        <tbody>
          ${entriesHTML}
        </tbody>
      </table>

      <div style="clear: both;">
        <div class="totals">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>₹${subtotal.toFixed(2)}</span>
          </div>
          <div class="total-row">
            <span>GST (18%):</span>
            <span>₹${gst.toFixed(2)}</span>
          </div>
          <div class="total-row grand-total">
            <span>GRAND TOTAL:</span>
            <span>₹${grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div class="bank-details">
        <p style="margin: 5px 0; font-weight: bold; font-size: 14px;">Bank Details:</p>
        <p style="margin: 5px 0;">Bank Name: <strong>HDFC BANK</strong></p>
        <p style="margin: 5px 0;">IFSC Code: <strong>HDFC0001246</strong></p>
        <p style="margin: 5px 0;">A/c No.: <strong>50200104483908</strong></p>
        <p style="margin: 5px 0;">Branch: <strong>Sharanpur Road, Nashik</strong></p>
      </div>

      <div class="footer">
        <p style="margin-bottom: 10px;"><strong>Terms & Conditions:</strong></p>
        <ol style="margin: 0; padding-left: 20px;">
          <li>Payments of bill should be made only by A/C Payee cheque/DD/NEFT/RTGS in favor of Divya Logistics.</li>
          <li>All subject to Nashik jurisdiction only.</li>
          <li>It is mandatory to obtain a money receipt from our branch for any payment against bill. Interest @ 2% p.m. or part thereof will be charged if bill is not paid on due date as per contract within 7 days from date of delivery of the goods.</li>
        </ol>
        <p style="margin-top: 20px; text-align: right;">
          Company Stamp /<br>Authorized Sign
        </p>
        <p style="text-align: center; margin-top: 40px; font-style: italic;">
          <strong>DIVYA LOGISTICS</strong><br>
          This is a computer generated invoice.
        </p>
      </div>
    </body>
    </html>
  `;
};

export const downloadInvoiceHTML = (html: string, filename: string) => {
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
