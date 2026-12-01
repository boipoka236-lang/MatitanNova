import { Service } from '../models/Service.js';
import { SiteSettings } from '../models/SiteSettings.js';

export const DEFAULT_SERVICES = [
  {
    slug: 'web-development',
    name: 'Web Development',
    tagline: 'High-speed, conversion-ready websites and full-stack web applications.',
    description:
      'MatitanNova engineers modern web platforms built for speed, SEO clarity, accessibility, and long-term maintainability—from authoritative corporate websites to custom full-stack applications.',
    features: [
      'Business Websites',
      'E-commerce Platforms',
      'Custom Web Applications',
      'Full-stack Development',
    ],
    benefits: [
      'Fast page loads and clean Core Web Vitals architecture',
      'SEO-structured semantic HTML, Open Graph, and canonical URLs',
      'Type-safe React + TypeScript frontends backed by scalable Node.js APIs',
      'Accessible responsive layouts across desktop, tablet, and mobile',
    ],
    processSteps: [
      { title: 'Architecture & Wireframes', detail: 'Define routes, user flows, and data contracts.' },
      { title: 'UI System & Motion', detail: 'Craft responsive layouts with purposeful transitions.' },
      { title: 'Full-Stack Engineering', detail: 'Integrate APIs, database persistence, and security.' },
      { title: 'Launch & Optimization', detail: 'Verify performance budgets, SEO, and deployment.' },
    ],
    iconName: 'Globe',
    isActive: true,
    order: 1,
  },
  {
    slug: 'mobile-app-development',
    name: 'Mobile App Development',
    tagline: 'Fluid Android, iOS, and cross-platform applications engineered for reliability.',
    description:
      'We build responsive mobile applications with resilient state management, clean API synchronization, and intuitive touch-first ergonomics across Android and iOS ecosystems.',
    features: [
      'Android Development',
      'iOS Development',
      'Cross-platform Applications',
      'Mobile Application Architecture',
    ],
    benefits: [
      'Consistent product experience across Android and iOS devices',
      'Secure token handling and predictable offline/online synchronization',
      'Thoughtful mobile ergonomics and smooth 60fps transitions',
      'Modular client architecture ready for rapid feature iteration',
    ],
    processSteps: [
      { title: 'Device & Flow Mapping', detail: 'Plan navigation hierarchies and offline edge cases.' },
      { title: 'Mobile UI Prototyping', detail: 'Design platform-respecting components and gestures.' },
      { title: 'App & API Integration', detail: 'Build client modules, notifications, and sync.' },
      { title: 'Release QA', detail: 'Test across device viewports and deployment pipelines.' },
    ],
    iconName: 'Smartphone',
    isActive: true,
    order: 2,
  },
  {
    slug: 'software-development',
    name: 'Software Development',
    tagline: 'Custom software, multi-tenant SaaS platforms, and enterprise management systems.',
    description:
      'From scalable SaaS platforms to bespoke business management software, we architect dependable core systems built around your exact operational workflows.',
    features: [
      'Custom Software',
      'SaaS Platforms',
      'Enterprise Applications',
      'Management Systems',
    ],
    benefits: [
      'Role-based access control and clean domain data models',
      'Modular codebase structured for long-term engineering velocity',
      'Input validation, rate limiting, and predictable error handling',
      'Clean API integration with third-party services and payment gateways',
    ],
    processSteps: [
      { title: 'Domain Modeling', detail: 'Map operational entities, permissions, and workflows.' },
      { title: 'System Blueprint', detail: 'Design scalable services and database indexing.' },
      { title: 'Iterative Sprints', detail: 'Deliver verified milestones with transparent reviews.' },
      { title: 'Hardening & Handover', detail: 'Complete security checks, documentation, and support.' },
    ],
    iconName: 'Code2',
    isActive: true,
    order: 3,
  },
  {
    slug: 'ai-machine-learning',
    name: 'AI & Machine Learning',
    tagline: 'AI-powered applications, machine learning models, and intelligent automation.',
    description:
      'MatitanNova integrates practical artificial intelligence into software products—delivering document intelligence, semantic retrieval, ML pipelines, and automated decision workflows.',
    features: [
      'AI-powered Applications',
      'Machine Learning Models',
      'Intelligent Automation',
      'Data-driven Solutions',
    ],
    benefits: [
      'Schema-validated AI outputs with deterministic guardrails',
      'Reduced manual overhead via intelligent routing and extraction',
      'Clean API abstraction over inference providers and data pipelines',
      'Privacy-conscious data handling and observability',
    ],
    processSteps: [
      { title: 'Feasibility & Data Audit', detail: 'Assess data quality and automation value.' },
      { title: 'Pipeline Prototyping', detail: 'Benchmark retrieval, prompts, or ML model accuracy.' },
      { title: 'Product Integration', detail: 'Connect intelligence into responsive user interfaces.' },
      { title: 'Evaluation & Guardrails', detail: 'Monitor reliability, latency, and edge cases.' },
    ],
    iconName: 'BrainCircuit',
    isActive: true,
    order: 4,
  },
  {
    slug: 'cloud-it-solutions',
    name: 'Cloud & IT Solutions',
    tagline: 'Resilient cloud deployment, server infrastructure, and database architecture.',
    description:
      'We architect dependable cloud deployments, hardened server infrastructure, optimized MongoDB and SQL databases, and strategic technical consulting for growing teams.',
    features: [
      'Cloud Deployment',
      'Server Infrastructure',
      'Database Architecture',
      'Technical Consulting',
    ],
    benefits: [
      'Automated CI/CD deployment workflows across Vercel, Render, and cloud VMs',
      'Hardened TLS, CORS, Helmet headers, and secret hygiene',
      'Indexed database schemas built for predictable query performance',
      'Clear backup, observability, and scaling recommendations',
    ],
    processSteps: [
      { title: 'Infrastructure Review', detail: 'Audit workloads, security posture, and bottlenecks.' },
      { title: 'Topology Design', detail: 'Define cloud hosting, database clusters, and caching.' },
      { title: 'Automation & Hardening', detail: 'Configure CI/CD, security headers, and logging.' },
      { title: 'Ongoing Reliability', detail: 'Support scaling events and routine maintenance.' },
    ],
    iconName: 'Cloud',
    isActive: true,
    order: 5,
  },
  {
    slug: 'ui-ux-design',
    name: 'UI/UX Design',
    tagline: 'Precision website UI, mobile app interfaces, wireframing, and interactive prototypes.',
    description:
      'We craft interfaces with clean visual hierarchy, accessible contrast, and purposeful micro-interactions—turning complex software into intuitive digital experiences.',
    features: [
      'Website UI Design',
      'Mobile App UI Design',
      'Wireframing',
      'Interactive Prototyping',
    ],
    benefits: [
      'Cohesive design tokens and reusable component architecture',
      'User flows engineered to reduce friction and cognitive load',
      'Accessible typography, keyboard focus states, and responsive grids',
      'Seamless design-to-code handoff for engineering teams',
    ],
    processSteps: [
      { title: 'User & Goal Discovery', detail: 'Understand user personas, tasks, and brand tone.' },
      { title: 'Wireframing', detail: 'Establish information hierarchy and screen layouts.' },
      { title: 'Visual Design System', detail: 'Apply color tokens, typography, and components.' },
      { title: 'Interactive Prototyping', detail: 'Validate user flows prior to implementation.' },
    ],
    iconName: 'Layers',
    isActive: true,
    order: 6,
  },
];

export async function ensureDefaultData() {
  const serviceCount = await Service.countDocuments({});
  if (serviceCount === 0) {
    await Service.insertMany(DEFAULT_SERVICES);
  }

  const settings = await SiteSettings.findOne({ key: 'primary' });
  if (!settings) {
    await SiteSettings.create({ key: 'primary' });
  }
}
