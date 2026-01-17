import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: String, // e.g., "Kuala Lumpur"
    avatar: String,
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    content: {
      en: { type: String, required: true },
      ms: { type: String, required: true },
    },
    loanType: String, // e.g., "Personal Loan"
    loanAmount: String, // e.g., "RM 50,000" (for display only, not actual amount)
    occupation: String,
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

testimonialSchema.index({ isActive: 1, order: 1 });
testimonialSchema.index({ isFeatured: 1 });

const Testimonial = mongoose.model('Testimonial', testimonialSchema);
export default Testimonial;
