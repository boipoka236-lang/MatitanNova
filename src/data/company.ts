export interface ServiceDetail {
  _id?: string;
  slug: string;
  name: string;
  title?: string;
  tagline: string;
  description: string;
  imageUrl?: string;
  iconName: 'Globe' | 'Smartphone' | 'Code2' | 'BrainCircuit' | 'Cloud' | 'Layers';
  accent?: string;
  features: string[];
  benefits: string[];
  processSteps: Array<{ title: string; detail: string }>;
  isActive: boolean;
  order: number;
}

export interface StrengthItem {
  id: string;
  title: string;
  description: string;
  iconName: 'Sparkles' | 'Cpu' | 'Network' | 'Users' | 'ShieldCheck' | 'LifeBuoy';
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
  deliverable: string;
}

export const STRENGTHS: StrengthItem[] = [
  {
    id: 'innovation',
    title: 'Innovation-Driven Thinking',
    description:
      'We evaluate emerging technologies pragmatically, applying AI and modern architectures where they create genuine product leverage.',
    iconName: 'Sparkles',
  },
  {
    id: 'modern-tech',
    title: 'Modern Technology',
    description:
      'Built on proven, type-safe stacks across React, TypeScript, Node.js, MongoDB, and cloud-native infrastructure—without legacy bloat.',
    iconName: 'Cpu',
  },
  {
    id: 'scalable',
    title: 'Scalable Solutions',
    description:
      'Clean modular foundations, indexed queries, and decoupled APIs engineered to evolve cleanly as user demand grows.',
    iconName: 'Network',
  },
  {
    id: 'client-focused',
    title: 'Client-Focused Development',
    description:
      'Every technical decision aligns with your business objectives, transparent project milestones, and direct engineering communication.',
    iconName: 'Users',
  },
  {
    id: 'qa',
    title: 'Quality Assurance',
    description:
      'Strict input validation, security-first API design, accessibility checks, and cross-device verification built into every release.',
    iconName: 'ShieldCheck',
  },
  {
    id: 'support',
    title: 'Reliable Technical Support',
    description:
      'Deployment is just phase one. We stay available for maintenance, security updates, iterative enhancements, and technical guidance.',
    iconName: 'LifeBuoy',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Discovery',
    description:
      'We align on your product vision, business objectives, target users, and technical constraints through focused discovery.',
    deliverable: 'Product Scope & Objectives',
  },
  {
    step: '02',
    title: 'Research & Planning',
    description:
      'We define system architecture, select the optimal technology stack, model data schemas, and establish a clear delivery roadmap.',
    deliverable: 'Technical Blueprint',
  },
  {
    step: '03',
    title: 'UI/UX Design',
    description:
      'We craft wireframes, visual design systems, and interactive prototypes focused on clarity, responsiveness, and usability.',
    deliverable: 'Design System & Prototype',
  },
  {
    step: '04',
    title: 'Development',
    description:
      'Clean, modular frontend, backend, database, and AI engineering delivered in transparent, reviewable milestones.',
    deliverable: 'Full-Stack Codebase',
  },
  {
    step: '05',
    title: 'Testing & Quality Assurance',
    description:
      'End-to-end route verification, API validation, security hardening, accessibility checks, and responsive QA.',
    deliverable: 'Verified Release Build',
  },
  {
    step: '06',
    title: 'Deployment & Support',
    description:
      'Production deployment with domain/SSL readiness, monitoring setup, documentation, and ongoing technical support.',
    deliverable: 'Live Production Platform',
  },
];
