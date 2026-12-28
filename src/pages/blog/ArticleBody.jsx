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
    if (block.startsWith('| ')) {
      const [head, ...rows] = block.split('\n').map((line) => line.slice(1, -1).split('|').map((cell) => cell.trim()));
      return (
        <div key={i} className="overflow-x-auto mb-4" tabIndex={0} role="region" aria-label="Comparison table">
          <table className={`w-full text-left text-base border-collapse [&_th]:p-3 [&_td]:p-3 [&_tr]:border-b [&_tr]:border-gray-200 [&_*]:align-top ${head.length > 2 ? 'min-w-[480px]' : ''}`}>
            <thead className="bg-gray-100 text-black">
              <tr>{head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map(([name, ...cells]) => (
                <tr key={name}>
                  <th scope="row" className="font-semibold">{inline(name)}</th>
                  {cells.map((cell, j) => <td key={j}>{inline(cell)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return <p key={i}>{inline(block)}</p>;
  });
}
