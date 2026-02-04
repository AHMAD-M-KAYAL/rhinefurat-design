import Footer from "@/components/site-layout/Footer";
import Hero from "@/components/site-layout/Hero";
import Navbar from "@/components/site-nav/Navbar";
import ProfileNoticeBanner from "@/components/shared-ui/ProfileNoticeBanner";

export default function SharedLayout({ children, hero }) {
  const heroProps = hero ?? {};

  return (
    <>
      <Navbar />
      <Hero {...heroProps} />
      <ProfileNoticeBanner />
      {children}
      <Footer />
    </>
  );
}

