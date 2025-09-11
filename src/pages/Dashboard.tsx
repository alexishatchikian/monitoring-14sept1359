import React from 'react';
import { Header } from '../components/dashboard/Header';
import { ProjectList } from '../components/dashboard/ProjectList';

export function Dashboard() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-[#E9E9E9]">
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="//c5ceaa4e16cfaa43c4e175e2d8739333.cdn.bubble.io/f1746520780728x935469771053896400/image.png"
          alt="Arrière-plan"
          className="w-full h-full object-cover"
        />
      </div>

      {/* iOS 7 style thin translucent bars */}
      <div className="fixed top-0 inset-x-0 h-[1px] bg-white/20 z-10" />
      <div className="fixed bottom-0 inset-x-0 h-[1px] bg-white/20 z-10" />

      {/* Main content */}
      <div className="relative z-10">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ProjectList />
        </main>
      </div>
    </div>
  );
}