import React from 'react';
import { formatPhoneInput } from '../../../utils/phone';
import type { DeliverableFormState } from './useSponsorDeliverables';

interface DeliverablesLogisticsAndRepSectionProps {
  form: DeliverableFormState;
  setForm: React.Dispatch<React.SetStateAction<DeliverableFormState>>;
}

export const DeliverablesLogisticsAndRepSection: React.FC<
  DeliverablesLogisticsAndRepSectionProps
> = ({ form, setForm }) => (
  <>
    <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5 shadow-xs">
      <div className="pb-3 border-b border-stone-200">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2D1F23]">
          2. On-Site Booth & Event Logistics Preferences
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Specify your company's space and technical requirements for physical events you sponsor.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
            Booth Space Preference
          </label>
          <input
            type="text"
            value={form.boothPreference}
            onChange={(e) => setForm({ ...form, boothPreference: e.target.value })}
            placeholder="e.g. Standard 3x3m Corner Exhibition Booth"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] outline-none text-sm bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
            Expected Ticket Passes / Badges
          </label>
          <input
            type="text"
            value={form.ticketVouchersNeeded}
            onChange={(e) => setForm({ ...form, ticketVouchersNeeded: e.target.value })}
            placeholder="e.g. 5 VIP Passes + 10 Standard Attendee Badges"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] outline-none text-sm bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
            Power & AV Specifications
          </label>
          <textarea
            rows={2}
            value={form.avRequirements}
            onChange={(e) => setForm({ ...form, avRequirements: e.target.value })}
            placeholder="e.g. 1x 55-inch LED Display screen, 2x Roll-up Banner stands, 1x 220V power strip"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] outline-none text-sm bg-white"
          />
        </div>
      </div>
    </div>

    <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5 shadow-xs">
      <div className="pb-3 border-b border-stone-200">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2D1F23]">
          3. Authorized Representative Contact Info
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          The primary contact person organizers will communicate with regarding sponsorships and event day coordination.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
            Representative Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.repName}
            onChange={(e) => setForm({ ...form, repName: e.target.value })}
            placeholder="e.g. Dawit Haile"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] outline-none text-sm bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
            Job Title / Corporate Role <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.repTitle}
            onChange={(e) => setForm({ ...form, repTitle: e.target.value })}
            placeholder="e.g. Head of Brand Sponsorships & Public Relations"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] outline-none text-sm bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
            Direct Contact Phone <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            required
            maxLength={10}
            value={form.repPhone}
            onChange={(e) => setForm({ ...form, repPhone: formatPhoneInput(e.target.value) })}
            placeholder="0912345678"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] outline-none text-sm bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
            Official Work Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            required
            value={form.repEmail}
            onChange={(e) => setForm({ ...form, repEmail: e.target.value })}
            placeholder="partnerships@company.com"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#63474D] outline-none text-sm bg-white"
          />
        </div>
      </div>
    </div>
  </>
);
