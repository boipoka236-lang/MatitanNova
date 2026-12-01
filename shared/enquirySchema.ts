import { z } from 'zod';

export const SERVICE_OPTIONS = [
  'Web Development',
  'Mobile App Development',
  'Software Development',
  'AI & Machine Learning',
  'Cloud & IT Solutions',
  'UI/UX Design',
  'Technical Consultation / General Enquiry',
] as const;

export const BUDGET_OPTIONS = [
  'Under $2,500',
  '$2,500 - $5,000',
  '$5,000 - $15,000',
  '$15,000 - $35,000',
  '$35,000+',
  'To Be Discussed',
] as const;

export const TIMELINE_OPTIONS = [
  'Immediate (Within 2 weeks)',
  '1 - 2 Months',
  '2 - 4 Months',
  '4+ Months',
  'Flexible / Exploratory',
] as const;

export const enquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(120, 'Name must be under 120 characters.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid business email address.')
    .max(160, 'Email must be under 160 characters.'),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number.')
    .max(30, 'Phone number must be under 30 characters.')
    .regex(/^[+\d\s().-]+$/, 'Phone number contains invalid characters.'),
  companyName: z
    .string()
    .trim()
    .max(140, 'Company name must be under 140 characters.')
    .optional()
    .default(''),
  service: z.enum(SERVICE_OPTIONS, {
    errorMap: () => ({ message: 'Please select a required service.' }),
  }),
  budget: z.enum(BUDGET_OPTIONS, {
    errorMap: () => ({ message: 'Please select an estimated budget.' }),
  }),
  timeline: z.enum(TIMELINE_OPTIONS, {
    errorMap: () => ({ message: 'Please select an expected project timeline.' }),
  }),
  description: z
    .string()
    .trim()
    .min(20, 'Please describe your project in at least 20 characters.')
    .max(4000, 'Description must be under 4,000 characters.'),
  source: z
    .enum(['company-site', 'get-a-quote', 'contact-page', 'founder-portfolio'])
    .optional()
    .default('company-site'),
  website: z.string().max(0, 'Spam detected.').optional().default(''),
});

export type EnquiryPayload = z.infer<typeof enquirySchema>;

export interface EnquiryApiResponse {
  success: boolean;
  referenceId?: string;
  emailNotificationSent?: boolean;
  clientAckSent?: boolean;
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
}
