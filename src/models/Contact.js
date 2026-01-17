import mongoose from 'mongoose';
import { encryptValue, decryptValue } from '../utils/encryption.js';

const stripEncryptedFields = (ret) => {
  delete ret.phoneEncrypted;
  delete ret.emailEncrypted;
  delete ret.messageEncrypted;
  return ret;
};

const resolvePayload = (doc, encryptedKey, legacyKey) => {
  if (doc[encryptedKey]) {
    return doc[encryptedKey];
  }
  if (!doc.$__ && doc[legacyKey]) {
    return doc[legacyKey];
  }
  if (typeof doc.get === 'function') {
    const legacy = doc.get(legacyKey);
    if (legacy) return legacy;
  }
  if (doc._doc && doc._doc[legacyKey]) {
    return doc._doc[legacyKey];
  }
  return undefined;
};

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phoneEncrypted: { type: String, required: true },
    emailEncrypted: { type: String, required: true },
    subject: { type: String, required: true },
    messageEncrypted: { type: String, required: true },
    status: {
      type: String,
      enum: ['new', 'read', 'replied', 'archived'],
      default: 'new',
    },
    repliedAt: Date,
    repliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    replyMessage: String,
    ipAddress: String,
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => stripEncryptedFields(ret),
    },
    toObject: {
      virtuals: true,
      transform: (_, ret) => stripEncryptedFields(ret),
    },
  }
);

contactSchema
  .virtual('phone')
  .get(function () {
    return decryptValue(resolvePayload(this, 'phoneEncrypted', 'phone'));
  })
  .set(function (value) {
    this.phoneEncrypted = value ? encryptValue(value) : undefined;
  });

contactSchema
  .virtual('email')
  .get(function () {
    return decryptValue(resolvePayload(this, 'emailEncrypted', 'email'));
  })
  .set(function (value) {
    this.emailEncrypted = value ? encryptValue(value.toLowerCase()) : undefined;
  });

contactSchema
  .virtual('message')
  .get(function () {
    return decryptValue(resolvePayload(this, 'messageEncrypted', 'message'));
  })
  .set(function (value) {
    this.messageEncrypted = value ? encryptValue(value) : undefined;
  });

contactSchema.index({ status: 1, createdAt: -1 });

const Contact = mongoose.model('Contact', contactSchema);
export default Contact;
