import { z } from 'zod';
import { ADMIN_ROLES } from '../models/Admin.js';
import { ENQUIRY_STATUSES } from '../models/Enquiry.js';

const strongPassword = z
  .string()
  .min(10, 'Password must be at least 10 characters.')
  .max(128, 'Password is too long.')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter.')
  .regex(/\d/, 'Password must include at least one number.');

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email address is required.'),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional().default(false),
  mfaCode: z.string().trim().optional().default(''),
});

export const invitationCreateSchema = z.object({
  email: z.string().trim().email('Valid professional email is required.'),
  role: z.enum(['ADMIN', 'EDITOR', 'SUPPORT']).default('EDITOR'),
  expiresInHours: z.number().int().min(1).max(168).optional().default(48),
});

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name is required.').max(120),
    email: z.string().trim().email('Valid professional email is required.'),
    password: strongPassword,
    confirmPassword: z.string(),
    invitationToken: z.string().trim().min(16, 'Valid invitation token is required.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(16, 'Verification token is required.'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email address is required.'),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, 'Reset token is required.'),
    password: strongPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: strongPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
  });

export const mfaVerifySchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit authenticator code.'),
});

export const teamMemberUpdateSchema = z.object({
  role: z.enum(ADMIN_ROLES).optional(),
  isActive: z.boolean().optional(),
});

export const enquiryCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(30)
    .regex(/^[+\d\s().-]+$/),
  companyName: z.string().trim().max(140).optional().default(''),
  service: z.string().trim().min(2).max(120),
  budget: z.string().trim().min(2).max(80),
  timeline: z.string().trim().min(2).max(80),
  description: z.string().trim().min(20).max(4000),
  source: z
    .enum(['company-site', 'get-a-quote', 'contact-page', 'founder-portfolio'])
    .optional()
    .default('company-site'),
  website: z.string().max(0).optional().default(''),
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  internalNotes: z.string().trim().max(2500).optional(),
});

const optionalAssetUrl = z
  .string()
  .trim()
  .refine((v) => v === '' || /^https?:\/\/.+/.test(v) || v.startsWith('/uploads/'), {
    message: 'Must be a valid http(s) URL or uploaded asset path.',
  });

export const projectCreateSchema = z.object({
  title: z.string().trim().min(2).max(140),
  slug: z.string().trim().max(160).optional(),
  label: z.string().trim().max(60).optional().default(''),
  category: z.string().trim().min(2).max(80),
  shortDescription: z.string().trim().max(340).optional().default(''),
  description: z.string().trim().min(10).max(5000),
  technologies: z.array(z.string().trim().min(1)).default([]),
  architectureHighlights: z.array(z.string().trim().min(1)).default([]),
  thumbnail: optionalAssetUrl.optional().default(''),
  thumbnails: z.array(optionalAssetUrl).optional().default([]),
  gallery: z.array(optionalAssetUrl).optional().default([]),
  visualTheme: z.enum(['ai', 'saas', 'web', 'mobile', 'cloud', 'design']).default('web'),
  liveUrl: optionalAssetUrl.optional().default(''),
  githubUrl: optionalAssetUrl.optional().default(''),
  status: z.enum(['completed', 'in-progress', 'showcase']).default('completed'),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isSample: z.boolean().default(false),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const serviceCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(140).optional(),
  tagline: z.string().trim().max(260).optional().default(''),
  description: z.string().trim().min(10).max(3000),
  features: z.array(z.string().trim().min(1)).default([]),
  benefits: z.array(z.string().trim().min(1)).default([]),
  processSteps: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        detail: z.string().trim().min(1),
      }),
    )
    .default([]),
  imageUrl: optionalAssetUrl.optional().default(''),
  iconName: z.string().trim().optional().default('Code2'),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).max(100).optional().default(10),
});

export const serviceUpdateSchema = serviceCreateSchema.partial();

export const settingsUpdateSchema = z.object({
  companyName: z.string().trim().min(2).max(120).optional(),
  officialDomain: z.string().trim().max(200).optional(),
  companyEmail: z.string().trim().email().optional(),
  companyDescription: z.string().trim().max(2000).optional(),
  wordmarkSettings: z
    .object({
      tagline: z.string().trim().max(200).optional(),
      accentMode: z.string().trim().max(60).optional(),
    })
    .optional(),
  contactDetails: z
    .object({
      phone: z.string().trim().max(40).optional(),
      address: z.string().trim().max(200).optional(),
      contactEmail: z.string().trim().email().optional(),
      projectsEmail: z.string().trim().email().optional(),
      supportEmail: z.string().trim().email().optional(),
    })
    .optional(),
  socialLinks: z
    .object({
      linkedin: z.string().trim().max(240).optional(),
      github: z.string().trim().max(240).optional(),
      x: z.string().trim().max(240).optional(),
    })
    .optional(),
  founderProfile: z.record(z.string(), z.any()).optional(),
  homepageContent: z.record(z.string(), z.any()).optional(),
  seoSettings: z
    .object({
      defaultTitle: z.string().trim().max(160).optional(),
      defaultDescription: z.string().trim().max(320).optional(),
      analyticsId: z.string().trim().max(80).optional(),
    })
    .optional(),
});
