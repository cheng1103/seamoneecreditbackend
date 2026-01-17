import nodemailer from 'nodemailer';

const requiredFields = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'];

const hasEmailConfig = requiredFields.every((key) => Boolean(process.env[key]));

const parseRecipients = (value) =>
  (value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const formatCurrency = (value) => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '-';
  }
  return `RM ${value.toLocaleString()}`;
};

class EmailService {
  constructor() {
    this.from = process.env.SMTP_FROM || 'SeaMoneeCredit <no-reply@seamoneecredit.com>';
    this.fallbackAdmins = parseRecipients(process.env.NOTIFICATION_EMAILS);

    if (hasEmailConfig) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true' || Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } else {
      console.warn('EmailService: SMTP_* env vars missing, email notifications disabled.');
    }
  }

  getAdminRecipients(settings) {
    const siteEmails = settings?.contact?.email ? [settings.contact.email] : [];
    const recipients = [...siteEmails, ...this.fallbackAdmins];
    return Array.from(new Set(recipients.filter(Boolean)));
  }

  async sendMail(options) {
    if (!this.transporter) {
      console.warn('EmailService: transporter not configured, skipping email', options.subject);
      return { success: false, skipped: true };
    }

    const payload = {
      from: this.from,
      ...options,
    };

    await this.transporter.sendMail(payload);
    return { success: true };
  }

  async notifyAdminsOfApplication(application, settings) {
    const recipients = this.getAdminRecipients(settings);
    if (!recipients.length) {
      return { success: false, skipped: true };
    }

    const subject = `New Loan Application - ${application.fullName}`;
    const text = [
      `A new loan application was submitted via SeaMoneeCredit.`,
      '',
      `Applicant: ${application.fullName}`,
      `Application ID: ${application.applicationId}`,
      `Loan Type: ${application.loanType}`,
      `Loan Amount: ${formatCurrency(application.loanAmount)}`,
      `Monthly Income: ${formatCurrency(application.monthlyIncome)}`,
      `Phone: ${application.phone}`,
      `Email: ${application.email}`,
      '',
      `Review the application in the admin panel.`,
    ].join('\n');

    return this.sendMail({
      to: recipients.join(','),
      subject,
      text,
    });
  }

  async sendApplicantConfirmation(application, settings) {
    if (!application?.email) {
      return { success: false, skipped: true };
    }

    const subject = 'We received your loan application';
    const text = [
      `Hi ${application.fullName},`,
      '',
      `Thank you for submitting your loan application to SeaMoneeCredit.`,
      `Application ID: ${application.applicationId}`,
      `Loan Type: ${application.loanType}`,
      '',
      `Our team will review your details and reach out within the next business day.`,
      '',
      `Best regards,`,
      settings?.siteName || 'SeaMoneeCredit',
      settings?.contact?.phone ? `Phone: ${settings.contact.phone}` : '',
      settings?.contact?.email ? `Email: ${settings.contact.email}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return this.sendMail({
      to: application.email,
      subject,
      text,
    });
  }

  async notifyAdminsOfContact(contact, settings) {
    const recipients = this.getAdminRecipients(settings);
    if (!recipients.length) {
      return { success: false, skipped: true };
    }

    const subject = `New Contact Message - ${contact.subject}`;
    const text = [
      `A new contact form submission was received.`,
      '',
      `Name: ${contact.name}`,
      `Phone: ${contact.phone}`,
      `Email: ${contact.email}`,
      `Subject: ${contact.subject}`,
      '',
      contact.message,
    ].join('\n');

    return this.sendMail({
      to: recipients.join(','),
      subject,
      text,
      replyTo: contact.email,
    });
  }

  async sendContactAutoReply(contact, settings) {
    if (!contact?.email) {
      return { success: false, skipped: true };
    }

    const subject = 'Thanks for reaching out to SeaMoneeCredit';
    const text = [
      `Hi ${contact.name},`,
      '',
      `Thank you for contacting SeaMoneeCredit. Our team has received your message regarding "${contact.subject}".`,
      `We typically respond within 1 business day.`,
      '',
      `Message preview:`,
      contact.message,
      '',
      `Regards,`,
      settings?.siteName || 'SeaMoneeCredit',
      settings?.contact?.phone ? `Phone: ${settings.contact.phone}` : '',
      settings?.contact?.email ? `Email: ${settings.contact.email}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return this.sendMail({
      to: contact.email,
      subject,
      text,
    });
  }
}

const emailService = new EmailService();

export default emailService;
