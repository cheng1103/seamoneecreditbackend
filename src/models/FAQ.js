import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: {
      en: { type: String, required: true },
      ms: { type: String, required: true },
    },
    answer: {
      en: { type: String, required: true },
      ms: { type: String, required: true },
    },
    category: {
      type: String,
      enum: ['general', 'application', 'payment', 'requirements', 'fees'],
      default: 'general',
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

faqSchema.index({ category: 1, order: 1 });
faqSchema.index({ isActive: 1 });

const FAQ = mongoose.model('FAQ', faqSchema);
export default FAQ;
