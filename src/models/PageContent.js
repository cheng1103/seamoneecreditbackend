import mongoose from 'mongoose';

const pageContentSchema = new mongoose.Schema(
  {
    page: {
      type: String,
      required: true,
      unique: true,
      enum: ['home', 'about', 'contact', 'privacy', 'terms', 'disclaimer'],
    },
    sections: {
      type: Map,
      of: new mongoose.Schema(
        {
          title: {
            en: String,
            ms: String,
          },
          subtitle: {
            en: String,
            ms: String,
          },
          content: {
            en: String,
            ms: String,
          },
          items: [
            {
              title: {
                en: String,
                ms: String,
              },
              description: {
                en: String,
                ms: String,
              },
              icon: String,
              image: String,
            },
          ],
          image: String,
          cta: {
            text: {
              en: String,
              ms: String,
            },
            url: String,
          },
        },
        { _id: false }
      ),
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
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

pageContentSchema.index({ page: 1 });

const PageContent = mongoose.model('PageContent', pageContentSchema);
export default PageContent;
