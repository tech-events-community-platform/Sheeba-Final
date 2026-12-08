import { useState, useEffect, useCallback } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import type { RegistrationQuestion } from '../../../types/event';
import type { IExhibitorBooth } from '../../../types/exhibitor';

export const useExhibitorExplore = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [calls, setCalls] = useState<any[]>([]);
  const [myBooths, setMyBooths] = useState<IExhibitorBooth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [applyingCall, setApplyingCall] = useState<any | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<any | null>(null);
  const [submittedAppSummary, setSubmittedAppSummary] = useState<any | null>(null);

  const [spaceRequested, setSpaceRequested] = useState<number>(2);
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('Tech');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [showcaseDescription, setShowcaseDescription] = useState('');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const fetchCalls = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, userBooths] = await Promise.all([
        api.exhibitors.exploreOpenCalls({
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          search: search.trim() || undefined,
        }),
        user ? api.exhibitors.getMyBooths().catch(() => []) : Promise.resolve([]),
      ]);
      setCalls(data || []);
      setMyBooths(userBooths || []);
    } catch (err: any) {
      console.error('Failed to load open exhibitor calls:', err);
      setError(err?.message || 'Unable to load exhibitor opportunities. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search, user]);

  useEffect(() => {
    fetchCalls();
  }, [selectedCategory, user]);

  const handleClearFilters = () => {
    setSearch('');
    setSelectedCategory('all');
  };

  const handleOpenApplyModal = useCallback(
    (call: any) => {
      if (!user) {
        setShowAuthModal(call);
        return;
      }
      setApplyingCall(call);
      setSpaceRequested(call.pricingMode === 'fixed' ? 4 : 2);
      setBusinessName(user?.companyName || user?.organization || user?.name || '');
      if (user?.industryCategory) setCategory(user.industryCategory);
      setContactName(user?.name || '');
      setContactEmail(user?.email || '');
      setContactPhone(user?.companyPhone || user?.phone || '');
      setShowcaseDescription(user?.bio || '');
      setSpecialRequirements('');
      setQuestionAnswers({});
      setModalError(null);
    },
    [user]
  );

  useEffect(() => {
    if (loading || calls.length === 0) return;
    const applyEventId = searchParams.get('applyEventId') || (location.state as any)?.applyEventId;
    if (applyEventId) {
      const matched = calls.find((c) => c.eventId === applyEventId || c.id === applyEventId);
      if (matched && user) handleOpenApplyModal(matched);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('applyEventId');
      setSearchParams(nextParams, { replace: true });
    }
  }, [loading, calls, user]);

  const isFixedPricing = applyingCall?.pricingMode === 'fixed';
  const calculatedTotalAmount = applyingCall
    ? isFixedPricing
      ? applyingCall.finalFixedFee || 0
      : Math.round((applyingCall.finalPricePerSqm || 0) * spaceRequested)
    : 0;

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingCall) return;

    if (applyingCall.customQuestions && applyingCall.customQuestions.length > 0) {
      for (const q of applyingCall.customQuestions as RegistrationQuestion[]) {
        const isReq = q.isRequired ?? (q as any).required;
        const qText = q.questionText || (q as any).question || 'Question';
        if (isReq) {
          const ans = questionAnswers[q.id];
          if (ans === undefined || ans === null || String(ans).trim() === '') {
            setModalError(`Please answer the required question: "${qText}"`);
            return;
          }
        }
      }
    }

    setIsSubmitting(true);
    setModalError(null);
    try {
      await api.exhibitors.apply(applyingCall.eventId, {
        businessName, category, contactName, contactEmail, contactPhone, showcaseDescription,
        specialRequirements: specialRequirements.trim() || undefined,
        spaceSqm: spaceRequested,
        pricingMode: applyingCall.pricingMode || 'per_sqm',
        questionAnswers: Object.keys(questionAnswers).length > 0 ? questionAnswers : undefined,
        logoUrl: user?.avatarUrl || undefined,
      });

      setSubmittedAppSummary({
        eventTitle: applyingCall.eventTitle,
        businessName,
        spaceRequested,
        pricingMode: applyingCall.pricingMode || 'per_sqm',
        totalEstimatedAmount: calculatedTotalAmount,
      });
      setApplyingCall(null);
      fetchCalls();
    } catch (err: any) {
      setModalError(err.message || 'Failed to submit exhibitor application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    user, calls, myBooths, loading, error, search, setSearch, selectedCategory, setSelectedCategory,
    applyingCall, setApplyingCall, showAuthModal, setShowAuthModal, submittedAppSummary,
    setSubmittedAppSummary, spaceRequested, setSpaceRequested, businessName, setBusinessName,
    category, setCategory, contactName, setContactName, contactEmail, setContactEmail,
    contactPhone, setContactPhone, showcaseDescription, setShowcaseDescription, specialRequirements,
    setSpecialRequirements, questionAnswers, setQuestionAnswers, isSubmitting, modalError,
    successToast, setSuccessToast, isFixedPricing, calculatedTotalAmount,
    fetchCalls, handleClearFilters, handleOpenApplyModal, handleSubmitApplication,
  };
};
