"use client";
import { useFormState } from "react-dom";
import { useEffect, useRef } from "react";
import toast, { Toaster } from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import SubmitButton from "@/app/_ui/SubmitButton";
import Alert from "@/app/_ui/Alert";
import styles from "./styles.module.css";

const RATINGS = [1, 2, 3, 4, 5];

function ReviewForm({ action, dict }) {
  const [state, formAction] = useFormState(action, { errors: {} });
  const formRef = useRef(null);

  useEffect(() => {
    if (state.isSuccess) {
      toast.success(dict.success);
      formRef.current?.reset();
    } else if (Object.keys(state.errors ?? {}).length) {
      toast.error(state.errors.critical ?? dict.anonymousError);
    }
  }, [state, dict]);

  return (
    <form ref={formRef} action={formAction} className={styles.reviewForm}>
      <h3>{dict.formTitle}</h3>
      {state.errors?.critical && (
        <Alert type="danger">{state.errors.critical}</Alert>
      )}

      <div>
        <label htmlFor="review-name">{dict.nameLabel}</label>
        <input id="review-name" name="name" type="text" required />
        {state.errors?.name && (
          <span role="alert" className={styles.errorMessage}>
            {state.errors.name}
          </span>
        )}
      </div>
      <div>
        <label htmlFor="review-phone">{dict.phoneLabel}</label>
        <input id="review-phone" name="phone" type="tel" />
        {state.errors?.phone && (
          <span role="alert" className={styles.errorMessage}>
            {state.errors.phone}
          </span>
        )}
      </div>
      <div>
        <label htmlFor="review-message">{dict.messageLabel}</label>
        <textarea id="review-message" name="message" rows={5}></textarea>
        {state.errors?.message && (
          <span role="alert" className={styles.errorMessage}>
            {state.errors.message}
          </span>
        )}
      </div>
      <fieldset className={styles.rating}>
        <legend>{dict.ratingLabel}</legend>
        <div className={styles.ratingOptions}>
          {RATINGS.map((value) => (
            <span key={value} className={styles.ratingOption}>
              <input
                id={`review-rating-${value}`}
                type="radio"
                name="rating"
                value={value}
              />
              <label htmlFor={`review-rating-${value}`}>
                {value} <FontAwesomeIcon icon={faStar} aria-hidden="true" />
              </label>
            </span>
          ))}
        </div>
        {state.errors?.rating && (
          <span role="alert" className={styles.errorMessage}>
            {state.errors.rating}
          </span>
        )}
      </fieldset>

      <div>
        <SubmitButton
          type="submit"
          content={{ pending: dict.submitting, base: dict.submit }}
        />
      </div>
      <Toaster position="top-center" />
    </form>
  );
}

export default ReviewForm;
