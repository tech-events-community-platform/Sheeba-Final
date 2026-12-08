import { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../../services/api';
import type { IExhibitorBooth } from '../../../types/exhibitor';
import { isEventUpcoming } from './boothCsvHelper';

export const useExhibitorBooths = (onOpenPayBooth: (booth: IExhibitorBooth) => void) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [booths, setBooths] = useState<IExhibitorBooth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<'dealt' | 'awaiting' | 'rejected'>('dealt');
  const [timeFilter, setTimeFilter] = useState<'upcoming' | 'past'>('upcoming');
  const [selectedBoothId, setSelectedBoothId] = useState<string | null>(null);
  const [expandedBoothIds, setExpandedBoothIds] = useState<Record<string, boolean>>({});

  const toggleBoothExpand = (boothId: string) => {
    setExpandedBoothIds((prev) => ({ ...prev, [boothId]: !prev[boothId] }));
  };

  const fetchBooths = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setBooths(await api.exhibitors.getMyBooths());
    } catch (err: any) {
      setError(err.message || 'Failed to load your booth applications and bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBooths();
  }, [fetchBooths]);

  useEffect(() => {
    if (!loading && booths.length > 0) {
      const payBoothId = searchParams.get('payBoothId');
      if (payBoothId) {
        const target = booths.find((b) => b.id === payBoothId);
        if (target && target.status === 'accepted_awaiting_payment') {
          onOpenPayBooth(target);
          setSelectedBoothId(target.id);
          setFilterTab('dealt');
        }
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('payBoothId');
        setSearchParams(nextParams, { replace: true });
      }
    }
  }, [loading, booths, searchParams, setSearchParams, onOpenPayBooth]);

  const dealtBooths = booths.filter((b) => b.status === 'confirmed' || b.status === 'accepted_awaiting_payment');
  const awaitingBooths = booths.filter((b) => b.status === 'pending');
  const rejectedBooths = booths.filter((b) => b.status === 'rejected' || b.status === 'cancelled');

  const currentCategoryBooths =
    filterTab === 'dealt' ? dealtBooths : filterTab === 'awaiting' ? awaitingBooths : rejectedBooths;

  const upcomingCount = currentCategoryBooths.filter((b) => isEventUpcoming(b.eventDate)).length;
  const pastCount = currentCategoryBooths.filter((b) => !isEventUpcoming(b.eventDate)).length;
  const displayedBooths = currentCategoryBooths.filter((b) =>
    timeFilter === 'upcoming' ? isEventUpcoming(b.eventDate) : !isEventUpcoming(b.eventDate)
  );
  const selectedBooth = selectedBoothId ? booths.find((b) => b.id === selectedBoothId) || null : null;

  return {
    booths, loading, error, filterTab, setFilterTab, timeFilter, setTimeFilter, selectedBoothId,
    setSelectedBoothId, expandedBoothIds, toggleBoothExpand, fetchBooths,
    dealtCount: dealtBooths.length, awaitingCount: awaitingBooths.length, rejectedCount: rejectedBooths.length,
    upcomingCount, pastCount, displayedBooths, selectedBooth,
  };
};
