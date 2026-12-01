import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send, ShieldCheck } from 'lucide-react';
import {
  BUDGET_OPTIONS,
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
  enquirySchema,
  type EnquiryApiResponse,
} from '../../../shared/enquirySchema';
import { submitClientEnquiry } from '../../lib/api';

interface EnquiryFormProps {
  source?: 'company-site' | 'get-a-quote' | 'contact-page' | 'founder-portfolio';
  defaultService?: string;
}

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  service: (typeof SERVICE_OPTIONS)[number];
  budget: (typeof BUDGET_OPTIONS)[number];
  timeline: (typeof TIMELINE_OPTIONS)[number];
  description: string;
  website: string;
}

function resolveDefaultService(input?: string): (typeof SERVICE_OPTIONS)[number] {
  const match = SERVICE_OPTIONS.find((s) => s.toLowerCase() === (input || '').toLowerCase());
  return match || SERVICE_OPTIONS[0];
}

export function EnquiryForm({
  source = 'company-site',
  defaultService,
}: EnquiryFormProps) {
  const [values, setValues] = useState<FormState>({
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    service: resolveDefaultService(defaultService),
    budget: BUDGET_OPTIONS[2],
    timeline: TIMELINE_OPTIONS[1],
    description: '',
    website: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<EnquiryApiResponse | null>(null);

  const updateField = (field: keyof FormState, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const parsed = enquirySchema.safeParse({
      ...values,
      source,
    });

    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      setFeedback({
        success: false,
        message: 'Please review and correct the highlighted fields.',
      });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await submitClientEnquiry(parsed.data);
      setFeedback(response);
      setValues({
        fullName: '',
        email: '',
        phone: '',
        companyName: '',
        service: resolveDefaultService(defaultService),
        budget: BUDGET_OPTIONS[2],
        timeline: TIMELINE_OPTIONS[1],
        description: '',
        website: '',
      });
    } catch (err) {
      const apiErr = err as Error & { fieldErrors?: Record<string, string[] | undefined> };
      if (apiErr.fieldErrors) setFieldErrors(apiErr.fieldErrors);
      setFeedback({
        success: false,
        message:
          apiErr.message ||
          'Unable to submit your enquiry right now. Please verify the backend API & MongoDB connection or email info@matitannova.com.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getErr = (key: string) => fieldErrors[key]?.[0];
  const inputCls =
    'mt-1.5 w-full rounded-xl border border-white/15 bg-[#080D19]/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-[#32D5F5] focus:outline-none focus:ring-1 focus:ring-[#32D5F5]';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-white/10 bg-[#10182B]/80 p-6 backdrop-blur-xl sm:p-8"
    >
      {/* Anti-spam honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-${source}`}>Leave blank</label>
        <input
          id={`website-${source}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => updateField('website', e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`fullName-${source}`}
            className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
          >
            Full Name <span className="text-[#32D5F5]">*</span>
          </label>
          <input
            id={`fullName-${source}`}
            type="text"
            required
            placeholder="Your full name"
            value={values.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            className={`${inputCls} ${getErr('fullName') ? 'border-rose-400' : ''}`}
          />
          {getErr('fullName') && (
            <p className="mt-1.5 text-xs text-rose-400">{getErr('fullName')}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`email-${source}`}
            className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
          >
            Business Email <span className="text-[#32D5F5]">*</span>
          </label>
          <input
            id={`email-${source}`}
            type="email"
            required
            placeholder="you@company.com"
            value={values.email}
            onChange={(e) => updateField('email', e.target.value)}
            className={`${inputCls} ${getErr('email') ? 'border-rose-400' : ''}`}
          />
          {getErr('email') && (
            <p className="mt-1.5 text-xs text-rose-400">{getErr('email')}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`phone-${source}`}
            className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
          >
            Phone Number <span className="text-[#32D5F5]">*</span>
          </label>
          <input
            id={`phone-${source}`}
            type="tel"
            required
            placeholder="+91 98765 43210"
            value={values.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            className={`${inputCls} ${getErr('phone') ? 'border-rose-400' : ''}`}
          />
          {getErr('phone') && (
            <p className="mt-1.5 text-xs text-rose-400">{getErr('phone')}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`companyName-${source}`}
            className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
          >
            Company Name <span className="font-normal text-slate-500">(Optional)</span>
          </label>
          <input
            id={`companyName-${source}`}
            type="text"
            placeholder="Your organization"
            value={values.companyName}
            onChange={(e) => updateField('companyName', e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label
            htmlFor={`service-${source}`}
            className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
          >
            Required Service <span className="text-[#32D5F5]">*</span>
          </label>
          <select
            id={`service-${source}`}
            value={values.service}
            onChange={(e) => updateField('service', e.target.value)}
            className={inputCls}
          >
            {SERVICE_OPTIONS.map((option) => (
              <option key={option} value={option} className="bg-[#10182B] text-white">
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`budget-${source}`}
            className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
          >
            Estimated Budget <span className="text-[#32D5F5]">*</span>
          </label>
          <select
            id={`budget-${source}`}
            value={values.budget}
            onChange={(e) => updateField('budget', e.target.value)}
            className={inputCls}
          >
            {BUDGET_OPTIONS.map((option) => (
              <option key={option} value={option} className="bg-[#10182B] text-white">
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor={`timeline-${source}`}
          className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
        >
          Project Timeline <span className="text-[#32D5F5]">*</span>
        </label>
        <select
          id={`timeline-${source}`}
          value={values.timeline}
          onChange={(e) => updateField('timeline', e.target.value)}
          className={inputCls}
        >
          {TIMELINE_OPTIONS.map((option) => (
            <option key={option} value={option} className="bg-[#10182B] text-white">
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5">
        <label
          htmlFor={`description-${source}`}
          className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
        >
          Project Description <span className="text-[#32D5F5]">*</span>
        </label>
        <textarea
          id={`description-${source}`}
          rows={4}
          required
          placeholder="Describe your product goals, key features, integrations, and timeline expectations..."
          value={values.description}
          onChange={(e) => updateField('description', e.target.value)}
          className={`${inputCls} resize-y ${getErr('description') ? 'border-rose-400' : ''}`}
        />
        {getErr('description') && (
          <p className="mt-1.5 text-xs text-rose-400">{getErr('description')}</p>
        )}
      </div>

      <div aria-live="polite" className="mt-5">
        {feedback && (
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
              feedback.success
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            {feedback.success ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            )}
            <div>
              <p className="font-medium">{feedback.message}</p>
              {feedback.referenceId && (
                <p className="mt-1 font-mono text-xs text-emerald-300">
                  Reference ID: {feedback.referenceId}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <span className="inline-flex items-center gap-2 text-xs text-[#94A3B8]">
          <ShieldCheck className="h-4 w-4 text-[#32D5F5]" />
          Server-validated &amp; stored in MongoDB
        </span>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] via-[#32D5F5] to-[#8257FF] px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:brightness-110 disabled:opacity-60 sm:w-auto"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              Send Enquiry
              <Send className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
