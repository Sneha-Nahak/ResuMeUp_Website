import React from "react";
import "../styles/ribbonCard.css";

const RibbonCard = ({ card }) => {
  if (!card) return null;

  const { color, icon, number, title, bodyText } = card;

  return (
    <div
      className="ribbon-card-wrapper"
      style={{ "--card-accent": color || "#07833B" }}
    >
      {/* Main white card with asymmetric top-left radius */}
      <div className="ribbon-card-surface">
        {/* Top-right angled accent stripe */}
        <div className="ribbon-card-top-stripe" />

        <div className="ribbon-card-content">
          {icon && <div className="ribbon-card-icon">{icon}</div>}
          <h3 className="ribbon-card-title">{title}</h3>
          <p className="ribbon-card-body">{bodyText}</p>
        </div>
      </div>

      {/* Bottom wrap-around ribbon cradle + center circle badge */}
      <div className="ribbon-card-cradle">
        <div className="ribbon-card-circle">
          <span>{number}</span>
        </div>
      </div>
    </div>
  );
};

export default RibbonCard;
