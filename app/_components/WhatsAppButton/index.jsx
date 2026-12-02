import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { getWhatsAppUrl } from "../../_lib/whatsapp";
import styles from "./styles.module.css";

function WhatsAppButton({ label }) {
  const url = getWhatsAppUrl();
  if (!url) return null;

  return (
    <div className={styles.wrapper}>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.whatsappBtn}
        aria-label={label}
      >
        <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" />
        <span>{label}</span>
      </a>
    </div>
  );
}

export default WhatsAppButton;
