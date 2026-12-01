import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Check,
  CheckCircle2,
  Cloud,
  Code2,
  Globe,
  Layers,
  RefreshCw,
  Smartphone,
} from 'lucide-react';
import type { ServiceDetail } from '../data/company';
import { fetchPublicServices, fetchServiceBySlug, resolveAssetUrl } from '../lib/api';
import { SeoHead } from '../components/common/SeoHead';
import { SectionHeading } from '../components/common/SectionHeading';

const ICONS: Record<string, typeof Globe> = {
  Globe,
  Smartphone,
  Code2,
  BrainCircuit,
  Cloud,
  Layers,
};

export function ServicesPage() {
  const [services, setServices] = useState<ServiceDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    fetchPublicServices()
      .then(setServices)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load services.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return (
    <>
      <SeoHead
        title="Services — MatitanNova | Web, Mobile, Software, AI, Cloud & UI/UX"
        description="Explore MatitanNova's engineering services across Web Development, Mobile Apps, Custom Software, AI & Machine Learning, Cloud & IT Solutions, and UI/UX Design."
        canonicalPath="/services"
      />

      <section className="relative bg-[#080D19] py-20 sm:py-28">
        <div className="bg-grid-futuristic pointer-events-none absolute inset-0 opacity-55" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Services"
            title="Specialized Engineering Practices"
            description="Active services powered live from MatitanNova's backend platform. Select any practice to inspect capabilities and scoping."
          />

          {error && (
            <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
              <p>{error}</p>
              <button
                type="button"
                onClick={load}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2677FF] px-4 py-2 text-xs font-semibold text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-3xl border border-white/10 bg-[#10182B]/60 p-7"
                />
              ))}
            </div>
          ) : !error && services.length === 0 ? (
            <div className="mt-12 rounded-3xl border border-white/10 bg-[#10182B]/70 p-12 text-center text-sm text-[#94A3B8]">
              No active services are published yet.
            </div>
          ) : (
            <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => {
                const Icon = ICONS[service.iconName] || Code2;
                const serviceName = service.name || service.title || 'Service';
                return (
                  <article
                    key={service.slug}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#10182B]/80 p-7 transition-all hover:-translate-y-1 hover:border-[#32D5F5]/45 hover:shadow-glow"
                  >
                    {service.imageUrl ? (
                      <img
                        src={resolveAssetUrl(service.imageUrl)}
                        alt={serviceName}
                        loading="lazy"
                        className="mb-5 h-36 w-full rounded-2xl object-cover border border-white/10"
                      />
                    ) : (
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2677FF] to-[#32D5F5] text-white">
                        <Icon className="h-6 w-6" />
                      </div>
                    )}
                    <h2 className="mt-5 font-display text-xl font-bold text-white">
                      {serviceName}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                      {service.description}
                    </p>
                    <ul className="mt-6 flex-1 space-y-2 border-t border-white/10 pt-5 text-sm text-slate-200">
                      {service.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2">
                          <Check className="h-4 w-4 shrink-0 text-[#32D5F5]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                      <Link
                        to={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#32D5F5] hover:text-white"
                      >
                        View Service Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        to={`/get-a-quote?service=${encodeURIComponent(serviceName)}`}
                        className="text-xs font-medium text-[#94A3B8] hover:text-white"
                      >
                        Get Quote
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function ServiceDetailPage() {
  const { slug = '' } = useParams();
  const [service, setService] = useState<ServiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchServiceBySlug(slug)
      .then(setService)
      .catch((err) => setError(err instanceof Error ? err.message : 'Service not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-[#080D19] text-sm text-[#94A3B8]">
        Loading service details from backend...
      </section>
    );
  }

  if (error || !service) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-[#080D19] px-4 text-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Service Unavailable</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">{error || 'Service could not be found.'}</p>
          <Link
            to="/services"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2677FF] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to All Services
          </Link>
        </div>
      </section>
    );
  }

  const Icon = ICONS[service.iconName] || Code2;
  const serviceName = service.name || service.title || 'Service';

  return (
    <>
      <SeoHead
        title={`${serviceName} — MatitanNova`}
        description={service.description}
        canonicalPath={`/services/${service.slug}`}
      />

      <section className="relative bg-[#080D19] py-16 sm:py-24">
        <div className="bg-grid-futuristic pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#32D5F5] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Services
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2677FF] to-[#8257FF] text-white shadow-glow">
                <Icon className="h-7 w-7" />
              </div>

              <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {serviceName}
              </h1>
              <p className="mt-3 text-lg font-medium text-[#32D5F5]">{service.tagline}</p>
              <p className="mt-5 text-base leading-relaxed text-[#94A3B8]">
                {service.description}
              </p>

              <div className="mt-8">
                <Link
                  to={`/get-a-quote?service=${encodeURIComponent(serviceName)}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] via-[#32D5F5] to-[#8257FF] px-6 py-3.5 text-sm font-semibold text-white shadow-glow hover:brightness-110"
                >
                  Request a {serviceName} Quote
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/10 bg-[#10182B]/85 p-7">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#32D5F5]">
                  Core Capabilities
                </h2>
                <ul className="mt-4 space-y-3 text-sm text-white">
                  {service.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-3">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#32D5F5]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {service.benefits && service.benefits.length > 0 && (
                  <>
                    <h2 className="mt-8 border-t border-white/10 pt-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#32D5F5]">
                      Engineering Benefits
                    </h2>
                    <ul className="mt-4 space-y-3 text-sm text-[#94A3B8]">
                      {service.benefits.map((b) => (
                        <li key={b} className="flex items-start gap-3">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8257FF]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>

          {service.processSteps && service.processSteps.length > 0 && (
            <div className="mt-16 border-t border-white/10 pt-14">
              <h2 className="font-display text-2xl font-bold text-white">
                {serviceName} Delivery Process
              </h2>
              <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {service.processSteps.map((step, i) => (
                  <div
                    key={step.title}
                    className="rounded-2xl border border-white/10 bg-[#10182B]/70 p-6"
                  >
                    <span className="font-mono text-xs font-bold text-[#32D5F5]">0{i + 1}</span>
                    <h3 className="mt-2 font-display text-base font-bold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{step.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
