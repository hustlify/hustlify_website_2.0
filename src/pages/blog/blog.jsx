import React from "react";
import { Link } from "react-router-dom";
import { ARTICLES, articlePath, formatDate } from "./articles";

const BlogPage = () => (
  <div className="bg-white text-gray-900 px-4 sm:px-6 py-14">
    <div className="max-w-3xl mx-auto">
      <h1 className="text-4xl sm:text-5xl font-bold text-black leading-tight mb-4">Sales Career Blog</h1>
      <p className="text-lg text-gray-700 mb-10">
        Practical guides from Hustlify Sales School in Kozhikode (Calicut) for people starting a career in sales:
        finding a first job, preparing for interviews and talking to customers.
      </p>
      <ul className="divide-y divide-gray-200 border-y border-gray-200">
        {ARTICLES.map((article) => (
          <li key={article.slug} className="py-8">
            <h2 className="text-2xl font-bold leading-snug mb-2">
              <Link to={articlePath(article)} className="hover:text-yellow-700 transition">{article.title}</Link>
            </h2>
            <p className="text-gray-700 mb-2">{article.description}</p>
            <time dateTime={article.date} className="text-sm text-gray-600">{formatDate(article.date)}</time>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export default BlogPage;
