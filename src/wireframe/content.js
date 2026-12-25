// All homepage wording in one place, so the redesign can change without touching the copy.
import { NEXT_BATCH } from '../seo/nextBatch';
import { GOOGLE_LISTING } from '../seo/googleListing';

export const PHONE = { label: '+91 96330 64335', tel: 'tel:+919633064335', whatsapp: 'https://wa.me/919633064335' };

export const NAV = [
  { label: 'About', to: '/about/' },
  { label: 'Courses', to: '/courses/' },
  { label: 'Resources', to: '/resources/' },
];

export const FACTS = [
  { value: '4 months', label: 'Classroom training and internship' },
  { value: NEXT_BATCH.label, label: 'Next batch starts' },
  { value: 'Guaranteed', label: 'Job placement for admitted students' },
  { value: `${GOOGLE_LISTING.rating} / 5`, label: `From ${GOOGLE_LISTING.reviews} Google reviews` },
];

export const PROGRAM = [
  {
    name: 'Overview',
    title: 'High-ticket sales blueprint',
    text: 'Transform from beginner to closer in just 4 months. Master real-world selling, earn high income, and build unshakeable confidence.',
  },
  {
    name: 'Months 1–2',
    title: 'Intensive classroom training',
    text: '2 months of rigorous offline training with sales call breakdowns, simulations, real pitching, and high-pressure challenge days.',
  },
  {
    name: 'Months 3–4',
    title: 'Real-world internship',
    text: '2 months working with real companies. Experience inbound & outbound selling, master CRM systems, and handle live leads.',
  },
  {
    name: 'Closing',
    title: 'The Closer’s Protocol',
    text: 'Master Hustlify’s proven closing framework from “Hello” to “Paid”. Handle objections with confidence and close ₹50K+ deals.',
  },
];

export const SKILLS = [
  { title: 'Sales mastery', text: 'Learn proven techniques to close more deals with confidence and clarity.' },
  { title: 'Objection handling', text: 'Master the art of diffusing objections using Hustlify’s 3-step strategy.' },
  { title: 'Pitch like a pro', text: 'Craft powerful, persuasive pitches that convert every time.' },
  { title: 'Personal branding', text: 'Build a strong personal brand that attracts clients and opportunities.' },
  { title: 'Growth hacking', text: 'Explore out-of-the-box tactics to grow your business exponentially.' },
  { title: 'Hustler’s mindset', text: 'Cultivate the discipline, drive, and mindset to win in any market.' },
];

export const REASONS = [
  {
    title: '100% practical learning',
    text: 'Understand what makes ₹50K+ products and services sell. Learn buyer behavior in premium markets.',
    action: { label: 'See the courses', to: '/courses/' },
  },
  {
    title: 'Leadership growth',
    text: 'Gain skills that open doors to leadership roles and high-earning career paths in sales and beyond.',
    action: { label: 'Get free resources', to: '/resources/' },
  },
  {
    title: 'Dedicated career support',
    text: 'Access exclusive coaching, interview prep, and job placement assistance to jumpstart your career.',
    action: { label: 'Talk to us', href: '#contact' },
  },
];

export const ADMISSION = [
  { title: 'Apply', text: 'Send the contact form, call or message us on WhatsApp.' },
  { title: 'Screening', text: 'We screen every applicant for sales potential.' },
  { title: '3-day workshop', text: 'A workshop before the batch starts shows us who is ready.' },
  { title: 'Batch starts', text: `Admitted students join the 4-month program in ${NEXT_BATCH.label}.` },
  { title: 'Placement', text: 'We guarantee job placement for the students we admit.' },
];

export const STORY = [
  { title: 'Idea sparked', text: 'Hustlify was born out of a need to empower individuals with actionable sales knowledge.' },
  { title: 'Masterclass launched', text: 'Our first Sales Masterclass helped participants gain real-world insights, confidence, and improved closing rates.' },
  { title: 'Community building', text: 'A Discord and WhatsApp community emerged, with closers collaborating, sharing wins, and referring deals.' },
  { title: 'Beyond sales', text: 'We started offering workshops on branding, personal funnels, and high-ticket offers.' },
  { title: 'Future vision', text: 'Hustlify is scaling into a full-fledged platform offering tailored tools for closers.' },
];

export const VIDEOS = {
  story: { title: 'Hustlify story', src: 'https://www.youtube.com/embed/YqDEOWI7qZc?autoplay=1' },
  training: { title: 'Hustlify sales training', src: 'https://www.youtube.com/embed/-6tX_vg1qyU?autoplay=1' },
};

export const SOCIAL = [
  { label: 'Facebook', href: 'https://www.facebook.com/hustlifysalestraining/' },
  { label: 'Instagram', href: 'https://www.instagram.com/hustlify.in' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/hustlify-sales-school/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@Hustlify_in' },
];
