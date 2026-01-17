/**
 * WhatsApp Business API Service
 *
 * This service handles WhatsApp message sending using the WhatsApp Business API.
 * It supports sending notifications for loan applications, status updates, and reminders.
 *
 * Note: You'll need to set up a WhatsApp Business API account and configure the credentials.
 * Popular providers: Twilio, MessageBird, 360dialog, Meta (official)
 */

import axios from 'axios';

// WhatsApp API Configuration
const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL || 'https://graph.facebook.com/v18.0';
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const WHATSAPP_BUSINESS_NUMBER = process.env.WHATSAPP_BUSINESS_NUMBER || '+60123456789';

class WhatsAppService {
  constructor() {
    this.apiUrl = WHATSAPP_API_URL;
    this.phoneNumberId = WHATSAPP_PHONE_NUMBER_ID;
    this.accessToken = WHATSAPP_ACCESS_TOKEN;
  }

  /**
   * Format Malaysian phone number to international format
   */
  formatPhoneNumber(phone) {
    // Remove spaces, dashes, and other characters
    let cleaned = phone.replace(/[^0-9+]/g, '');

    // If starts with 0, replace with +60
    if (cleaned.startsWith('0')) {
      cleaned = '+60' + cleaned.slice(1);
    }

    // If doesn't start with +, add +60
    if (!cleaned.startsWith('+')) {
      cleaned = '+60' + cleaned;
    }

    return cleaned;
  }

  /**
   * Send a text message via WhatsApp
   */
  async sendTextMessage(to, message) {
    const formattedNumber = this.formatPhoneNumber(to);

    try {
      const response = await axios.post(
        `${this.apiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: formattedNumber.replace('+', ''),
          type: 'text',
          text: {
            preview_url: false,
            body: message,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('WhatsApp message sent successfully:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error sending WhatsApp message:', error.response?.data || error.message);
      return { success: false, error: error.response?.data || error.message };
    }
  }

  /**
   * Send a template message (pre-approved messages)
   */
  async sendTemplateMessage(to, templateName, language, components = []) {
    const formattedNumber = this.formatPhoneNumber(to);

    try {
      const response = await axios.post(
        `${this.apiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: formattedNumber.replace('+', ''),
          type: 'template',
          template: {
            name: templateName,
            language: {
              code: language,
            },
            components: components,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('WhatsApp template message sent successfully:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error sending WhatsApp template message:', error.response?.data || error.message);
      return { success: false, error: error.response?.data || error.message };
    }
  }

  /**
   * Send application received notification
   */
  async sendApplicationReceived(phone, name, applicationId, loanType) {
    const message =
`Terima kasih ${name}!

Permohonan pinjaman anda telah diterima.

ID Permohonan: ${applicationId}
Jenis Pinjaman: ${loanType}

Kami akan menghubungi anda dalam tempoh 24 jam untuk langkah seterusnya.

Terima kasih kerana memilih SeaMoneeCredit.

---

Thank you ${name}!

Your loan application has been received.

Application ID: ${applicationId}
Loan Type: ${loanType}

We will contact you within 24 hours for the next steps.

Thank you for choosing SeaMoneeCredit.`;

    return this.sendTextMessage(phone, message);
  }

  /**
   * Send application status update notification
   */
  async sendStatusUpdate(phone, name, applicationId, status, statusMessage) {
    const statusTranslations = {
      pending: { en: 'Pending Review', ms: 'Dalam Semakan' },
      reviewing: { en: 'Under Review', ms: 'Sedang Disemak' },
      approved: { en: 'Approved', ms: 'Diluluskan' },
      rejected: { en: 'Rejected', ms: 'Ditolak' },
      disbursed: { en: 'Disbursed', ms: 'Telah Dikeluarkan' },
    };

    const statusText = statusTranslations[status] || { en: status, ms: status };

    const message =
`Salam ${name},

Status permohonan pinjaman anda telah dikemaskini.

ID Permohonan: ${applicationId}
Status Baru: ${statusText.ms}

${statusMessage || ''}

Untuk pertanyaan, sila hubungi kami.

---

Dear ${name},

Your loan application status has been updated.

Application ID: ${applicationId}
New Status: ${statusText.en}

${statusMessage || ''}

For inquiries, please contact us.

SeaMoneeCredit
+60 3-1234 5678`;

    return this.sendTextMessage(phone, message);
  }

  /**
   * Send document reminder
   */
  async sendDocumentReminder(phone, name, applicationId, missingDocs) {
    const docsList = missingDocs.join('\n- ');

    const message =
`Salam ${name},

Permohonan pinjaman anda (${applicationId}) memerlukan dokumen tambahan:

- ${docsList}

Sila muat naik dokumen yang diperlukan untuk meneruskan permohonan anda.

---

Dear ${name},

Your loan application (${applicationId}) requires additional documents:

- ${docsList}

Please upload the required documents to proceed with your application.

SeaMoneeCredit`;

    return this.sendTextMessage(phone, message);
  }

  /**
   * Send payment reminder
   */
  async sendPaymentReminder(phone, name, dueDate, amount) {
    const message =
`Salam ${name},

Ini adalah peringatan bahawa bayaran pinjaman anda sebanyak RM${amount.toLocaleString()} akan jatuh tempo pada ${dueDate}.

Sila pastikan pembayaran dibuat tepat pada masanya untuk mengelakkan caj lewat.

---

Dear ${name},

This is a reminder that your loan payment of RM${amount.toLocaleString()} is due on ${dueDate}.

Please ensure payment is made on time to avoid late charges.

SeaMoneeCredit`;

    return this.sendTextMessage(phone, message);
  }

  /**
   * Send welcome message after approval
   */
  async sendApprovalWelcome(phone, name, loanAmount, monthlyPayment, tenure) {
    const message =
`Tahniah ${name}! 🎉

Permohonan pinjaman anda telah DILULUSKAN!

Butiran Pinjaman:
- Jumlah: RM${loanAmount.toLocaleString()}
- Bayaran Bulanan: RM${monthlyPayment.toLocaleString()}
- Tempoh: ${tenure} bulan

Dana akan dikreditkan ke akaun anda dalam 1-2 hari bekerja.

---

Congratulations ${name}! 🎉

Your loan application has been APPROVED!

Loan Details:
- Amount: RM${loanAmount.toLocaleString()}
- Monthly Payment: RM${monthlyPayment.toLocaleString()}
- Tenure: ${tenure} months

Funds will be credited to your account within 1-2 business days.

SeaMoneeCredit`;

    return this.sendTextMessage(phone, message);
  }
}

// Export singleton instance
const whatsappService = new WhatsAppService();
export default whatsappService;
