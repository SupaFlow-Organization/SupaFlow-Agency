import content from './content.json';

export interface SeoRouteMeta {
  path: string;
  title: string;
  description: string;
  canonicalPath: string;
  noindex?: boolean;
}

const saasPage = content.servicePages['saas-web-design'];
const webAppsPage = content.servicePages['custom-web-apps'];

export const CASE_STUDY_SLUGS = content.work.featured.map((project) => ({
  id: project.id,
  slug: project.slug,
  title: project.title,
  description: project.description,
}));

export const SEO_ROUTES: SeoRouteMeta[] = [
  {
    path: '/',
    title: 'SupaFlow | Web Design & Development Agency',
    description:
      'We launch conversion-first websites and scalable web applications in five focused days. Fixed scope, zero delays, 100% code ownership.',
    canonicalPath: '/',
  },
  {
    path: '/services/saas-web-design',
    title: saasPage.metaTitle,
    description: saasPage.metaDescription,
    canonicalPath: '/services/saas-web-design',
  },
  {
    path: '/services/custom-web-apps',
    title: webAppsPage.metaTitle,
    description: webAppsPage.metaDescription,
    canonicalPath: '/services/custom-web-apps',
  },
  {
    path: '/case-studies',
    title: 'Case Studies | SupaFlow',
    description:
      'Explore SupaFlow’s portfolio of conversion-first websites, brand identity systems, and scalable web applications launched in days.',
    canonicalPath: '/case-studies',
  },
  ...CASE_STUDY_SLUGS.map((project) => ({
    path: `/case-studies/${project.slug}`,
    title: `${project.title} Case Study | SupaFlow`,
    description: project.description,
    canonicalPath: `/case-studies/${project.slug}`,
  })),
  {
    path: '/book-a-call',
    title: 'Book a Free Strategy Call | SupaFlow',
    description:
      'Schedule a focused 30-minute launch call with SupaFlow to map your scope, fixed pricing, and 5-day website delivery.',
    canonicalPath: '/book-a-call',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | SupaFlow',
    description:
      'How SupaFlow collects, uses, stores, and protects your personal information across our website and client engagements.',
    canonicalPath: '/privacy',
  },
  {
    path: '/terms',
    title: 'Terms of Service | SupaFlow',
    description:
      'Terms governing SupaFlow design and development services, project milestones, intellectual property ownership, and warranties.',
    canonicalPath: '/terms',
  },
];
