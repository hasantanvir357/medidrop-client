import Hero from '@/components/landing/Hero';
import TrustedBy from '@/components/landing/TrustedBy';
import WhyChooseUs from '@/components/landing/WhyChooseUs';
import Services from '@/components/landing/Services';
import HowToOrder from '@/components/landing/HowToOrder';
import Stats from '@/components/landing/Stats';
import Testimonials from '@/components/landing/Testimonials';
import Faq from '@/components/landing/Faq';
import ContactSection from '@/components/landing/ContactSection';
import Footer from '@/components/Footer';

/**
 * MediDrop landing page.
 * Each section lives in `src/components/landing/` and takes its copy from
 * `src/components/landing/content.ts`.
 */
export default function Home() {
  return (
    <main className="flex flex-col">
      <Hero />
      <TrustedBy />
      <WhyChooseUs />
      <Services />
      <HowToOrder />
      <Stats />
      <Testimonials />
      <Faq />
      <ContactSection />
      <Footer />
    </main>
  );
}
