import { riskySupabaseClient } from "./supabaseRiskyClient";

export async function createReview({ name, phone, message, rating }) {
  const { data: review, error } = await riskySupabaseClient
    .from("reviews")
    .insert({ name, phone: phone ?? null, message, rating })
    .select("*")
    .single();

  if (error) {
    console.log({ reviewError: error.message });
    throw new Error(error.message);
  }

  return review;
}

export async function getReviews() {
  const { data: reviews, error } = await riskySupabaseClient
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.log({ reviewsError: error.message });
    throw new Error(error.message);
  }

  return reviews ?? [];
}
