import React from 'react';

interface SignUpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SignUpModal({ isOpen, onClose }: SignUpModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="w-[400px] bg-white rounded-3xl p-8 border border-white/20">
        <h2 className="text-2xl font-extralight mb-4">Création de compte</h2>
        <p className="text-gray-600 mb-6">
          Veuillez demander à un membre de l'organisation de créer un compte pour vous.
        </p>
        <button
          onClick={onClose}
          className="w-full px-6 py-3 border border-black/10 rounded-full hover:bg-white/50 transition-colors duration-200 font-light"
        >
          Fermer
        </button>
      </div>
    </div>
  );
}