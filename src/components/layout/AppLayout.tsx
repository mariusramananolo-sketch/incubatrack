import React, { useState } from 'react';
import { ToastContainer } from '../feedback/ToastContainer';
import { Sidebar } from '../navigation/Sidebar';
import { Topbar } from '../navigation/Topbar';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F0F1F3] dark:bg-[#17191D] text-[#181C22] dark:text-[#F1F4F8]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 px-3 py-3 sm:px-4 sm:py-3.5 lg:px-4 lg:py-3.5 w-full">
          {children}
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};
