import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      en: { type: String, required: true },
      ms: { type: String, required: true },
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      en: { type: String, required: true },
      ms: { type: String, required: true },
    },
    shortDescription: {
      en: { type: String },
      ms: { type: String },
    },
    features: [
      {
        en: String,
        ms: String,
      },
    ],
    loanAmount: {
      min: { type: Number, default: 5000 },
      max: { type: Number, default: 200000 },
    },
    interestRate: {
      min: { type: Number, default: 4.88 },
      max: { type: Number, default: 18 },
      type: { type: String, enum: ['flat', 'reducing'], default: 'flat' },
    },
    tenure: {
      min: { type: Number, default: 12 }, // months
      max: { type: Number, default: 120 }, // months
    },
    processingFee: {
      type: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
      value: { type: Number, default: 3 },
    },
    requirements: [
      {
        en: String,
        ms: String,
      },
    ],
    documents: [
      {
        en: String,
        ms: String,
      },
    ],
    eligibility: {
      minAge: { type: Number, default: 21 },
      maxAge: { type: Number, default: 60 },
      minSalary: { type: Number, default: 2000 },
      employmentTypes: [{ type: String }], // employed, self-employed, government
      nationality: [{ type: String, default: ['Malaysian'] }],
    },
    icon: String,
    image: String,
    ctosRequired: { type: Boolean, default: true },
    ctosFee: { type: Number, default: 30 },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    seo: {
      title: {
        en: String,
        ms: String,
      },
      description: {
        en: String,
        ms: String,
      },
      keywords: [String],
    },
  },
  { timestamps: true }
);

productSchema.index({ slug: 1 });
productSchema.index({ isActive: 1, order: 1 });

const Product = mongoose.model('Product', productSchema);
export default Product;
