import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/database.js';
import Application from '../models/Application.js';
import { hashEmail, hashPhone, hashName } from '../utils/encryption.js';

await connectDB();

const cursor = Application.find({
  $or: [
    { phoneHash: { $exists: false } },
    { emailHash: { $exists: false } },
    { nameHash: { $exists: false } },
  ],
}).cursor();

let updated = 0;

for await (const doc of cursor) {
  let touched = false;
  const phonePlain = doc.phone;
  const emailPlain = doc.email;
  if (phonePlain && !doc.phoneHash) {
    doc.phoneHash = hashPhone(phonePlain);
    touched = true;
  }
  if (emailPlain && !doc.emailHash) {
    doc.emailHash = hashEmail(emailPlain);
    touched = true;
  }
  if (doc.fullName && !doc.nameHash) {
    doc.nameHash = hashName(doc.fullName);
    touched = true;
  }
  if (touched) {
    await doc.save();
    updated += 1;
  }
}

console.log(`Backfilled hash fields for ${updated} applications`);

await mongoose.connection.close();
