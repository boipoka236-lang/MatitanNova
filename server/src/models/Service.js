import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: 260,
      default: '',
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    features: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [],
    },
    processSteps: {
      type: [
        {
          title: String,
          detail: String,
        },
      ],
      default: [],
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    iconName: {
      type: String,
      default: 'Code2',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

serviceSchema.index({ isActive: 1, order: 1 });

export const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);
