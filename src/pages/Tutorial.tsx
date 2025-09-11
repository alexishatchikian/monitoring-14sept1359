import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Tutorial() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black">
      <div className="p-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center text-white hover:text-gray-300 transition-colors mb-4"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          <span>Back to Dashboard</span>
        </button>
        
        <div className="relative" style={{ paddingBottom: '56.25%' }}>
          <iframe
            src="https://www.youtube.com/embed/-zkkBt3Suf0"
            frameBorder="0"
            allowFullScreen
            className="absolute inset-0 w-full h-full rounded-lg"
          />
        </div>
      </div>
    </div>
  );
}