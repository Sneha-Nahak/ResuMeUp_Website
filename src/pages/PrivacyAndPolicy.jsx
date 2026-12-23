import React from 'react';
import styles from "../styles/privacyPolicy.module.css";
import { cx } from "../utils/classNames";

const PrivacyAndPolicy = () => {
  return (
    <div className={cx(styles, "page-container privacy-policy-container")}>
      <div className={cx(styles, "card coming-soon-card")}>
        <h1>Privacy Policy</h1>
        <p>Updates are coming soon!</p>
        <p>We are reviewing our policy to ensure the highest standards of user data protection.</p>
      </div>
    </div>
  );
};

export default PrivacyAndPolicy;