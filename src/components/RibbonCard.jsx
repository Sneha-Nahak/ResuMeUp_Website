import React from "react";
import styles from "../styles/ribbonCard.module.css";
import { cx } from "../utils/classNames";

const RibbonCard = ({ card }) => {
  if (!card) return null;

  const { color, icon, number, title, bodyText } = card;

  return (
    <div
      className={cx(styles, "ribbon-card-wrapper")}
      style={{ "--card-accent": color || "#07833B" }}
    >
      {/* Main white card with asymmetric top-left radius */}
      <div className={cx(styles, "ribbon-card-surface")}>
        {/* Top-right angled accent stripe */}
        <div className={cx(styles, "ribbon-card-top-stripe")} />

        <div className={cx(styles, "ribbon-card-content")}>
          {icon && <div className={cx(styles, "ribbon-card-icon")}>{icon}</div>}
          <h3 className={cx(styles, "ribbon-card-title")}>{title}</h3>
          <p className={cx(styles, "ribbon-card-body")}>{bodyText}</p>
        </div>
      </div>

      {/* Bottom wrap-around ribbon cradle + center circle badge */}
      <div className={cx(styles, "ribbon-card-cradle")}>
        <div className={cx(styles, "ribbon-card-circle")}>
          <span>{number}</span>
        </div>
      </div>
    </div>
  );
};

export default RibbonCard;
