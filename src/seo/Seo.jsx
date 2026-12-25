import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE, findPage } from './pages';

const setAttr = (selector, attr, value) => document.head.querySelector(selector)?.setAttribute(attr, value);

// The first page load already has the right tags in its HTML; this updates them on in-app navigation.
export default function Seo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = findPage(pathname);
    document.title = page.title;
    setAttr('meta[name="description"]', 'content', page.description);
    setAttr('meta[name="robots"]', 'content', page.noindex ? 'noindex, follow' : 'index, follow');
    setAttr('link[rel="canonical"]', 'href', SITE + page.path);
    setAttr('meta[property="og:url"]', 'content', SITE + page.path);
    setAttr('meta[property="og:title"]', 'content', page.title);
    setAttr('meta[property="og:description"]', 'content', page.description);
  }, [pathname]);

  return null;
}
