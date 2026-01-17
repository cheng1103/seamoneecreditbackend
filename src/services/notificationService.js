import Application from '../models/Application.js';
import Contact from '../models/Contact.js';
import SiteSettings from '../models/SiteSettings.js';
import emailService from './email.js';
import whatsappService from './whatsapp.js';

const shouldAutoWhatsapp =
  process.env.ENABLE_WHATSAPP_NOTIFICATIONS === 'true' &&
  Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN);

class NotificationService {
  async handleApplicationSubmission(payload = {}) {
    const application = await this.resolveApplication(payload);
    if (!application) return;
    const settings = await SiteSettings.getSettings();

    await Promise.allSettled([
      emailService.notifyAdminsOfApplication(application, settings),
      emailService.sendApplicantConfirmation(application, settings),
      this.sendWhatsappAcknowledgement(application),
    ]);
  }

  async handleContactSubmission(payload = {}) {
    const contact = await this.resolveContact(payload);
    if (!contact) return;
    const settings = await SiteSettings.getSettings();

    await Promise.allSettled([
      emailService.notifyAdminsOfContact(contact, settings),
      emailService.sendContactAutoReply(contact, settings),
    ]);
  }

  async resolveApplication(payload) {
    if (payload.application) {
      return payload.application;
    }
    if (payload.applicationId) {
      return Application.findById(payload.applicationId).lean({ virtuals: true });
    }
    return null;
  }

  async resolveContact(payload) {
    if (payload.contact) {
      return payload.contact;
    }
    if (payload.contactId) {
      return Contact.findById(payload.contactId).lean({ virtuals: true });
    }
    return null;
  }

  async sendWhatsappAcknowledgement(application) {
    if (!shouldAutoWhatsapp) {
      return { success: false, skipped: true };
    }
    if (!application?.phone) {
      return { success: false, skipped: true };
    }
    try {
      return await whatsappService.sendApplicationReceived(
        application.phone,
        application.fullName,
        application.applicationId,
        application.loanType
      );
    } catch (error) {
      console.error('WhatsApp acknowledgement failed:', error.message || error);
      return { success: false, error };
    }
  }
}

const notificationService = new NotificationService();

export default notificationService;
