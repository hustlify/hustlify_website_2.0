// src/router/Router.jsx
import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layout/MainLayout'; // Adjust path as needed
import ScrollToTop from '../components/ScrollTop';
import LoadingTicker from '../components/Loader'; // Adjust path as needed
import BlogPage from '../pages/blog/blog';
import HustlifyVision from '../components/resourseform';
import BlogDetail from '../pages/blog/blogDetail';
import NotFound from '../pages/NotFound';
import Seo from '../seo/Seo';
const Home = lazy(() => import('../wireframe/HomeWireframe'));
const About = lazy(() => import('../pages/about/About'));
const Courses = lazy(() => import('../pages/courses/Courses'));
const Resources = lazy(() => import('../pages/resource/resourses'));
const SalesTrainingCompanies = lazy(() => import('../pages/guide/SalesTrainingCompanies'));
// const ContactUs = lazy(() => import('../pages/ContactUs'));



function AppRouter() {
  return (
    <>
      <Seo/>
      <ScrollToTop/>
      {/* Suspense to handle lazy loading of components */}
      <Suspense fallback={<div className="text-center mt-10 text-gray-500"><LoadingTicker/> </div>}>
        <Routes>
          {/* The redesigned homepage brings its own header and footer */}
          <Route path="/" element={<Home />} />
          {/* 👇 Wrap all other pages inside MainLayout */}
          <Route element={<MainLayout />}>
            <Route path="/about" element={<About />} />
          <Route path="/courses" element={<Courses />} />
           <Route path="/resources" element={<Resources />} />
          <Route path="/blog" element={<BlogPage />} />
          
          <Route path="/form" element={<HustlifyVision />  }/>
          <Route path="/blog/:id" element={<BlogDetail />} />
          <Route path="/sales-training-companies-india" element={<SalesTrainingCompanies />} />
          <Route path="*" element={<NotFound />} />
          

            {/* <Route path="contact" element={<ContactUs />} /> */}  
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}

export default AppRouter;
