import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import type { ISponsorshipApplication } from '../../../types/sponsorship';
import { sponsorExpressInterestSchema, validateForm } from '../../../schemas';

export const formatExternalLink = (url?: string) => {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('@')) return `https://t.me/${trimmed.substring(1)}`;
  return `https://${trimmed}`;
};

export const useSponsorApplicationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = (user?.role as string)?.toUpperCase() === 'ADMIN';

  const [application, setApplication] = useState<ISponsorshipApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedPackage, setSelectedPackage] = useState<string>('');
  const [pledgedAmount, setPledgedAmount] = useState<number | undefined>(undefined);
  const [activeAction, setActiveAction] = useState<'INTERESTED' | 'DECLINED' | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showAdminTakeDownModal, setShowAdminTakeDownModal] = useState(false);
  const [takingDown, setTakingDown] = useState(false);

  useEffect(() => {
    const fetchApplication = async () => {
      if (!id) return;
      try {
        setLoading(true);
        setErrorMsg(null);
        const data = await api.sponsorship.getApplication(id);
        if (data) {
          setApplication(data);
          if (data.packages && data.packages.length > 0) {
            setSelectedPackage(data.packages[0].name);
            setPledgedAmount(data.packages[0].amount);
          } else {
            setPledgedAmount(data.funding_goal);
          }
        } else {
          setErrorMsg('Sponsorship application pitch not found.');
        }
      } catch (err: any) {
        console.error('Failed to load application details', err);
        setErrorMsg(err.message || 'Unable to retrieve event pitch details.');
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id]);

  const handleAdminTakeDown = async () => {
    if (!application) return;
    try {
      setTakingDown(true);
      await api.admin.takeDownSponsorshipPitch(application.id);
      setShowAdminTakeDownModal(false);
      navigate('/sponsor');
    } catch (err: any) {
      alert(err.message || 'Failed to take down sponsorship pitch.');
    } finally {
      setTakingDown(false);
    }
  };

  const handleExpressInterestOrDecline = async (status: 'INTERESTED' | 'DECLINED') => {
    if (!application) return;
    const validation = validateForm(sponsorExpressInterestSchema, {
      applicationId: application.id,
      status,
      package_name: selectedPackage || undefined,
      pledged_amount: pledgedAmount !== undefined ? pledgedAmount : undefined,
    });
    if (!validation.success) {
      setFeedbackMessage({ type: 'error', text: Object.values(validation.errors || {})[0] || 'Invalid deal parameters.' });
      return;
    }

    try {
      setActiveAction(status);
      setFeedbackMessage(null);
      await api.sponsorship.expressInterestOrDecline({
        applicationId: application.id,
        status,
        package_name: selectedPackage,
        pledged_amount: pledgedAmount,
      });
      setApplication({ ...application, user_deal_status: status });
      setTimeout(() => navigate(status === 'INTERESTED' ? '/sponsor/events' : '/sponsor/deals'), 800);
    } catch (err: any) {
      console.error('Failed to express interest or decline:', err);
      const isConstraintErr = err.message?.includes('constraint') || err.message?.includes('ON CONFLICT') || err.message?.includes('specification');
      setFeedbackMessage({
        type: 'error',
        text: isConstraintErr ? 'Unable to record your interest. Please refresh and try again.' : err.message || 'Failed to update deal status.',
      });
    } finally {
      setActiveAction(null);
    }
  };

  const resolvedSocials = useMemo(() => {
    if (!application) return {};
    if (application.socials && Object.keys(application.socials).length > 0) return application.socials;
    try {
      const stored =
        (application.organizer_id && localStorage.getItem(`sheeba_organizer_socials_${application.organizer_id}`)) ||
        localStorage.getItem('sheeba_organizer_socials');
      if (stored) return JSON.parse(stored);
    } catch { /* ignore */ }
    return {};
  }, [application]);

  return {
    isAdmin, application, loading, errorMsg, selectedPackage, setSelectedPackage,
    pledgedAmount, setPledgedAmount, activeAction, feedbackMessage,
    showAdminTakeDownModal, setShowAdminTakeDownModal, takingDown,
    resolvedSocials, handleAdminTakeDown, handleExpressInterestOrDecline,
  };
};
