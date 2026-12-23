import React from 'react';
import styles from "../styles/termsOfService.module.css";
import { cx } from "../utils/classNames";

const TermsOfService = () => {
  return (
    <div className={cx(styles, "page-container terms-of-service-container")}>
      <div className={cx(styles, "card coming-soon-card")}>
        <h1>Terms of Service</h1>
        <p>Updates are coming soon!</p>
        <p>We are finalizing the legal agreement governing the use of our services.</p>
      </div>
    </div>
  );
};

export default TermsOfService;