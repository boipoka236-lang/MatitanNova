import mongoose from 'mongoose';
import { ADMIN_ROLES } from './Admin.js';

const invitationSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ADMIN_ROLES.filter((r) => r !== 'SUPER_ADMIN'),
      default: 'EDITOR',
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    usedAt: {
      type: Date,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
  },
  { timestamps: true },
);

invitationSchema.index({ email: 1, expiresAt: 1 });

export const Invitation =
  mongoose.models.Invitation || mongoose.model('Invitation', invitationSchema);
