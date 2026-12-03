import React from 'react';

export const AppBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* 1. Subtle Dot Matrix Canvas */}
      <div className="absolute inset-0 bg-[radial-gradient(#222222_1.2px,transparent_1.2px)] dark:bg-[radial-gradient(#FFFFFF_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.035] dark:opacity-[0.03]" />

      {/* 2. Fine Architectural Grid (Light mode faint, Dark mode ultra-subtle) */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#222222_1px,transparent_1px),linear-gradient(to_bottom,#222222_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#FFFFFF_1px,transparent_1px),linear-gradient(to_bottom,#FFFFFF_1px,transparent_1px)] [background-size:112px_112px] opacity-[0.015] dark:opacity-[0.018]" />

      {/* 3. Subtle Neutral Top Studio Wash (Dark Mode) */}
      <div className="hidden dark:block absolute inset-0 bg-[radial-gradient(ellipse_75%_40%_at_50%_-5%,rgba(255,255,255,0.045),transparent)]" />

      {/* 4. Subtle Framing Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_65%,rgba(200,200,200,0.22)_100%)] dark:hidden" />
    </div>
  );
};
