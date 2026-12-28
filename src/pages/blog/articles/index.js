// Every file in this folder is one published article: add a file and the build creates its page,
// blog card, sitemap entry and structured data. Body format: "## " and "### " headings, "- " lists,
// **bold**, [links](/path/) and "| a | b |" table rows (first row is the header). Separate blocks with a blank line.
const files = import.meta.glob(['./*.js', '!./index.js'], { eager: true, import: 'default' });

export const ARTICLES = Object.values(files).sort(
  (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
);

export const articlePath = (article) => `/blog/${article.slug}/`;

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
