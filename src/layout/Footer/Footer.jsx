import React from "react";
import { Link } from "react-router-dom";
import { GOOGLE_LISTING } from "../../seo/googleListing";
import { FaFacebookF, FaLinkedinIn, FaInstagram, FaYoutube } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="  bg-black text-white pb-10 px-4 text-center">
      <div className="flex justify-center gap-5 mb-6">
        <FooterIcon
          Icon={FaFacebookF}
          link="https://www.facebook.com/hustlifysalestraining/"
        />
        <FooterIcon
          Icon={FaInstagram}
          link="https://www.instagram.com/hustlify.in?igsh=MWFjZHVsNG04NWgw"
        />
        <FooterIcon
          Icon={FaLinkedinIn}
          link="https://www.linkedin.com/company/hustlify-sales-school/"
        />
        <FooterIcon
          Icon={FaYoutube}
          link="https://www.youtube.com/@Hustlify_in"
        />
      </div>
      <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-6 text-sm text-white/70">
        <Link to="/about/" className="hover:text-yellow-200 transition">About</Link>
        <Link to="/courses/" className="hover:text-yellow-200 transition">Courses</Link>
        <Link to="/resources/" className="hover:text-yellow-200 transition">Resources</Link>
        <Link to="/blog/" className="hover:text-yellow-200 transition">Blog</Link>
        <Link to="/sales-training-companies-india/" className="hover:text-yellow-200 transition">Sales Training Companies in India</Link>
      </nav>
      <p className="text-sm text-white/90 mb-2">
        <a href={GOOGLE_LISTING.url} target="_blank" rel="noopener noreferrer" className="hover:text-yellow-200 transition">
          <span className="text-yellow-300" aria-hidden="true">★★★★★</span>{" "}
          {`Rated ${GOOGLE_LISTING.rating} out of 5 from ${GOOGLE_LISTING.reviews} Google reviews`}
        </a>
      </p>
      <p className="text-sm text-white/70 mb-6">Past record is no guarantee of future prospects.</p>
      <p className="text-sm text-white/90">
        Copyright © 2025 <span className="font-semibold">Hustlify</span>, Ltd. All Rights Reserved.
      </p>
    </footer>
  );
};

const FooterIcon = ({ Icon, link }) => (
  <a
    href={link}
    target="_blank"
    rel="noopener noreferrer"
    className="bg-white text-black rounded-full p-3 hover:scale-110 transition"
  >
    <Icon size={18} />
  </a>
);

export default Footer;
