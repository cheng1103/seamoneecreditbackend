import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: 'SeaMoneeCredit' },
    tagline: {
      en: { type: String, default: 'Your Trusted Financial Partner' },
      ms: { type: String, default: 'Rakan Kewangan Anda Yang Dipercayai' },
    },
    logo: {
      light: String,
      dark: String,
    },
    favicon: String,
    contact: {
      phone: String,
      whatsapp: String,
      email: String,
      address: {
        en: String,
        ms: String,
      },
      googleMapsUrl: String,
      geo: {
        lat: Number,
        lng: Number,
      },
    },
    businessHours: {
      en: { type: String, default: 'Monday - Friday: 9:00 AM - 6:00 PM' },
      ms: { type: String, default: 'Isnin - Jumaat: 9:00 PG - 6:00 PTG' },
    },
    social: {
      facebook: String,
      instagram: String,
      linkedin: String,
      twitter: String,
      youtube: String,
      tiktok: String,
    },
    seo: {
      defaultTitle: {
        en: { type: String, default: 'Personal Loan Malaysia | SeaMoneeCredit' },
        ms: { type: String, default: 'Pinjaman Peribadi Malaysia | SeaMoneeCredit' },
      },
      defaultDescription: {
        en: { type: String, default: 'Apply for personal loan in Malaysia with interest rates from 4.88% p.a. Fast approval, flexible tenure. Apply online now!' },
        ms: { type: String, default: 'Mohon pinjaman peribadi di Malaysia dengan kadar faedah dari 4.88% p.a. Kelulusan cepat, tempoh fleksibel. Mohon sekarang!' },
      },
      keywords: [String],
      aggregateRating: {
        value: { type: Number, default: 4.9 },
        count: { type: Number, default: 120 },
      },
      googleVerification: String,
    },
    features: {
      showWhatsappButton: { type: Boolean, default: true },
      showLoanCalculator: { type: Boolean, default: true },
      enableBlog: { type: Boolean, default: true },
      enableTestimonials: { type: Boolean, default: true },
    },
    legal: {
      companyName: String,
      registrationNumber: String, // SSM number
      licenseNumber: String, // Money lender license
    },
    analytics: {
      googleAnalyticsId: String,
      facebookPixelId: String,
    },
    locations: [
      {
        slug: { type: String, required: true },
        name: {
          en: String,
          ms: String,
        },
        summary: {
          en: String,
          ms: String,
        },
        address: {
          en: String,
          ms: String,
        },
        phone: String,
        whatsapp: String,
        email: String,
        hours: {
          en: String,
          ms: String,
        },
        mapEmbedUrl: String,
        geo: {
          lat: Number,
          lng: Number,
        },
        services: [
          {
            en: String,
            ms: String,
          },
        ],
        areasServed: [
          {
            en: String,
            ms: String,
          },
        ],
        faqs: [
          {
            question: {
              en: String,
              ms: String,
            },
            answer: {
              en: String,
              ms: String,
            },
          },
        ],
        ratingSummary: {
          score: Number,
          count: Number,
        },
      },
    ],
  },
  { timestamps: true }
);

// Ensure only one settings document exists
siteSettingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
export default SiteSettings;
