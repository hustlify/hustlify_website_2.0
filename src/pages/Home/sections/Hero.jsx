import React from "react";
import { motion } from "framer-motion";
import { FaMoneyCheck } from "react-icons/fa";

const Hero = () => {
  return (
<section className="relative bg-transparent text-white px-6 md:px-17 px-custom py-20 font-sans bg-cover bg-center">
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <p className="flex items-center gap-2 text-sm text-yellow-200 font-[Poppins]">
            <FaMoneyCheck />
            Welcome to <a href="/" className="underline">Hustlify</a>
          </p>

          <h2 className="text-4xl sm:text-5xl md:text-5xl  font-bold leading-tight">
           Accelerate <span className="decoration-gray-200">Your Career</span ><br />  with India’s Leading Sales Training
           <span className="bg-gradient-to-r from-gray-300 to-gray-500 text-transparent bg-clip-text"> program.</span>
          </h2>

          <p className="text-gray-400 font-[Poppins] text-base sm:text-lg max-w-md">
 Master elite sales and business growth skills in just 4 months with Hustlify’s intensive program          </p>

         <div className="flex flex-wrap gap-4">
  <a href="#contact">
    <button className="flex items-center bg-white text-black px-4 py-2 rounded-full font-medium shadow-md hover:scale-105 transition">
      <span className="mr-2">Book a Free Consultation</span>
      <span className="w-8 h-8 flex items-center justify-center rounded-full bg-black text-white">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17 7L7 17M17 7H9M17 7V15"
          />
        </svg>
      </span>
    </button>
  </a>
</div>



        </motion.div>

        {/* Right Content: Responsive YouTube Video */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full"
        >
          <div className="relative w-full pt-[56.25%] rounded-xl overflow-hidden shadow-lg">
            <iframe
              className="absolute top-0 left-0 w-full h-full"
              src="https://www.youtube.com/embed/YqDEOWI7qZc?si=2SN33QeDQEgNMccD"
              title="Hustlify Video"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
