import { useEffect, useMemo, useState } from 'react';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import { sponsorExploreFilterSchema, validateForm } from '../../../schemas';
import type { ISponsorshipApplication } from '../../../types/sponsorship';

export const SPONSOR_EXPLORE_CATEGORIES = [
  'All Categories',
  'Technology & AI',
  'Finance & Fintech',
  'Startup & Entrepreneurship',
  'Creative & Media',
  'Education & Youth',
  'Health & Wellness',
  'Cultural & Arts',
];

export function useSponsorExplore() {
  const { user } = useAuth();
  const isAdmin = (user?.role as string)?.toUpperCase() === 'ADMIN';

  const [allApplications, setAllApplications] = useState<ISponsorshipApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [pitchToTakeDown, setPitchToTakeDown] = useState<ISponsorshipApplication | null>(null);
  const [takingDown, setTakingDown] = useState(false);

  const loadApplications = async (query = searchQuery, isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const params: any = {};
      if (query.trim()) params.search = query.trim();
      if (isManualRefresh) {
        params.refresh = true;
        params.skipCache = true;
      }

      const validation = validateForm(sponsorExploreFilterSchema, { search: params.search });
      if (!validation.success) {
        console.warn('Invalid explore filter params:', validation.errors);
        return;
      }

      const data = await api.sponsorship.exploreApplications(params);
      setAllApplications(data || []);
      if (isManualRefresh) {
        setFeedbackMessage('Marketplace refreshed with latest proposals.');
        setTimeout(() => setFeedbackMessage(null), 3500);
      }
    } catch (err: any) {
      console.error('Failed to load marketplace applications', err);
      setAllApplications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadApplications(searchQuery);
  };

  const handleConfirmTakeDown = async () => {
    if (!pitchToTakeDown) return;
    try {
      setTakingDown(true);
      await api.admin.takeDownSponsorshipPitch(pitchToTakeDown.id);
      setAllApplications((prev) => prev.filter((p) => p.id !== pitchToTakeDown.id));
      setFeedbackMessage(
        `Sponsorship pitch "${pitchToTakeDown.event_title}" was successfully taken down.`
      );
      setPitchToTakeDown(null);
      setTimeout(() => setFeedbackMessage(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to take down sponsorship pitch.');
    } finally {
      setTakingDown(false);
    }
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      'All Categories': allApplications.length,
    };
    SPONSOR_EXPLORE_CATEGORIES.forEach((cat) => {
      if (cat !== 'All Categories') {
        counts[cat] = allApplications.filter(
          (app) => app.category?.trim().toLowerCase() === cat.trim().toLowerCase()
        ).length;
      }
    });
    return counts;
  }, [allApplications]);

  const displayedApplications = useMemo(() => {
    if (selectedCategory === 'All Categories') return allApplications;
    return allApplications.filter(
      (app) => app.category?.trim().toLowerCase() === selectedCategory.trim().toLowerCase()
    );
  }, [allApplications, selectedCategory]);

  return {
    isAdmin,
    loading,
    refreshing,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    feedbackMessage,
    setFeedbackMessage,
    pitchToTakeDown,
    setPitchToTakeDown,
    takingDown,
    categoryCounts,
    displayedApplications,
    loadApplications,
    handleSearch,
    handleConfirmTakeDown,
  };
}
