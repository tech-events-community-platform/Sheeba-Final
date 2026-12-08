import React from 'react';
import { Link } from 'react-router-dom';
import { Copy, Globe } from 'lucide-react';
import { Button } from '../../ui/Button';

interface CreateEventSuccessViewProps {
  createdEvent: any;
  copiedLink: boolean;
  onCopyShareLink: () => void;
}

export const CreateEventSuccessView: React.FC<CreateEventSuccessViewProps> = ({ createdEvent, copiedLink, onCopyShareLink }) => {
  const shareUrl = `${window.location.origin}/e/${createdEvent.shareLinkToken}`;
  return (
    <div className="max-w-xl mx-auto py-16 px-4 space-y-6 text-center animate-fade-in">
      <img src="/tick.webp" alt="Success" className="w-20 h-20 sm:w-24 sm:h-24 object-contain mx-auto" />
      <div className="space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-widest text-[#2A7B5F] block">Event Published</span>
        <h2 className="font-serif text-3xl font-extrabold text-[#2D1F23]">{createdEvent.title}</h2>
        <p className="text-xs text-[#756366] max-w-md mx-auto leading-relaxed">
          Your shareable registration link is live. Anyone with this link can register and answer your custom questions.
        </p>
        {createdEvent.isPublicized && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF4EF] text-[#2A7B5F] text-xs font-bold border border-[#2A7B5F]/20 mt-1">
            <Globe className="w-3.5 h-3.5" /><span>Publicized in Sheeba Discovery</span>
          </div>
        )}
      </div>

      <div className="space-y-2 text-left max-w-lg mx-auto pt-2">
        <label className="block text-xs font-bold text-[#2D1F23]">Shareable Registration Link</label>
        <div className="flex gap-2">
          <input type="text" readOnly value={shareUrl} className="flex-1 px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs font-mono text-[#63474D] focus:outline-none" />
          <Button type="button" variant="accent" size="sm" onClick={onCopyShareLink} icon={copiedLink ? <img src="/tick.webp" alt="Copied" className="w-4 h-4 object-contain" /> : <Copy className="w-4 h-4" />}>
            {copiedLink ? 'Copied' : 'Copy'}
          </Button>
        </div>
      </div>

      <div className="pt-3 max-w-xs mx-auto">
        <Link to="/organizer" className="block w-full"><Button fullWidth variant="primary">Return to Dashboard</Button></Link>
      </div>
    </div>
  );
};
