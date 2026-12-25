import React from 'react';
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <section className="max-w-3xl mx-auto px-6 py-28 text-center">
      <h1 className="text-4xl sm:text-5xl font-bold mb-4">Page not found</h1>
      <p className="text-gray-400 mb-8">This page doesn’t exist or has moved.</p>
      <Link to="/" className="inline-block bg-white text-black px-6 py-3 rounded-full font-medium hover:scale-[1.03] transition">
        Go to the homepage
      </Link>
    </section>
  );
}

export default NotFound;
