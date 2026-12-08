import React from 'react';
import { Mail, Plus, RefreshCw, Send, Trash2, UserCheck } from 'lucide-react';
import { Button } from '../../ui/Button';

interface AssignScannersCardProps {
  newEmails: string[];
  isAssigning: boolean;
  onAddEmailRow: () => void;
  onUpdateEmail: (idx: number, val: string) => void;
  onRemoveEmailRow: (idx: number) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const AssignScannersCard: React.FC<AssignScannersCardProps> = ({
  newEmails, isAssigning, onAddEmailRow, onUpdateEmail, onRemoveEmailRow, onSubmit,
}) => (
  <div className="bg-white border border-[#E8DDD7] rounded-3xl p-6 sm:p-7 space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div>
        <h3 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2"><UserCheck className="w-4 h-4 text-[#63474D]" />Assign Gate Scanners</h3>
        <p className="text-xs text-[#756366] mt-0.5">Enter email addresses of volunteers or staff. New users will receive login credentials; existing users will receive a direct invitation.</p>
      </div>
      <button type="button" onClick={onAddEmailRow} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8DDD7] text-xs font-bold text-[#63474D] hover:bg-[#FAF7F5] transition cursor-pointer self-start sm:self-auto">
        <Plus className="w-3.5 h-3.5" />Add Another
      </button>
    </div>

    <form onSubmit={onSubmit} className="space-y-3 pt-2">
      <div className="space-y-2.5 max-w-xl">
        {newEmails.map((email, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Mail className="w-3.5 h-3.5 text-[#AA767C] absolute left-3 top-3" />
              <input type="email" value={email} onChange={(e) => onUpdateEmail(idx, e.target.value)} placeholder={`scanner${idx + 1}@example.com`} className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-[#2D1F23] focus:outline-none focus:border-[#63474D] focus:bg-white transition" />
            </div>
            {newEmails.length > 1 && (
              <button type="button" onClick={() => onRemoveEmailRow(idx)} className="p-2 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50 transition cursor-pointer" title="Remove email field"><Trash2 className="w-4 h-4" /></button>
            )}
          </div>
        ))}
      </div>
      <div className="pt-2 flex items-center gap-3">
        <Button type="submit" disabled={isAssigning} className="bg-[#63474D] text-white hover:bg-[#523A3F] text-xs font-bold py-2.5 px-6 rounded-xl flex items-center gap-2">
          {isAssigning ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" />Dispatching Invitations...</> : <><Send className="w-3.5 h-3.5" />Save & Send Invitations</>}
        </Button>
      </div>
    </form>
  </div>
);
