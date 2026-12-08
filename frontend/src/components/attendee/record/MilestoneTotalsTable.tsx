import React from 'react';
import { Award, CheckCircle2 } from 'lucide-react';

interface UserStats {
  meetupsCount: number;
  workshopsCount: number;
  hackathonsCount: number;
  totalEventsAttended: number;
}

interface Props {
  stats: UserStats;
}

export const MilestoneTotalsTable: React.FC<Props> = ({ stats }) => {
  const milestoneSummary = [
    {
      category: 'Hackathons & Prototypes',
      glyph: '🏆',
      count: stats.hackathonsCount,
      unit: 'Hackathons Completed',
      tier: 'Winner & Participant Tier',
      issuers: 'GDG Addis, ALX Tech Community',
      proof: 'Verified Digital Badges',
    },
    {
      category: 'Hands-On Technical Workshops',
      glyph: '🎟️',
      count: stats.workshopsCount,
      unit: 'Lab Certifications',
      tier: '100% Practical Attendance',
      issuers: 'Bole Innovation Hub, React Ethiopia',
      proof: 'Verifiable Lab Passes',
    },
    {
      category: 'Community Meetups & Evenings',
      glyph: '🎫',
      count: stats.meetupsCount,
      unit: 'Evenings Attended',
      tier: 'Verified Door Check-ins',
      issuers: 'Addis Tech Builders, AI Addis',
      proof: 'Turnout Timestamp Proof',
    },
    {
      category: 'Cumulative Ecosystem Participation',
      glyph: '🎖️',
      count: stats.totalEventsAttended,
      unit: 'Total Verified Gatherings',
      tier: 'Top 5% Ecosystem Turnout',
      issuers: 'Sheeba Event Infrastructure',
      proof: 'Verified Event Portfolio',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-bold text-sheeba-dark flex items-center gap-2">
          <Award className="w-5 h-5 text-sheeba-purple" />
          Milestone Totals & Category Breakdown
        </h2>
        <span className="text-xs font-semibold text-gray-400">
          {stats.totalEventsAttended} Total Verified Check-ins
        </span>
      </div>

      <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fcfafc] border-b border-gray-200 text-gray-700 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4 sm:px-5">Category & Milestone</th>
                <th className="py-3.5 px-4 text-center">Total Count</th>
                <th className="py-3.5 px-4">Verification Level</th>
                <th className="py-3.5 px-4">Primary Issuing Authorities</th>
                <th className="py-3.5 px-4 text-right">Credential Proof</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-sans">
              {milestoneSummary.map((item, idx) => (
                <tr key={idx} className="hover:bg-gray-50/70 transition-colors">
                  <td className="py-4 px-4 sm:px-5">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl select-none">{item.glyph}</span>
                      <div>
                        <p className="font-serif font-bold text-sm text-sheeba-dark">{item.category}</p>
                        <p className="text-[11px] text-gray-500 font-light">{item.unit}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-serif font-bold text-lg text-sheeba-purple">{item.count}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1b4332]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2A7B5F]" />
                      {item.tier}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-gray-600 font-light">{item.issuers}</td>
                  <td className="py-4 px-4 text-right">
                    <span className="text-sheeba-dark font-medium font-mono text-[11px]">{item.proof}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
