import React from 'react';

export const AdminBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* Light Mode: Subtle Architectural Dot & Grid */}
      <div className="dark:hidden absolute inset-0 bg-[radial-gradient(#222222_1.2px,transparent_1.2px)] [background-size:26px_26px] opacity-[0.035]" />
      <div className="dark:hidden absolute inset-0 bg-[linear-gradient(to_right,#222222_1px,transparent_1px),linear-gradient(to_bottom,#222222_1px,transparent_1px)] [background-size:104px_104px] opacity-[0.02]" />
      <div className="dark:hidden absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_65%,rgba(200,200,200,0.25)_100%)]" />

      {/* Dark Mode: Smooth Midnight Slate-Navy Atmospheric Canvas */}
      <div className="hidden dark:block absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_-10%,rgba(6,182,212,0.08),transparent_70%)]" />
      <div className="hidden dark:block absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_85%_100%,rgba(59,130,246,0.06),transparent_65%)]" />
    </div>
  );
};
