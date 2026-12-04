import Banner from "../_components/Banner";
import { getDictionary } from "../_lib/i18n";
import { getReviews } from "../_lib/supabase/reviews";
import { createReviewAction } from "../_lib/actions";
import ReviewForm from "./_components/ReviewForm";
import ReviewsSection from "./_components/ReviewsSection";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reviews",
  description: "Read and share customer reviews of the Hotel Booking App",
};

async function Page() {
  const dict = await getDictionary();
  const reviews = await getReviews();

  return (
    <>
      <Banner title={dict.reviews.title} />
      <section style={{ padding: "48px 0" }}>
        <div className="container">
          <ReviewForm action={createReviewAction} dict={dict.reviews} />
          <ReviewsSection reviews={reviews} dict={dict.reviews} />
        </div>
      </section>
    </>
  );
}

export default Page;
