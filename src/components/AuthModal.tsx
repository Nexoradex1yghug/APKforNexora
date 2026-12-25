import React from 'react';
import { AuthCard } from './AuthCard';
import { X } from 'lucide-react';

interface AuthModalProps {
  initialMode?: 'register' | 'login';
  onClose: () => void;
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode = 'register',
  onClose,
  onSuccess,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[440px] md:max-w-lg bg-[#090b10] border-t border-x md:border border-[#212631] rounded-t-3xl md:rounded-3xl shadow-2xl p-5 pb-safe md:pb-5 font-sans flex flex-col max-h-[92dvh] overflow-y-auto animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-slate-700 mx-auto mb-3 shrink-0 md:hidden" />

        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-xl text-slate-400 hover:text-white bg-[#141822] flex items-center justify-center transition-colors z-10"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Auth Card Content */}
        <AuthCard
          initialMode={initialMode}
          onClose={onClose}
          onSuccess={onSuccess}
          isModal={true}
        />
      </div>
    </div>
  );
};
