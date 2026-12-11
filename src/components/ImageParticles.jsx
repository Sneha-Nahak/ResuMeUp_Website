import React, { useEffect, useRef } from "react";

const ImageParticles = ({
  imageUrl,
  onReady,
  width = 600,
  height = 600,
  brushRadius = 60, // Size of the disintegration trail around your cursor
  density = 5, // Particle spacing inside the trail (3 = dense dust, 5 = lighter)
  ease = 0.1, // Speed at which particles snap back into the solid image
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let animationFrameId;
    let particles = [];
    let isHovered = false;

    const mouse = { x: -9999, y: -9999 };

    // Offscreen canvas holds the crisp, intact image for fast rendering
    const offscreenCanvas = document.createElement("canvas");
    offscreenCanvas.width = width;
    offscreenCanvas.height = height;
    const offCtx = offscreenCanvas.getContext("2d", {
      willReadFrequently: true,
    });

    const updatePointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      mouse.x = (clientX - rect.left) * scaleX;
      mouse.y = (clientY - rect.top) * scaleY;
      isHovered = true;
    };

    const handleMouseMove = (e) => updatePointer(e.clientX, e.clientY);

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleLeave = () => {
      isHovered = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("touchmove", handleTouchMove, { passive: true });
    canvas.addEventListener("mouseleave", handleLeave);
    canvas.addEventListener("touchend", handleLeave);

    class Particle {
      constructor(x, y, color) {
        this.originX = x;
        this.originY = y;
        this.x = x;
        this.y = y;
        this.color = color;
        this.vx = 0;
        this.vy = 0;
        this.size = density * 0.75;
        this.disintegrated = false;
        this.friction = 0.88;
      }

      update() {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Trigger disintegration when cursor passes over this pixel
        if (isHovered && distance < brushRadius) {
          this.disintegrated = true;
          const force = (brushRadius - distance) / brushRadius;
          const angle = Math.atan2(dy, dx);

          // Push outward and add slight upward/sideways dust drift
          this.vx -= Math.cos(angle) * force * 5 + (Math.random() - 0.5) * 2.5;
          this.vy -= Math.sin(angle) * force * 5 + (Math.random() - 0.6) * 2.5;
        }

        if (this.disintegrated) {
          this.vx *= this.friction;
          this.vy *= this.friction;
          this.x += this.vx + (this.originX - this.x) * ease;
          this.y += this.vy + (this.originY - this.y) * ease;

          // Re-lock into the solid image once settled back at origin
          const distToOrigin = Math.hypot(
            this.originX - this.x,
            this.originY - this.y,
          );
          if (
            distToOrigin < 0.6 &&
            Math.abs(this.vx) < 0.15 &&
            Math.abs(this.vy) < 0.15 &&
            (!isHovered || distance > brushRadius)
          ) {
            this.x = this.originX;
            this.y = this.originY;
            this.disintegrated = false;
          }
        }
      }

      draw() {
        if (!this.disintegrated) return;

        // Carve out a tiny hole in the solid image where the pixel broke loose
        ctx.clearRect(
          this.originX - density / 2,
          this.originY - density / 2,
          density,
          density,
        );

        // Draw the floating dust particle at its displaced position
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const img = new Image();
    img.crossOrigin = "Anonymous";

    img.onload = () => {
      offCtx.clearRect(0, 0, width, height);

      // Fit image cleanly inside canvas dimensions
      const scale = Math.min(width / img.width, height / img.height);
      const drawWidth = img.width * scale;
      const drawHeight = img.height * scale;
      const offsetX = (width - drawWidth) / 2;
      const offsetY = (height - drawHeight) / 2;

      offCtx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      const imageData = offCtx.getImageData(0, 0, width, height).data;

      particles = [];
      for (let y = 0; y < height; y += density) {
        for (let x = 0; x < width; x += density) {
          const index = (y * width + x) * 4;
          const alpha = imageData[index + 3];

          if (alpha > 128) {
            const r = imageData[index];
            const g = imageData[index + 1];
            const b = imageData[index + 2];
            particles.push(new Particle(x, y, `rgb(${r},${g},${b})`));
          }
        }
      }

      const animate = () => {
        ctx.clearRect(0, 0, width, height);
        // 1. Draw the solid, crisp image first
        ctx.drawImage(offscreenCanvas, 0, 0);

        // 2. Carve out disturbed pixels and render them as drifting dust
        for (let i = 0; i < particles.length; i++) {
          particles[i].update();
          particles[i].draw();
        }

        animationFrameId = requestAnimationFrame(animate);
      };



      animate();
      onReady?.();
    };
    img.onerror = () => onReady?.();
    img.src = imageUrl;

    return () => {
      img.onload = null;
      img.onerror = null;
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("mouseleave", handleLeave);
      canvas.removeEventListener("touchend", handleLeave);
    };
  }, [imageUrl, width, height, brushRadius, density, ease, onReady]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ display: "block", touchAction: "none" }}
    />
  );
};

export default ImageParticles;
