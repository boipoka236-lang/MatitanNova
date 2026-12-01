import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    label: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 340,
      default: '',
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    technologies: {
      type: [String],
      default: [],
    },
    architectureHighlights: {
      type: [String],
      default: [],
    },
    thumbnail: {
      type: String,
      default: '',
      trim: true,
    },
    thumbnails: {
      type: [String],
      default: [],
    },
    gallery: {
      type: [String],
      default: [],
    },
    visualTheme: {
      type: String,
      enum: ['ai', 'saas', 'web', 'mobile', 'cloud', 'design'],
      default: 'web',
    },
    liveUrl: {
      type: String,
      default: '',
      trim: true,
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['completed', 'in-progress', 'showcase'],
      default: 'completed',
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isSample: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

projectSchema.index({ isPublished: 1, isFeatured: -1, createdAt: -1 });
projectSchema.index({ category: 1 });

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
