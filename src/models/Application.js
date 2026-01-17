import mongoose from 'mongoose';
import crypto from 'crypto';
import {
  encryptValue,
  decryptValue,
  encryptObject,
  decryptObject,
  hashEmail,
  hashPhone,
  hashName,
} from '../utils/encryption.js';

const removeEncryptedFields = (ret) => {
  delete ret.icNumberEncrypted;
  delete ret.phoneEncrypted;
  delete ret.emailEncrypted;
  delete ret.addressEncrypted;
  delete ret.phoneHash;
  delete ret.emailHash;
  delete ret.nameHash;
  return ret;
};

const applicationSchema = new mongoose.Schema(
  {
    applicationId: {
      type: String,
      unique: true,
    },
    loanType: {
      type: String,
      required: true,
      enum: ['personal-loan', 'business-loan', 'car-loan', 'home-loan', 'education-loan'],
    },
    status: {
      type: String,
      enum: ['pending', 'contacted', 'processing', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },

    // Basic Information (Required)
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    nameHash: {
      type: String,
      index: true,
    },
    phoneEncrypted: {
      type: String,
      required: true,
    },
    phoneHash: {
      type: String,
      index: true,
    },

    // Loan Amount Range (for simple form)
    loanAmountRange: {
      type: String,
      enum: ['5000-10000', '10000-30000', '30000-50000', '50000-100000', '100000+'],
    },

    // Optional: Detailed Personal Information
    icNumberEncrypted: String,
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female'],
    },
    maritalStatus: {
      type: String,
      enum: ['single', 'married', 'divorced', 'widowed'],
    },
    nationality: {
      type: String,
      default: 'Malaysian',
    },
    emailEncrypted: String,
    emailHash: {
      type: String,
      index: true,
    },
    addressEncrypted: String,

    // Optional: Employment Information
    employmentStatus: {
      type: String,
      enum: ['employed', 'self-employed', 'government', 'unemployed', 'retired'],
    },
    companyName: String,
    position: String,
    monthlyIncome: Number,
    yearsEmployed: Number,
    employerPhone: String,

    // Optional: Detailed Loan Information
    loanAmount: Number,
    loanTerm: Number, // months
    loanPurpose: String,
    monthlyPayment: Number,

    // Optional: Documents
    documents: [
      {
        type: { type: String }, // ic-front, ic-back, payslip, bank-statement
        url: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],

    // Optional: Consent fields
    ctosConsent: { type: Boolean, default: false },
    termsAccepted: { type: Boolean, default: true },
    privacyAccepted: { type: Boolean, default: true },
    marketingConsent: { type: Boolean, default: false },

    // Admin fields
    notes: String,
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    processedAt: Date,
    rejectionReason: String,
    contactedAt: Date,

    // Tracking
    source: { type: String, default: 'website' },
    ipAddress: String,
    userAgent: String,
    notifications: [
      {
        type: {
          type: String,
          enum: ['received', 'status_update', 'document_reminder', 'approval', 'custom'],
        },
        channel: {
          type: String,
          enum: ['whatsapp', 'email', 'sms'],
          default: 'whatsapp',
        },
        sentAt: { type: Date, default: Date.now },
        sentBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Admin',
        },
        meta: mongoose.Schema.Types.Mixed,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => removeEncryptedFields(ret),
    },
    toObject: {
      virtuals: true,
      transform: (_, ret) => removeEncryptedFields(ret),
    },
  }
);

// Generate application ID before saving
applicationSchema.pre('save', function (next) {
  if (!this.applicationId) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(3).toString('hex').toUpperCase();
    this.applicationId = `SMC-${timestamp}-${random}`;
  }
  this.nameHash = this.fullName ? hashName(this.fullName) : undefined;
  this.phoneHash = this.phone ? hashPhone(this.phone) : undefined;
  this.emailHash = this.email ? hashEmail(this.email) : undefined;
  next();
});

applicationSchema
  .virtual('icNumber')
  .get(function () {
    return decryptValue(this.icNumberEncrypted);
  })
  .set(function (value) {
    this.icNumberEncrypted = value ? encryptValue(value) : undefined;
  });

applicationSchema
  .virtual('phone')
  .get(function () {
    return decryptValue(this.phoneEncrypted);
  })
  .set(function (value) {
    this.phoneEncrypted = value ? encryptValue(value) : undefined;
    this.phoneHash = value ? hashPhone(value) : undefined;
  });

applicationSchema
  .virtual('email')
  .get(function () {
    return decryptValue(this.emailEncrypted);
  })
  .set(function (value) {
    const normalized = value ? value.toLowerCase() : undefined;
    this.emailEncrypted = normalized ? encryptValue(normalized) : undefined;
    this.emailHash = normalized ? hashEmail(normalized) : undefined;
  });

applicationSchema
  .virtual('address')
  .get(function () {
    return decryptObject(this.addressEncrypted) || undefined;
  })
  .set(function (value) {
    this.addressEncrypted = value ? encryptObject(value) : undefined;
  });

// Mask IC number for display
applicationSchema.methods.getMaskedIC = function () {
  const icPlain = this.icNumber;
  if (!icPlain) return '';
  const ic = icPlain.replace(/-/g, '');
  return `${ic.substring(0, 6)}-**-${ic.substring(ic.length - 4)}`;
};

// Get WhatsApp link
applicationSchema.methods.getWhatsAppLink = function (businessNumber) {
  const phonePlain = this.phone;
  if (!phonePlain) return '';
  const phone = phonePlain.replace(/\D/g, '');
  const phoneWithCountry = phone.startsWith('60') ? phone : `60${phone.replace(/^0/, '')}`;
  const message = encodeURIComponent(`Hi ${this.fullName}, thank you for your loan inquiry (${this.applicationId}). I'm from SeaMonee Credit. How can I assist you today?`);
  return `https://wa.me/${phoneWithCountry}?text=${message}`;
};

applicationSchema.index({ applicationId: 1 });
applicationSchema.index({ status: 1, createdAt: -1 });
applicationSchema.index({ phoneEncrypted: 1 });
applicationSchema.index({ phoneHash: 1 });
applicationSchema.index({ emailHash: 1 });
applicationSchema.index({ nameHash: 1 });
applicationSchema.index({ fullName: 'text', loanType: 'text', source: 'text' });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
