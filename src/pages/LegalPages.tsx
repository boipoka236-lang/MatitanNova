import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';

export function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy — MatitanNova"
        description="Privacy Policy for MatitanNova (matitannova.com) detailing client enquiry handling and data protection."
        canonicalPath="/privacy-policy"
      />
      <section className="bg-[#080D19] py-20 text-[#94A3B8]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#32D5F5] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <h1 className="mt-6 font-display text-3xl font-bold text-white sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-slate-500">Effective 2026 · MatitanNova</p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed sm:text-base">
            <p>
              MatitanNova respects your privacy and handles all contact and project enquiry data
              submitted via <span className="text-white">https://matitannova.com</span> with
              strict confidentiality.
            </p>
            <div>
              <h2 className="font-display text-lg font-bold text-white">1. Data We Collect</h2>
              <p className="mt-2">
                When you submit an enquiry, we collect your name, business email, phone number,
                optional company name, required service, estimated budget, timeline, and project
                description.
              </p>
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">2. Purpose of Use</h2>
              <p className="mt-2">
                Submitted details are used solely to review your requirements, send acknowledgement
                emails, and communicate regarding potential software or IT services. We never sell
                or share your contact data with third-party marketers.
              </p>
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                3. Security &amp; Contact
              </h2>
              <p className="mt-2">
                All submissions are validated server-side, protected by rate limiting, and stored
                securely in MongoDB Atlas. Request data updates or removal at{' '}
                <a href="mailto:info@matitannova.com" className="text-[#32D5F5] underline">
                  info@matitannova.com
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms & Conditions — MatitanNova"
        description="Terms and Conditions governing use of https://matitannova.com."
        canonicalPath="/terms-and-conditions"
      />
      <section className="bg-[#080D19] py-20 text-[#94A3B8]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#32D5F5] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <h1 className="mt-6 font-display text-3xl font-bold text-white sm:text-4xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-xs text-slate-500">Effective 2026 · MatitanNova</p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed sm:text-base">
            <div>
              <h2 className="font-display text-lg font-bold text-white">1. Website Usage</h2>
              <p className="mt-2">
                Accessing https://matitannova.com is permitted for lawful informational and
                business enquiry purposes. Automated abuse or scraping is prohibited.
              </p>
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                2. Intellectual Property
              </h2>
              <p className="mt-2">
                MatitanNova branding, architectural materials, and original website content remain
                the property of MatitanNova.
              </p>
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                3. Project Agreements
              </h2>
              <p className="mt-2">
                Submitting a project quote or contact enquiry initiates exploratory discussion and
                only forms a contractual engagement upon signing a formal Statement of Work.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function NotFoundPage() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center bg-[#080D19] px-4 text-center text-white">
      <div>
        <p className="font-mono text-sm text-[#32D5F5]">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Page Not Found</h1>
        <p className="mt-3 text-sm text-[#94A3B8]">
          The requested route does not exist on matitannova.com.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl bg-[#2677FF] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Go Home
          </Link>
          <Link
            to="/founder"
            className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5"
          >
            Founder Portfolio
          </Link>
        </div>
      </div>
    </section>
  );
}
