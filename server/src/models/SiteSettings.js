import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'primary',
      unique: true,
    },
    companyName: {
      type: String,
      default: 'MatitanNova',
    },
    officialDomain: {
      type: String,
      default: 'https://matitannova.com',
    },
    companyEmail: {
      type: String,
      default: 'info@matitannova.com',
    },
    companyDescription: {
      type: String,
      default:
        'MatitanNova is a technology-driven software company focused on creating modern websites, mobile applications, intelligent software systems, AI-powered solutions, and scalable digital experiences.',
    },
    wordmarkSettings: {
      tagline: { type: String, default: 'Innovating Today. Engineering Tomorrow.' },
      accentMode: { type: String, default: 'cyan-violet' },
    },
    contactDetails: {
      phone: { type: String, default: '+91 (000) 000-0000' },
      address: { type: String, default: 'India · Serving Clients Worldwide' },
      contactEmail: { type: String, default: 'contact@matitannova.com' },
      projectsEmail: { type: String, default: 'projects@matitannova.com' },
      supportEmail: { type: String, default: 'support@matitannova.com' },
    },
    socialLinks: {
      linkedin: {
        type: String,
        default: 'https://linkedin.com/in/nilothpol-koner-b2246a293',
      },
      github: { type: String, default: 'https://github.com/nilothpolkoner' },
      x: { type: String, default: 'https://x.com/matitannova' },
    },
    founderProfile: {
      name: { type: String, default: 'Nilothpol Koner' },
      designation: { type: String, default: 'Founder & Chief Executive Officer' },
      heroSubtitle: {
        type: String,
        default: 'Software Engineer | Founder & CEO | Technology Enthusiast',
      },
      heroIntro: {
        type: String,
        default:
          "I'm a software engineer and the founder of MatitanNova. I enjoy transforming ideas into real-world software products, exploring modern technologies, and developing solutions that combine creativity with engineering.",
      },
      biography: {
        type: String,
        default:
          'Nilothpol Koner is the founder of MatitanNova, driven by a passion for software engineering, technology innovation, and building digital solutions. His vision is to develop technology that solves meaningful real-world problems.',
      },
      profilePicture: { type: String, default: '' },
      education: {
        type: [
          {
            degree: String,
            institution: String,
            period: String,
            focus: String,
          },
        ],
        default: [],
      },
      technicalSkills: {
        type: [
          {
            category: String,
            skills: [{ name: String, level: Number }],
          },
        ],
        default: [
          {
            category: 'Frontend',
            skills: [
              { name: 'React & React Router', level: 94 },
              { name: 'Next.js', level: 90 },
              { name: 'Tailwind CSS', level: 95 },
              { name: 'Framer Motion', level: 88 },
            ],
          },
          {
            category: 'Backend',
            skills: [
              { name: 'Node.js & Express.js', level: 92 },
              { name: 'JWT Auth & RBAC Security', level: 90 },
              { name: 'REST APIs & Zod Validation', level: 92 },
            ],
          },
          {
            category: 'Programming Languages',
            skills: [
              { name: 'TypeScript', level: 94 },
              { name: 'JavaScript (ES2023+)', level: 95 },
              { name: 'Python', level: 86 },
              { name: 'SQL', level: 84 },
            ],
          },
          {
            category: 'Databases',
            skills: [
              { name: 'MongoDB Atlas & Mongoose', level: 90 },
              { name: 'PostgreSQL', level: 86 },
              { name: 'Redis', level: 79 },
            ],
          },
          {
            category: 'AI & Machine Learning',
            skills: [
              { name: 'AI Application Engineering', level: 87 },
              { name: 'Retrieval & Automation Pipelines', level: 83 },
              { name: 'Machine Learning Foundations', level: 78 },
            ],
          },
          {
            category: 'Cloud & Deployment',
            skills: [
              { name: 'Vercel & Edge Delivery', level: 92 },
              { name: 'Render / Node.js Hosting', level: 89 },
              { name: 'Docker & Linux', level: 83 },
            ],
          },
          {
            category: 'UI/UX Design',
            skills: [
              { name: 'Figma & Wireframing', level: 88 },
              { name: 'Design Systems & Tokens', level: 90 },
              { name: 'Accessible UI (WCAG)', level: 89 },
            ],
          },
        ],
      },
      experience: {
        type: [
          {
            title: String,
            organization: String,
            period: String,
            location: String,
            summary: String,
            isPlaceholder: Boolean,
          },
        ],
        default: [
          {
            title: 'Founder & Chief Executive Officer',
            organization: 'MatitanNova',
            period: '2026 – Present',
            location: 'India · Global',
            summary:
              'Founded MatitanNova to engineer modern websites, mobile apps, custom software, AI-powered workflows, and cloud systems for ambitious businesses.',
            isPlaceholder: false,
          },
        ],
      },
      socialLinks: {
        linkedin: {
          type: String,
          default: 'https://linkedin.com/in/nilothpol-koner-b2246a293',
        },
        github: { type: String, default: 'https://github.com/nilothpolkoner' },
        email: { type: String, default: 'info@matitannova.com' },
      },
      resumeSummary: {
        type: String,
        default:
          'Full-stack software engineer and founder specializing in React, TypeScript, Node.js, MongoDB Atlas, applied AI workflows, and security-first architectures.',
      },
      featuredProjects: {
        type: [
          {
            title: String,
            category: String,
            description: String,
            technologies: [String],
            screenshot: String,
            githubUrl: String,
            liveUrl: String,
          },
        ],
        default: [],
      },
    },
    homepageContent: {
      heroHeadline: {
        type: String,
        default: 'Engineering the Future of Digital Innovation.',
      },
      heroDescription: {
        type: String,
        default:
          'We build powerful digital experiences, intelligent software, and scalable technology solutions that help businesses move forward.',
      },
      heroPillars: {
        type: String,
        default: 'Software Development | AI Innovation | Digital Transformation',
      },
      introHeading: {
        type: String,
        default: 'Technology Built Around Your Vision.',
      },
      introDescription: {
        type: String,
        default:
          'MatitanNova is a technology-driven software company focused on creating modern websites, mobile applications, intelligent software systems, AI-powered solutions, and scalable digital experiences.',
      },
      aboutPageMission: {
        type: String,
        default:
          'Our mission is to transform ideas into practical, powerful, and innovative digital products.',
      },
      servicesSectionTitle: {
        type: String,
        default: 'Full-Cycle Software & Digital Engineering',
      },
      ctaHeadline: {
        type: String,
        default: 'Your Vision. Our Technology. Infinite Possibilities.',
      },
      ctaDescription: {
        type: String,
        default:
          "Let's collaborate to transform your next big idea into a powerful digital product.",
      },
      ctaButtonText: {
        type: String,
        default: 'Start a Conversation',
      },
      footerDescription: {
        type: String,
        default:
          'MatitanNova is a technology-driven software company focused on creating modern websites, mobile applications, intelligent software systems, AI-powered solutions, and scalable digital experiences.',
      },
      isPublished: {
        type: Boolean,
        default: true,
      },
      draft: {
        type: mongoose.Schema.Types.Mixed,
        default: null,
      },
    },
    seoSettings: {
      defaultTitle: {
        type: String,
        default: 'MatitanNova — Engineering the Future of Digital Innovation',
      },
      defaultDescription: {
        type: String,
        default:
          'MatitanNova is a technology-driven software company focused on creating modern websites, mobile applications, intelligent software systems, AI-powered solutions, and scalable digital experiences.',
      },
      analyticsId: {
        type: String,
        default: '',
      },
    },
  },
  { timestamps: true },
);

export const SiteSettings =
  mongoose.models.SiteSettings || mongoose.model('SiteSettings', siteSettingsSchema);
