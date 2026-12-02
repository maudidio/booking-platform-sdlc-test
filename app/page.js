import { Suspense } from "react";
import About from "./_components/About";
import Blog from "./_components/Blog/Blog";

import Gallery from "./_components/Gallery";
import HeroSection from "./_components/HeroSection";
import Rooms from "./_components/Rooms";
import LoadingSpinner from "./_ui/LoadingSpinner";
import { redirect } from "next/navigation";
import ContactSection from "./_components/ContactSection";
import WhatsAppButton from "./_components/WhatsAppButton";
import { getDictionary } from "./_lib/i18n";

export const metadata = {
  title: "Hotel Booking App",
  description: "Hotel Booking App built with NextJS",
};

export default async function Home() {
  const dict = await getDictionary();
  async function bookingSearchAction(formatedRange) {
    "use server";
    redirect(`/rooms?range=${formatedRange}`);
  }
  return (
    <>
      <HeroSection bookingSearchAction={bookingSearchAction} />
      <WhatsAppButton label={dict.whatsapp.label} />
      <About />
      <Suspense
        fallback={
          <div className="global-loading">
            <LoadingSpinner />
          </div>
        }
      >
        <Rooms />
        <Gallery />
      </Suspense>
      <Blog />
      <ContactSection />
    </>
  );
}
