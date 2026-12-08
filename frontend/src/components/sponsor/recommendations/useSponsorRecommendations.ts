import { useEffect, useState } from 'react';
import { Briefcase, Lightbulb, TrendingUp, Users } from 'lucide-react';
import { api } from '../../../services/api';
import type {
  ScoredEventRecommendation,
  SponsorPreferences,
  SponsorRecommendationsResponse,
} from '../../../types/matching';

export const AVAILABLE_OBJECTIVES = [
  { id: 'talent_recruitment', label: 'Technical Talent Recruitment', icon: Users },
  { id: 'startup_discovery', label: 'Startup & Innovation Discovery', icon: Lightbulb },
  { id: 'brand_awareness', label: 'Brand Visibility & Exposure', icon: TrendingUp },
  { id: 'community_impact', label: 'Community Development & CSR', icon: Briefcase },
];

export const COMMON_INTERESTS = [
  'Technology & AI',
  'Software Engineering',
  'Cloud Infrastructure',
  'Fintech & Financial Services',
  'Startup & Entrepreneurship',
  'Education & Youth Skills',
  'Creative & Media',
  'Health & Wellness',
];

export const COMMON_SKILLS = [
  'Software Engineer',
  'AI / Machine Learning',
  'TypeScript',
  'Python',
  'DevOps',
  'Frontend Developer',
  'Founder / Entrepreneur',
  'UI/UX Designer',
  'Data Analyst',
  'Student / Graduate',
];

export const EVENT_TYPES = ['hackathon', 'workshop', 'meetup', 'summit'];

export function togglePreferenceArrayItem(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

export function useSponsorRecommendations() {
  const [recommendations, setRecommendations] = useState<ScoredEventRecommendation[]>([]);
  const [_preferences, setPreferences] = useState<SponsorPreferences | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [tuningPrefs, setTuningPrefs] = useState<SponsorPreferences>({
    targetInterests: [],
    targetSkills: [],
    sponsorshipObjectives: ['talent_recruitment'],
    preferredEventTypes: [],
    preferredLocations: [],
  });

  const [expandedBreakdowns, setExpandedBreakdowns] = useState<Record<string, boolean>>({});
  const [selectedObjectiveFilter, setSelectedObjectiveFilter] = useState<string>('all');

  const fetchRecommendations = async (overrideObjective?: string) => {
    try {
      setLoading(true);
      setError(null);

      const params: { limit: number; objective?: string } = { limit: 10 };
      if (overrideObjective && overrideObjective !== 'all') {
        params.objective = overrideObjective;
      }

      const res: SponsorRecommendationsResponse = await api.sponsorship.getRecommendations(params);
      setRecommendations(res.matches || []);
      if (res.preferences) {
        setPreferences(res.preferences);
        setTuningPrefs(res.preferences);
      }
    } catch (err: any) {
      console.error('Failed to load sponsor recommendations:', err);
      setError(err?.message || 'Unable to generate personalized event recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleObjectiveTabChange = (objId: string) => {
    setSelectedObjectiveFilter(objId);
    fetchRecommendations(objId);
  };

  const toggleBreakdown = (eventId: string) => {
    setExpandedBreakdowns((prev) => ({ ...prev, [eventId]: !prev[eventId] }));
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingPrefs(true);
      const updated = await api.sponsorship.updatePreferences(tuningPrefs);
      setPreferences(updated.preferences || (updated as any));
      setIsModalOpen(false);
      await fetchRecommendations(selectedObjectiveFilter);
    } catch (err: any) {
      console.error('Failed to update sponsor preferences:', err);
      alert('Failed to save preferences. Please try again.');
    } finally {
      setSavingPrefs(false);
    }
  };

  return {
    recommendations,
    loading,
    error,
    isModalOpen,
    setIsModalOpen,
    savingPrefs,
    tuningPrefs,
    setTuningPrefs,
    expandedBreakdowns,
    selectedObjectiveFilter,
    fetchRecommendations,
    handleObjectiveTabChange,
    toggleBreakdown,
    handleSavePreferences,
  };
}
