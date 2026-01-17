import 'dotenv/config';
import process from 'process';
import connectDB from '../config/database.js';
import notificationService from '../services/notificationService.js';

const usage = `
Usage:
  node src/scripts/send-notification.js application <applicationId>
  node src/scripts/send-notification.js contact <contactId>
`;

const [,, type, id] = process.argv;

if (!type || !id) {
  console.log(usage);
  process.exit(1);
}

const run = async () => {
  await connectDB();

  try {
    if (type === 'application') {
      await notificationService.handleApplicationSubmission({ applicationId: id });
      console.log(`Notification triggered for application ${id}`);
    } else if (type === 'contact') {
      await notificationService.handleContactSubmission({ contactId: id });
      console.log(`Notification triggered for contact ${id}`);
    } else {
      console.log(usage);
      process.exit(1);
    }
  } catch (error) {
    console.error('Notification CLI failed:', error);
  } finally {
    process.exit(0);
  }
};

run();
