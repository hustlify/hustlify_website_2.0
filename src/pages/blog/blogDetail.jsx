import React from "react";
import { Link, useParams } from "react-router-dom";
import { ARTICLES, formatDate } from "./articles";
import ArticleBody from "./ArticleBody";
import NotFound from "../NotFound";

// Old posts without text. No longer listed and hidden from Google, but their addresses still work.
const blogs = [
  { id: 1, title: "Migrating to Hustlify 101", author: "Arshida KA", date: "Jul 28, 2025", image: "https://static.vecteezy.com/system/resources/thumbnails/067/145/918/small/business-professionals-reviewing-charts-in-a-modern-office-colleagues-analyzing-data-in-a-boardroom-asian-businesspeople-discussing-financial-reports-photo.JPG" },
  { id: 2, title: "Leadership Lessons from Sales Experts", author: "Neha R", date: "Jul 22, 2025", image: "https://static.vecteezy.com/system/resources/thumbnails/067/145/918/small/business-professionals-reviewing-charts-in-a-modern-office-colleagues-analyzing-data-in-a-boardroom-asian-businesspeople-discussing-financial-reports-photo.JPG" },
  { id: 3, title: "Mental Models for Peak Performance", author: "Arun V", date: "Jul 20, 2025", image: "https://static.vecteezy.com/system/resources/thumbnails/067/145/918/small/business-professionals-reviewing-charts-in-a-modern-office-colleagues-analyzing-data-in-a-boardroom-asian-businesspeople-discussing-financial-reports-photo.JPG" },
  { id: 4, title: "What is Wireframing?", author: "Sana I", date: "Jul 18, 2025", image: "https://static.vecteezy.com/system/resources/thumbnails/067/145/918/small/business-professionals-reviewing-charts-in-a-modern-office-colleagues-analyzing-data-in-a-boardroom-asian-businesspeople-discussing-financial-reports-photo.JPG" },
  { id: 5, title: "Building Your Sales Stack", author: "Rahul M", date: "Jul 25, 2025", image: "https://img.freepik.com/free-photo/sales-sell-selling-commerce-costs-profit-retail-concept_53876-132327.jpg?semt=ais_hybrid&w=740" },
  { id: 6, title: "How Collaboration Builds Better Creators", author: "Irfan H", date: "Jul 15, 2025", image: "https://img.freepik.com/free-photo/sales-sell-selling-commerce-costs-profit-retail-concept_53876-132327.jpg?semt=ais_hybrid&w=740" },
];

const BlogDetail = () => {
  const { id } = useParams();
  const article = ARTICLES.find(({ slug }) => slug === id);

  if (article) {
    return (
      <div className="bg-white text-gray-800 px-4 sm:px-6 py-14">
        <article className="max-w-3xl mx-auto leading-relaxed [&_h2]:text-2xl sm:[&_h2]:text-3xl [&_h2]:font-bold [&_h2]:text-black [&_h2]:mt-12 [&_h2]:mb-4 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-black [&_h3]:mt-6 [&_h3]:mb-1 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-2 [&_a]:underline [&_a]:underline-offset-2 [&_a]:text-yellow-700">
          <p className="text-sm"><Link to="/blog/">Sales Career Blog</Link></p>
          <h1 className="text-4xl sm:text-5xl font-bold text-black leading-tight mb-4">{article.title}</h1>
          <p className="text-sm text-gray-600">
            By Hustlify Sales School · <time dateTime={article.date}>{formatDate(article.date)}</time>
          </p>
          <ArticleBody text={article.body} />
        </article>
      </div>
    );
  }

  const blogitem = blogs.find((blog) => blog.id === parseInt(id, 10));

  if (!blogitem) {
    return <NotFound />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <img
        src={blogitem.image}
        alt={blogitem.title}
        className="w-full h-96 object-cover rounded-xl mb-6"
      />
      <h1 className="text-3xl font-bold mb-2">{blogitem.title}</h1>
      <p className="text-sm text-gray-500 mb-6">
        By {blogitem.author} · {blogitem.date}
      </p>
      <p className="text-gray-700 text-lg whitespace-pre-line">
        {blogitem.content || "No content available for this blog."}
      </p>
    </div>
  );
};

export default BlogDetail;