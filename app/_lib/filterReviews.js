export function filterReviews(reviews, query) {
  if (!Array.isArray(reviews)) return [];

  const q = typeof query === "string" ? query.trim().toLowerCase() : "";
  if (q === "") return reviews;

  return reviews.filter(
    (review) =>
      typeof review?.message === "string" &&
      review.message.toLowerCase().includes(q),
  );
}
