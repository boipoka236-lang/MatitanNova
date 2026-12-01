import { useSearchParams } from 'react-router-dom';
import { Github, Globe, Linkedin, Mail, MapPin } from 'lucide-react';
import { useSiteSettings } from '../hooks/useSiteData';
import { SeoHead } from '../components/common/SeoHead';
import { SectionHeading } from '../components/common/SectionHeading';
import { EnquiryForm } from '../components/sections/EnquiryForm';

function ContactSidebar() {
  const { settings } = useSiteSettings();
  const primaryEmail = settings?.companyEmail || 'info@matitannova.com';
  const contactEmail = settings?.contactDetails?.contactEmail || 'contact@matitannova.com';
  const projectsEmail = settings?.contactDetails?.projectsEmail || 'projects@matitannova.com';
  const supportEmail = settings?.contactDetails?.supportEmail || 'support@matitannova.com';
  const address = settings?.contactDetails?.address || 'India · Serving Clients Worldwide';
  const domain = settings?.officialDomain || 'https://matitannova.com';
  const linkedin =
    settings?.socialLinks?.linkedin || 'https://linkedin.com/in/nilothpol-koner-b2246a293';
  const github = settings?.socialLinks?.github || 'https://github.com/nilothpolkoner';

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-white/10 bg-[#10182B]/80 p-7">
        <h2 className="font-display text-xl font-bold text-white">MatitanNova Email Channels</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
          Reach our team directly or submit the enquiry form to log your project brief in MongoDB.
        </p>

        <dl className="mt-6 space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#32D5F5]" />
            <div>
              <dt className="text-xs uppercase tracking-wider text-slate-500">Primary Public</dt>
              <dd>
                <a
                  href={`mailto:${primaryEmail}`}
                  className="font-semibold text-white hover:text-[#32D5F5]"
                >
                  {primaryEmail}
                </a>
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#2677FF]" />
            <div>
              <dt className="text-xs uppercase tracking-wider text-slate-500">
                General &amp; Partnerships
              </dt>
              <dd className="text-slate-300">{contactEmail}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#8257FF]" />
            <div>
              <dt className="text-xs uppercase tracking-wider text-slate-500">Project Desk</dt>
              <dd className="text-slate-300">{projectsEmail}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#32D5F5]" />
            <div>
              <dt className="text-xs uppercase tracking-wider text-slate-500">
                Technical Support
              </dt>
              <dd className="text-slate-300">{supportEmail}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3 border-t border-white/10 pt-4">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#32D5F5]" />
            <div>
              <dt className="text-xs uppercase tracking-wider text-slate-500">Location</dt>
              <dd className="text-slate-300">{address}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#32D5F5]" />
            <div>
              <dt className="text-xs uppercase tracking-wider text-slate-500">Official Domain</dt>
              <dd className="text-white">{domain}</dd>
            </div>
          </div>
        </dl>

        <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
          <a
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#080D19] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#2677FF]/50"
          >
            <Linkedin className="h-3.5 w-3.5 text-[#32D5F5]" />
            LinkedIn
          </a>
          <a
            href={github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#080D19] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#8257FF]/50"
          >
            <Github className="h-3.5 w-3.5 text-[#8257FF]" />
            GitHub
          </a>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <>
      <SeoHead
        title="Contact — MatitanNova"
        description="Contact MatitanNova for software engineering, AI solutions, web and mobile development, or technical consulting."
        canonicalPath="/contact"
      />
      <section className="relative bg-[#080D19] py-20 sm:py-28">
        <div className="bg-grid-futuristic pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Contact Us"
            title="Start a Conversation with MatitanNova"
            description="Have a question, technical challenge, or product idea? Send us a message and our engineering leadership will respond promptly."
          />

          <div className="mt-14 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <ContactSidebar />
            </div>
            <div className="lg:col-span-8">
              <EnquiryForm source="contact-page" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function GetQuotePage() {
  const [searchParams] = useSearchParams();
  const serviceParam = searchParams.get('service') || undefined;

  return (
    <>
      <SeoHead
        title="Get a Quote — MatitanNova"
        description="Request a tailored project quote and technical scope from MatitanNova."
        canonicalPath="/get-a-quote"
      />
      <section className="relative bg-[#080D19] py-20 sm:py-28">
        <div className="bg-grid-futuristic pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Project Scoping"
            title="Tell Us About Your Next Digital Product"
            description="Share your required service, estimated budget, target timeline, and objectives. Every valid submission is logged in our system and routed to our team."
          />

          <div className="mt-14 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <ContactSidebar />
            </div>
            <div className="lg:col-span-8">
              <EnquiryForm source="get-a-quote" defaultService={serviceParam} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
