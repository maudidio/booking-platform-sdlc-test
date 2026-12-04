import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import styles from "./styles.module.css";

const STARS = [1, 2, 3, 4, 5];

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function ReviewList({ reviews, dict, isFiltered = false }) {
  return (
    <section className={styles.reviewList}>
      <h3>{dict.listTitle}</h3>
      {reviews.length === 0 ? (
        <p role={isFiltered ? "status" : undefined}>
          {isFiltered ? dict.noResults : dict.empty}
        </p>
      ) : (
        <ul>
          {reviews.map((review) => (
            <li key={review.id} className={styles.reviewItem}>
              <div className={styles.header}>
                <strong>{review.name}</strong>
                <span
                  className={styles.stars}
                  aria-label={`${review.rating} ${dict.ratingStarsSuffix}`}
                  role="img"
                >
                  {STARS.map((star) => (
                    <FontAwesomeIcon
                      key={star}
                      icon={faStar}
                      aria-hidden="true"
                      className={
                        star <= review.rating ? styles.starOn : styles.starOff
                      }
                    />
                  ))}
                </span>
                <time dateTime={review.created_at}>
                  {formatDate(review.created_at)}
                </time>
              </div>
              <p className={styles.message}>{review.message}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default ReviewList;
