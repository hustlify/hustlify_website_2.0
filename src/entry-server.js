// Used only at build time by scripts/prerender.js to turn each page into HTML.
import { StrictMode, createElement as h } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import App from './App.jsx';

export { SITE, PAGES, NOT_FOUND } from './seo/pages';
export { faqData } from './pages/Home/sections/faqData';
export { GOOGLE_LISTING } from './seo/googleListing';
export { NEXT_BATCH } from './seo/nextBatch';
export { default as schema } from './seo/schema.json';

export async function render(path) {
  const errors = [];
  const { prelude } = await prerenderToNodeStream(
    h(StrictMode, null, h(StaticRouter, { location: path }, h(App))),
    { onError: (error) => errors.push(error) },
  );
  let html = '';
  for await (const chunk of prelude) html += chunk;
  if (errors.length) throw errors[0];
  return html;
}
