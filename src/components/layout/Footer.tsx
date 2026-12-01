import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Github, Globe, Linkedin, Mail, Shield } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import type { ServiceDetail } from '../../data/company';
import { fetchPublicServices } from '../../lib/api';
import { useSiteSettings } from '../../hooks/useSiteData';

export function Footer() {
  const { settings } = useSiteSettings();
  const [services, setServices] = useState<ServiceDetail[]>([]);

  useEffect(() => {
    fetchPublicServices()
      .then(setServices)
      .catch(() => {});
  }, []);

  const primaryEmail = settings?.companyEmail || 'info@matitannova.com';
  const projectsEmail = settings?.contactDetails?.projectsEmail || 'projects@matitannova.com';
  const domain = settings?.officialDomain || 'https://matitannova.com';
  const linkedin =
    settings?.socialLinks?.linkedin || 'https://linkedin.com/in/nilothpol-koner-b2246a293';
  const github = settings?.socialLinks?.github || 'https://github.com/nilothpolkoner';
  const footerDesc =
    settings?.homepageContent?.footerDescription ||
    settings?.companyDescription ||
    'MatitanNova is a technology-driven software company focused on creating modern websites, mobile applications, intelligent software systems, AI-powered solutions, and scalable digital experiences.';

  return (
    <footer className="no-print border-t border-white/10 bg-[#080D19] text-[#94A3B8]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <BrandLogo showTagline size="lg" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#94A3B8]">
              {footerDesc}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#10182B] text-white transition-colors hover:border-[#2677FF]/60 hover:text-[#32D5F5]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#10182B] text-white transition-colors hover:border-[#8257FF]/60 hover:text-[#32D5F5]"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${primaryEmail}`}
                aria-label={`Email ${primaryEmail}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#10182B] text-white transition-colors hover:border-[#32D5F5]/60 hover:text-[#32D5F5]"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={domain}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Official Website"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#10182B] text-white transition-colors hover:border-[#32D5F5]/60 hover:text-[#32D5F5]"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Service Links */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    to={`/services/${service.slug}`}
                    className="text-[#94A3B8] transition-colors hover:text-[#32D5F5]"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
              {services.length === 0 && (
                <li>
                  <Link to="/services" className="hover:text-[#32D5F5]">
                    Explore All Services
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  About
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition-colors hover:text-white">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/projects" className="transition-colors hover:text-white">
                  Projects
                </Link>
              </li>
              <li>
                <Link to="/founder" className="text-[#32D5F5] hover:underline">
                  Founder Portfolio
                </Link>
              </li>
              <li>
                <Link to="/get-a-quote" className="transition-colors hover:text-white">
                  Get a Quote
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <span className="block text-[11px] uppercase tracking-wider text-slate-500">
                  Primary Email
                </span>
                <a
                  href={`mailto:${primaryEmail}`}
                  className="font-medium text-white hover:text-[#32D5F5]"
                >
                  {primaryEmail}
                </a>
              </li>
              <li>
                <span className="block text-[11px] uppercase tracking-wider text-slate-500">
                  Project Desk
                </span>
                <a href={`mailto:${projectsEmail}`} className="hover:text-[#32D5F5]">
                  {projectsEmail}
                </a>
              </li>
              <li>
                <span className="block text-[11px] uppercase tracking-wider text-slate-500">
                  Official Website
                </span>
                <a href={domain} className="text-white hover:text-[#32D5F5]">
                  {domain}
                </a>
              </li>
              <li>
                <span className="block text-[11px] uppercase tracking-wider text-slate-500">
                  Founder &amp; CEO
                </span>
                <span className="text-white">
                  {settings?.founderProfile?.name || 'Nilothpol Koner'}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Admin Row */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs sm:flex-row">
          <p>Copyright 2026 {settings?.companyName || 'MatitanNova'}</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy-policy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 text-slate-500 transition-colors hover:text-[#32D5F5]"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
