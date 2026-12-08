import React from 'react';
import { LogIn, ShieldCheck, Store } from 'lucide-react';
import { Button } from '../../ui/Button';

interface ExhibitorAuthPromptModalProps {
  call: any | null;
  onClose: () => void;
  onSignIn: (eventId: string) => void;
}

export const ExhibitorAuthPromptModal: React.FC<ExhibitorAuthPromptModalProps> = ({
  call,
  onClose,
  onSignIn,
}) => {
  if (!call) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 animate-fade-in text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#FFA686]/20 text-[#63474D] flex items-center justify-center mx-auto">
          <Store className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h3 className="font-serif font-bold text-xl text-[#2D1F23]">Exhibitor Sign In Required</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            To submit a booth application for <strong className="text-[#2D1F23]">&ldquo;{call.eventTitle}&rdquo;</strong>, please sign in or register with an Exhibitor account.
          </p>
          <div className="p-3 bg-[#FAF7F5] rounded-xl text-[11px] text-[#2D1F23]/80 border border-[#E8DDD7] text-left flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Browsing opportunities is always free. Registering lets you manage your booth showcase profile, track application review, and log visitors.
            </span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <button type="button" onClick={onClose} className="w-full py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer">
            Keep Browsing
          </button>
          <Button variant="primary" size="sm" className="w-full py-2.5 font-bold" onClick={() => onSignIn(call.eventId)} icon={<LogIn className="w-3.5 h-3.5" />}>
            Sign In / Register
          </Button>
        </div>
      </div>
    </div>
  );
};
