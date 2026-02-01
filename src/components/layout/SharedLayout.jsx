import Footer from "@/components/layout/Footer";
import Hero from "@/components/layout/Hero";
import Navbar from "@/components/navigation/Navbar";
import ProfileNoticeBanner from "@/components/shared/ProfileNoticeBanner";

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
