import ContactForm from "@/components/common/ContactForm";
import Footer from "@/components/site-layout/Footer";
import Navbar from "@/components/site-nav/Navbar";
import { locales } from "@/lib/i18n/config";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <ContactForm />
      <Footer />
    </>
  );
}
