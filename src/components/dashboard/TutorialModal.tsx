import React from 'react';
import { X } from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TutorialModal({ isOpen, onClose }: TutorialModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
      <div className="w-full h-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-medium text-white">Tutorial Video</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="relative h-[calc(100%-4rem)]">
          <iframe
            src="https://www.youtube.com/embed/-zkkBt3Suf0"
            frameBorder="0"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        </div>
      </div>
    </div>
  );
}