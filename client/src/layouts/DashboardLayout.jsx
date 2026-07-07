import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  return (
    <div className="min-h-screen bg-secondary-dark flex">
      {/* Sidebar Nav */}
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Navbar */}
        <Navbar toggleSidebar={toggleSidebar} />

        {/* Content Viewport */}
        <main className="flex-grow pt-24 px-4 md:px-8 pb-12 max-w-7xl w-full mx-auto">
          {/* Transition panel */}
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>

        {/* Bottom Footer */}
        <Footer className="border-slate-800 bg-secondary-dark/60" />
      </div>
    </div>
  );
};

export default DashboardLayout;
