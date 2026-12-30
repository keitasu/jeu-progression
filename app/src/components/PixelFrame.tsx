import React from "react";

interface PixelFrameProps {
  children: React.ReactNode;
  night?: boolean;
  className?: string;
}

export function PixelFrame({ children, night = false, className = "" }: PixelFrameProps) {
  return (
    <div className={`${night ? "stardew-panel-dark" : "stardew-panel"} p-5 ${className}`}>
      {children}
    </div>
  );
}
