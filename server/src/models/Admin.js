import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUPPORT'];

const refreshTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    userAgent: { type: String, default: 'unknown' },
    ipHash: { type: String, default: '' },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const loginHistorySchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    success: { type: Boolean, required: true },
    ipHash: { type: String, default: '' },
    userAgent: { type: String, default: 'unknown' },
    reason: { type: String, default: '' },
  },
  { _id: false },
);

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ADMIN_ROLES,
      default: 'EDITOR',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    mfaEnabled: {
      type: Boolean,
      default: false,
    },
    mfaSecret: {
      type: String,
      default: '',
      select: false,
    },
    emailVerifyTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    emailVerifyExpires: {
      type: Date,
      default: null,
      select: false,
    },
    resetPasswordTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      default: null,
      select: false,
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
    refreshTokens: {
      type: [refreshTokenSchema],
      default: [],
      select: false,
    },
    loginHistory: {
      type: [loginHistorySchema],
      default: [],
      select: false,
    },
  },
  { timestamps: true },
);

adminSchema.index({ role: 1, isActive: 1 });

adminSchema.methods.comparePassword = function comparePassword(plainText) {
  return bcrypt.compare(plainText, this.passwordHash);
};

adminSchema.statics.hashPassword = function hashPassword(plainText) {
  return bcrypt.hash(plainText, 12);
};

export const Admin = mongoose.models.Admin || mongoose.model('Admin', adminSchema);
