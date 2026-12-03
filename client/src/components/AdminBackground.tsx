import React from 'react';

export const AdminBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* 1. Subtle Dot Matrix Canvas */}
      <div className="absolute inset-0 bg-[radial-gradient(#222222_1.2px,transparent_1.2px)] dark:bg-[radial-gradient(#FFFFFF_1px,transparent_1px)] [background-size:26px_26px] opacity-[0.035] dark:opacity-[0.035]" />

      {/* 2. Fine Architectural Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#222222_1px,transparent_1px),linear-gradient(to_bottom,#222222_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#FFFFFF_1px,transparent_1px),linear-gradient(to_bottom,#FFFFFF_1px,transparent_1px)] [background-size:104px_104px] opacity-[0.02] dark:opacity-[0.02]" />

      {/* 3. Subtle Neutral Ambient Wash & Frosted Sidebar Depth (Dark Mode) */}
      <div className="hidden dark:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_45%_at_50%_-10%,rgba(255,255,255,0.045),transparent)]" />
        <div className="absolute top-[15%] -left-16 w-[320px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.045)_0%,transparent_70%)] blur-2xl" />
      </div>

      {/* 4. Subtle Light Mode Framing Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_65%,rgba(200,200,200,0.25)_100%)] dark:hidden" />
    </div>
  );
};
