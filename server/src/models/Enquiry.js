import mongoose from 'mongoose';

export const ENQUIRY_STATUSES = [
  'New',
  'Pending',
  'Contacted',
  'In Progress',
  'Completed',
  'Rejected',
];

const enquirySchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    company: {
      type: String,
      default: '',
      trim: true,
      maxlength: 140,
    },
    service: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    budget: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    timeline: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: 'New',
    },
    internalNotes: {
      type: String,
      default: '',
      maxlength: 2500,
    },
    source: {
      type: String,
      enum: ['company-site', 'get-a-quote', 'contact-page', 'founder-portfolio'],
      default: 'company-site',
    },
    emailNotificationSent: {
      type: Boolean,
      default: false,
    },
    clientAckSent: {
      type: Boolean,
      default: false,
    },
    clientIpHash: {
      type: String,
      default: '',
    },
  },
  { timestamps: true },
);

enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ service: 1 });

export const Enquiry = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);
