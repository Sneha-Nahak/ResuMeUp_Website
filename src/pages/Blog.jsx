import React from 'react';
import styles from "../styles/blog.module.css";
import { cx } from "../utils/classNames";

const Blog = () => {
  return (
    <div className={cx(styles, "page-container blog-container")}>
      <div className={cx(styles, "card coming-soon-card")}>
        <h1>Professional Blog</h1>
        <p>Updates are coming soon!</p>
        <p>Check back shortly for fresh articles on job searching and resume optimization.</p>
      </div>
    </div>
  );
};

export default Blog;