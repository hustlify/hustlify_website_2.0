// Search metadata for every page. The build writes it into each page's HTML and
// Seo.jsx keeps it current while visitors move between pages.
import { ARTICLES, articlePath } from '../pages/blog/articles';

export const SITE = 'https://www.hustlify.in';

export const PAGES = [
  {
    path: '/',
    title: 'Hustlify Sales School | Sales Training Institute in Calicut, Kerala',
    description:
      'Hustlify Sales School is a sales training institute in Calicut, Kerala: 4-month practical program, high-ticket closing, live practice & placement support.',
  },
  {
    path: '/about/',
    title: 'About Hustlify | Best Sales Training Institute in Calicut, Kerala',
    description:
      'Hustlify is the top-rated Sales Training Institute in Calicut, Kerala. 4-month practical program with guaranteed job placement for students who pass our screening and 3-day workshop.',
  },
  {
    path: '/courses/',
    title: 'Sales Training Courses | Hustlify',
    description:
      'Join Hustlify’s intensive sales training courses designed to turn you into a professional closer. Learn real-world sales, marketing, and negotiation skills with live mentorship.',
  },
  {
    path: '/resources/',
    title: 'Free Sales Training Resources | Hustlify',
    description:
      'Free sales playbooks from Hustlify: the 3-step objection diffuser, the pre-pitch checklist and the 5-stage closing framework.',
  },
  {
    path: '/blog/',
    title: 'Sales Career Blog | Hustlify',
    description: 'Sales frameworks, career advice and real-world tactics from Hustlify Sales School in Calicut, Kerala.',
  },
  {
    path: '/sales-training-companies-india/',
    title: 'Sales Training Companies in India | Hustlify Sales School',
    description:
      'Discover the best sales training companies in India and learn how to choose the right program to close more deals.',
  },
  ...ARTICLES.map((article) => ({
    path: articlePath(article),
    title: article.seoTitle,
    description: article.description,
    article,
  })),
  // Not for search results: a download form, and old blog posts that have no text.
  {
    path: '/form/',
    title: 'Download Free Sales Resources | Hustlify',
    description: 'Get free sales resources from Hustlify.',
    noindex: true,
  },
  ...[1, 2, 3, 4, 5, 6].map((id) => ({
    path: `/blog/${id}/`,
    title: 'Blog | Hustlify',
    description: 'From the Hustlify blog.',
    noindex: true,
  })),
];

export const NOT_FOUND = {
  path: '/404/',
  title: 'Page not found | Hustlify',
  description: 'This page does not exist.',
  noindex: true,
};

export const findPage = (pathname) => {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return PAGES.find((page) => page.path === path) ?? NOT_FOUND;
};
