import notificationService from './notificationService.js';
import { registerNotificationHandler } from './notificationQueue.js';

registerNotificationHandler('application.submitted', (payload) =>
  notificationService.handleApplicationSubmission(payload)
);

registerNotificationHandler('contact.submitted', (payload) =>
  notificationService.handleContactSubmission(payload)
);
