import React from 'react';
import { Calendar, Clock, MapPin, Tag } from 'lucide-react';
import type { EventType } from '../../../types/event';
import { getCalendarTile } from '../../../utils/date';
import type { EditEventFormState } from './useEditEventForm';

interface EditEventBasicFieldsProps {
  formData: EditEventFormState;
  setFormData: React.Dispatch<React.SetStateAction<EditEventFormState>>;
}

export const EditEventBasicFields: React.FC<EditEventBasicFieldsProps> = ({ formData, setFormData }) => (
  <>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="sm:col-span-2 space-y-1.5">
        <label className="block text-xs font-bold text-[#2D1F23]">Event Title <span className="text-red-600">*</span></label>
        <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. STRIDE ETHIOPIA 2.0 SUMMIT" className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
      </div>
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#2D1F23]">Event Type <span className="text-red-600">*</span></label>
        <div className="relative">
          <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value as EventType })} className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] appearance-none cursor-pointer">
            <option value="summit">Summit</option><option value="workshop">Workshop</option><option value="meetup">Meetup</option>
            <option value="hackathon">Hackathon</option><option value="conference">Conference</option><option value="other">Other (Custom Type)</option>
          </select>
          <Tag className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-3 pointer-events-none" />
        </div>
      </div>
      {formData.type === 'other' && (
        <div className="sm:col-span-3 space-y-1.5 animate-fade-in">
          <label className="block text-xs font-bold text-[#2D1F23]">Custom Event Type Name <span className="text-red-600">*</span></label>
          <input type="text" required value={formData.customType} onChange={(e) => setFormData({ ...formData, customType: e.target.value })} placeholder="e.g. Expo, Festival, Gala, Forum" className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
      )}
    </div>

    <div className="p-4 bg-[#FAF7F5] rounded-2xl border border-gray-200/70 space-y-3">
      <span className="text-xs font-bold text-[#63474D] uppercase tracking-wider block flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Date & Time Schedule</span>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="block text-[11px] font-bold text-[#2D1F23]">Event Date <span className="text-red-600">*</span></label>
          <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
          {formData.date && <p className="text-[10.5px] font-semibold text-[#63474D] flex items-center gap-1 mt-1"><span>🗓️ {getCalendarTile(formData.date).weekday}, {getCalendarTile(formData.date).fullDate}</span></p>}
        </div>
        <div className="space-y-1">
          <label className="block text-[11px] font-bold text-[#2D1F23] flex items-center gap-1"><Clock className="w-3 h-3 text-[#AA767C]" /> Start Time</label>
          <input type="text" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} placeholder="09:00 AM" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
        <div className="space-y-1">
          <label className="block text-[11px] font-bold text-[#2D1F23] flex items-center gap-1"><Clock className="w-3 h-3 text-[#AA767C]" /> End Time</label>
          <input type="text" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} placeholder="05:00 PM" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#2D1F23] flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#63474D]" />City / Location Address <span className="text-red-600">*</span></label>
        <input type="text" required value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="e.g. Addis Ababa, Ethiopia" className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
      </div>
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#2D1F23]">Venue / Hall / Building Name</label>
        <input type="text" value={formData.venueName} onChange={(e) => setFormData({ ...formData, venueName: e.target.value })} placeholder="e.g. Ministry of Innovation and Technology" className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
      </div>
    </div>

    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-[#2D1F23]">About Event (Description Paragraph) <span className="text-red-600">*</span></label>
      <textarea rows={4} required value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Provide event overview, topics, objectives, and details for prospective attendees..." className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] leading-relaxed resize-y" />
    </div>
  </>
);
