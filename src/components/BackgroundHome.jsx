import React from "react";
import styled, { keyframes } from "styled-components";

const scanlineMove = keyframes`
  from {
    background-position: 0 0;
  }
  to {
    background-position: 0 4px;
  }
`;

const glitchEffect = keyframes`
  0%, 75%, 100% {
    transform: translateX(-100%);
    opacity: 0;
  }

  80% {
    opacity: 0.7;
  }

  90% {
    transform: translateX(100%) skewX(5deg);
    opacity: 0.7;
  }
`;

const BackgroundHome = () => {
  return (
    <StyledWrapper>
      <div className="background-pattern" />
      <div className="background-pattern-blur" aria-hidden="true" />
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  
  height: 100%;
  
  overflow: hidden;
  pointer-events: none;

  .background-pattern {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;

    background-color: transparent;

    background-image:
      radial-gradient(circle, rgba(7, 131, 59, 0.28) 0.8px, transparent 1.5px),
      radial-gradient(circle, rgba(7, 131, 59, 0.28) 0.8px, transparent 1.5px),
      linear-gradient(90deg, rgba(7, 131, 59, 0.035) 1px, transparent 1px),
      linear-gradient(0deg, rgba(7, 131, 59, 0.035) 1px, transparent 1px);

    background-size: 20px 20px;
    background-position:
      0 0,
      10px 10px,
      0 0,
      0 0;
  }

  /* Blur the pattern behind the text and fade it toward the animation side */
  .background-pattern-blur {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;

    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);

    -webkit-mask-image: linear-gradient(
      to right,
      #000 0%,
      transparent 100%
    );
    mask-image: linear-gradient(
      to right,
      #000 0%,
      transparent 100%
    );
  }
  /* Subtle scanlines */
  .background-pattern::before {
    content: "";
    position: absolute;
    inset: 0;

    background: linear-gradient(
      to bottom,
      transparent,
      rgba(7, 131, 59, 0.018),
      transparent
    );

    background-size: 100% 4px;
    animation: ${scanlineMove} 2s linear infinite;
  }

  /* Very subtle glitch sweep */
  .background-pattern::after {
    content: "";
    position: absolute;
    inset: 0;

    background: linear-gradient(
      90deg,
      transparent,
      rgba(6, 179, 78, 0.1),
      transparent
    );

    opacity: 0;
    animation: ${glitchEffect} 5s infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .background-pattern::before,
    .background-pattern::after {
      animation: none;
    }
  }
`;

export default BackgroundHome;
