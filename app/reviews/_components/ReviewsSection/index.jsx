"use client";

import { useState } from "react";
import { filterReviews } from "../../../_lib/filterReviews";
import ReviewList from "../ReviewList";
import styles from "./styles.module.css";

function ReviewsSection({ reviews, dict }) {
  const [query, setQuery] = useState("");
  const filtered = filterReviews(reviews, query);
  const isFiltered = query.trim() !== "";

  return (
    <>
      <div className={styles.filter}>
        <label htmlFor="review-filter">{dict.filterLabel}</label>
        <input
          id="review-filter"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={dict.filterPlaceholder}
        />
        <button
          type="button"
          onClick={() => setQuery("")}
          disabled={query === ""}
        >
          {dict.clearFilter}
        </button>
      </div>
      <ReviewList reviews={filtered} dict={dict} isFiltered={isFiltered} />
    </>
  );
}

export default ReviewsSection;
