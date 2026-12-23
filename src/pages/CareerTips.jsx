import React from 'react';
import styles from "../styles/careerTips.module.css";
import { cx } from "../utils/classNames";

const CareerTips = () => {
  return (
    <div className={cx(styles, "page-container career-tips-container")}>
      <div className={cx(styles, "card coming-soon-card")}>
        <h1>Career Tips</h1>
        <p>Updates are coming soon!</p>
        <p>We're compiling the best interview hacks and career advancement strategies.</p>
      </div>
    </div>
  );
};

export default CareerTips;