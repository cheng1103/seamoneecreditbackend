import mongoose from 'mongoose';
import slugify from 'slugify';

const blogSchema = new mongoose.Schema(
  {
    title: {
      en: { type: String, required: true },
      ms: { type: String, required: true },
    },
    slug: {
      type: String,
      unique: true,
    },
    content: {
      en: { type: String, required: true },
      ms: { type: String, required: true },
    },
    excerpt: {
      en: { type: String },
      ms: { type: String },
    },
    featuredImage: {
      url: String,
      alt: {
        en: String,
        ms: String,
      },
    },
    category: {
      type: String,
      enum: ['tips', 'news', 'guides', 'comparison', 'updates'],
      default: 'tips',
    },
    tags: [String],
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },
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
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    views: { type: Number, default: 0 },
    publishedAt: Date,
  },
  { timestamps: true }
);

// Auto-generate slug from English title
blogSchema.pre('save', function (next) {
  if (this.isModified('title.en') || !this.slug) {
    this.slug = slugify(this.title.en, { lower: true, strict: true });
  }
  // Set publishedAt when first published
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  // Auto-generate excerpt if not provided
  if (this.isModified('content.en') && !this.excerpt?.en) {
    this.excerpt = {
      en: this.content.en.replace(/<[^>]*>/g, '').substring(0, 160) + '...',
      ms: this.content.ms.replace(/<[^>]*>/g, '').substring(0, 160) + '...',
    };
  }
  next();
});

blogSchema.index({ slug: 1 });
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ category: 1 });
blogSchema.index({ tags: 1 });

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
