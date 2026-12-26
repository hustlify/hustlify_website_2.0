import React from 'react';
import { Link } from 'react-router-dom';

const inline = (text) =>
  text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const [, label, href] = link;
    return href.startsWith('/') ? <Link key={i} to={href}>{label}</Link> : <a key={i} href={href}>{label}</a>;
  });

export default function ArticleBody({ text }) {
  return text.trim().split(/\n\s*\n/).map((block, i) => {
    if (block.startsWith('### ')) return <h3 key={i}>{inline(block.slice(4))}</h3>;
    if (block.startsWith('## ')) return <h2 key={i}>{inline(block.slice(3))}</h2>;
    if (block.startsWith('- ')) {
      return <ul key={i}>{block.split('\n').map((line, j) => <li key={j}>{inline(line.slice(2))}</li>)}</ul>;
    }
    return <p key={i}>{inline(block)}</p>;
  });
}
