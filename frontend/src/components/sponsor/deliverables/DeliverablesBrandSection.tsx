import React from 'react';
import { Globe, Link as LinkIcon } from 'lucide-react';
import type { DeliverableFormState } from './useSponsorDeliverables';

interface DeliverablesBrandSectionProps {
  form: DeliverableFormState;
  setForm: React.Dispatch<React.SetStateAction<DeliverableFormState>>;
}

export const DeliverablesBrandSection: React.FC<DeliverablesBrandSectionProps> = ({
  form,
  setForm,
}) => (
  <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5 shadow-xs">
    <div className="pb-3 border-b border-stone-200">
      <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2D1F23]">
        1. Brand Visual Identity & Media Kit
      </h2>
      <p className="text-xs text-gray-500 mt-1">
        High-resolution vectors and brand colors for event displays, web listings, and printed badges.
      </p>
    </div>

    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
          Company / Brand Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          required
          value={form.companyName}
          onChange={(e) => setForm({ ...form, companyName: e.target.value })}
          placeholder="e.g. Telebirr / Chapa Technologies"
          className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] focus:ring-2 focus:ring-[#63474D]/20 outline-none text-sm bg-white"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-gray-400" />
          Corporate Website
        </label>
        <input
          type="url"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
          placeholder="https://yourcompany.com"
          className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] focus:ring-2 focus:ring-[#63474D]/20 outline-none text-sm bg-white"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
          Official Brand Tagline
        </label>
        <input
          type="text"
          value={form.tagline}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
          placeholder="e.g. Empowering Next-Gen Ethiopian Innovation"
          className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] focus:ring-2 focus:ring-[#63474D]/20 outline-none text-sm bg-white"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
            Primary Brand Color HEX
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form.primaryColor}
              onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
              className="w-10 h-10 rounded-lg cursor-pointer border border-stone-300"
            />
            <input
              type="text"
              value={form.primaryColor}
              onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
              className="flex-1 px-4 py-2 rounded-xl border border-stone-300 text-sm font-mono bg-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
            Secondary Accent Color HEX
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form.secondaryColor}
              onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
              className="w-10 h-10 rounded-lg cursor-pointer border border-stone-300"
            />
            <input
              type="text"
              value={form.secondaryColor}
              onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
              className="flex-1 px-4 py-2 rounded-xl border border-stone-300 text-sm font-mono bg-white"
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
          <LinkIcon className="w-3.5 h-3.5 text-gray-400" />
          Press Kit / High-Res Vector Logos URL (Google Drive / Dropbox)
        </label>
        <input
          type="url"
          value={form.mediaKitUrl}
          onChange={(e) => setForm({ ...form, mediaKitUrl: e.target.value })}
          placeholder="https://drive.google.com/your-brand-assets"
          className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] focus:ring-2 focus:ring-[#63474D]/20 outline-none text-sm bg-white"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
          Short Company Boilerplate / About
        </label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="Official company description for event handbooks and partner banners..."
          className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] focus:ring-2 focus:ring-[#63474D]/20 outline-none text-sm bg-white"
        />
      </div>
    </div>
  </div>
);
