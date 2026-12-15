import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_LANDING_CONTENT } from '../../../config/landingDefaults';
import { api } from '../../../services/api';
import type {
  LandingAdminState,
  LandingPageContent,
  LandingPageVersionRecord,
} from '../../../types/landing';
import {
  executePublishWorkflow,
  executeRestoreOriginalWorkflow,
  executeRestoreVersionWorkflow,
  executeSaveDraftWorkflow,
  hasDraftChangedFromServer,
  normalizeVersionsResponse,
  type AdminLandingApiClient,
} from './adminLandingActions';
import { extractApiErrorMessage, validateLandingContentDraft } from './landingEditorUtils';

const CONFLICT_FALLBACK_MSG =
  'Draft was updated elsewhere since you loaded it. Your local edits are preserved—reload the latest server state before saving or publishing.';

export function useAdminLandingPage(client: AdminLandingApiClient = api.admin) {
  const [serverState, setServerState] = useState<LandingAdminState | null>(null);
  const [draftContent, setDraftContent] = useState<LandingPageContent>(DEFAULT_LANDING_CONTENT);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const [versions, setVersions] = useState<LandingPageVersionRecord[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [versionsPagination, setVersionsPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [conflictError, setConflictError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const clientRef = useRef(client);
  useEffect(() => {
    clientRef.current = client;
  }, [client]);

  const mutationInFlightRef = useRef(false);
  const stateRequestIdRef = useRef(0);
  const versionsRequestIdRef = useRef(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 5000);
  }, []);

  const fetchVersions = useCallback(
    async (page = 1, showSpinner = true) => {
      const reqId = ++versionsRequestIdRef.current;
      if (showSpinner) setVersionsLoading(true);
      try {
        const res = await clientRef.current.getLandingVersions({ page, limit: 10 });
        if (reqId !== versionsRequestIdRef.current) return;
        const normalized = normalizeVersionsResponse(res);
        setVersions(normalized.versions);
        setVersionsPagination(normalized.pagination);
      } catch (err: unknown) {
        if (reqId !== versionsRequestIdRef.current) return;
        showToast(extractApiErrorMessage(err, 'Failed to load version history.'), 'error');
      } finally {
        if (reqId === versionsRequestIdRef.current) setVersionsLoading(false);
      }
    },
    [showToast]
  );

  const fetchAdminState = useCallback(
    async (showSpinner = true) => {
      const reqId = ++stateRequestIdRef.current;
      if (showSpinner) setLoading(true);
      try {
        const state = await clientRef.current.getLandingState();
        if (reqId !== stateRequestIdRef.current) return;
        setLoadError(null);
        setServerState(state);
        setDraftContent(structuredClone(state.draftContent));
        setConflictError(null);
        setValidationErrors([]);
      } catch (err: unknown) {
        if (reqId !== stateRequestIdRef.current) return;
        const message = extractApiErrorMessage(err, 'Failed to load landing page configuration.');
        setLoadError(message);
        showToast(message, 'error');
      } finally {
        if (reqId === stateRequestIdRef.current) setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    let active = true;
    const initLoad = async () => {
      const stateReqId = ++stateRequestIdRef.current;
      const verReqId = ++versionsRequestIdRef.current;

      const [stateResult, verResult] = await Promise.allSettled([
        clientRef.current.getLandingState(),
        clientRef.current.getLandingVersions({ page: 1, limit: 10 }),
      ]);

      if (!active) return;

      if (stateReqId === stateRequestIdRef.current) {
        if (stateResult.status === 'fulfilled') {
          setLoadError(null);
          setServerState(stateResult.value);
          setDraftContent(structuredClone(stateResult.value.draftContent));
          setConflictError(null);
          setValidationErrors([]);
        } else {
          const message = extractApiErrorMessage(
            stateResult.reason,
            'Failed to load landing page configuration.'
          );
          setLoadError(message);
          showToast(message, 'error');
        }
        setLoading(false);
      }

      if (verReqId === versionsRequestIdRef.current) {
        if (verResult.status === 'fulfilled') {
          const normalized = normalizeVersionsResponse(verResult.value);
          setVersions(normalized.versions);
          setVersionsPagination(normalized.pagination);
        } else {
          showToast(extractApiErrorMessage(verResult.reason, 'Failed to load version history.'), 'error');
        }
        setVersionsLoading(false);
      }
    };

    initLoad();
    return () => {
      active = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [showToast]);

  const loadVersions = useCallback(
    async (page = 1) => {
      await fetchVersions(page, true);
    },
    [fetchVersions]
  );

  const updateDraftSection = useCallback(
    <K extends keyof LandingPageContent>(section: K, value: LandingPageContent[K]) => {
      setDraftContent((prev) => ({
        ...prev,
        [section]: value,
      }));
      setValidationErrors([]);
    },
    []
  );

  const hasLocalUnsavedEdits = useMemo(
    () => hasDraftChangedFromServer(draftContent, serverState),
    [draftContent, serverState]
  );

  const hasLiveDiff = useMemo(() => {
    if (!serverState) return false;
    return JSON.stringify(draftContent) !== JSON.stringify(serverState.publishedContent);
  }, [draftContent, serverState]);

  const liveValidationErrors = useMemo(() => validateLandingContentDraft(draftContent), [draftContent]);

  const saveDraft = useCallback(async () => {
    if (mutationInFlightRef.current || saving || publishing || restoring) return false;
    mutationInFlightRef.current = true;
    setSaving(true);
    setConflictError(null);
    try {
      const result = await executeSaveDraftWorkflow(clientRef.current, draftContent, serverState);
      if (!result.ok || !result.state) {
        if (result.validationErrors) setValidationErrors(result.validationErrors);
        if (result.conflict) setConflictError(result.errorMessage || CONFLICT_FALLBACK_MSG);
        showToast(result.errorMessage || 'Failed to save draft.', 'error');
        return false;
      }

      setServerState(result.state);
      setDraftContent(structuredClone(result.state.draftContent));
      setValidationErrors([]);
      showToast('Draft saved without affecting the live landing page.');
      return true;
    } finally {
      mutationInFlightRef.current = false;
      setSaving(false);
    }
  }, [draftContent, publishing, restoring, saving, serverState, showToast]);

  const publishDraft = useCallback(
    async (changeSummary?: string) => {
      if (mutationInFlightRef.current || publishing || saving || restoring) {
        return false;
      }
      mutationInFlightRef.current = true;
      setPublishing(true);
      setConflictError(null);
      try {
        const result = await executePublishWorkflow(
          clientRef.current,
          draftContent,
          serverState,
          changeSummary
        );
        if (result.state && !result.ok) {
          // If auto-save succeeded before publish failed, sync serverState timestamp
          setServerState(result.state);
        }
        if (!result.ok || !result.state) {
          if (result.validationErrors) setValidationErrors(result.validationErrors);
          if (result.conflict) setConflictError(result.errorMessage || CONFLICT_FALLBACK_MSG);
          showToast(result.errorMessage || 'Failed to publish changes.', 'error');
          return false;
        }

        setServerState(result.state);
        setDraftContent(structuredClone(result.state.draftContent));
        setValidationErrors([]);
        showToast(`Published version v${result.state.publishedVersionNumber} live.`);
        fetchVersions(1, true);
        return true;
      } finally {
        mutationInFlightRef.current = false;
        setPublishing(false);
      }
    },
    [draftContent, fetchVersions, publishing, restoring, saving, serverState, showToast]
  );

  const restoreOriginal = useCallback(
    async (changeSummary?: string) => {
      if (mutationInFlightRef.current || saving || publishing || restoring) return false;
      mutationInFlightRef.current = true;
      setRestoring(true);
      setConflictError(null);
      try {
        const result = await executeRestoreOriginalWorkflow(
          clientRef.current,
          serverState,
          changeSummary
        );
        if (!result.ok || !result.state) {
          if (result.conflict) setConflictError(result.errorMessage || CONFLICT_FALLBACK_MSG);
          showToast(result.errorMessage || 'Failed to restore original baseline.', 'error');
          return false;
        }

        setServerState(result.state);
        setDraftContent(structuredClone(result.state.draftContent));
        setValidationErrors([]);
        showToast('Original baseline loaded into draft only. Publish when ready to make it live.');
        return true;
      } finally {
        mutationInFlightRef.current = false;
        setRestoring(false);
      }
    },
    [publishing, restoring, saving, serverState, showToast]
  );

  const restoreVersion = useCallback(
    async (versionId: string) => {
      if (mutationInFlightRef.current || saving || publishing || restoring) return false;
      mutationInFlightRef.current = true;
      setRestoring(true);
      setConflictError(null);
      try {
        const result = await executeRestoreVersionWorkflow(clientRef.current, versionId, serverState);
        if (!result.ok || !result.state) {
          if (result.conflict) setConflictError(result.errorMessage || CONFLICT_FALLBACK_MSG);
          showToast(result.errorMessage || 'Failed to restore selected version.', 'error');
          return false;
        }

        setServerState(result.state);
        setDraftContent(structuredClone(result.state.draftContent));
        setValidationErrors([]);
        showToast('Selected version restored into draft only. Publish when ready to go live.');
        return true;
      } finally {
        mutationInFlightRef.current = false;
        setRestoring(false);
      }
    },
    [publishing, restoring, saving, serverState, showToast]
  );

  const reloadLatest = useCallback(async () => {
    await Promise.all([
      fetchAdminState(true),
      fetchVersions(versionsPagination.page, true),
    ]);
  }, [fetchAdminState, fetchVersions, versionsPagination.page]);

  return {
    serverState,
    draftContent,
    publishedContent: serverState?.publishedContent ?? DEFAULT_LANDING_CONTENT,
    baselineContent: serverState?.baselineContent ?? DEFAULT_LANDING_CONTENT,
    publishedVersionNumber: serverState?.publishedVersionNumber ?? 1,
    draftUpdatedAt: serverState?.draftUpdatedAt ?? null,
    publishedAt: serverState?.publishedAt ?? null,
    hasServerUnpublishedChanges: serverState?.hasUnpublishedChanges ?? false,
    hasLocalUnsavedEdits,
    hasLiveDiff,
    loading,
    loadError,
    saving,
    publishing,
    restoring,
    mutating: saving || publishing || restoring,
    conflictError,
    validationErrors,
    liveValidationErrors,
    versions,
    versionsLoading,
    versionsPagination,
    toastMsg,
    clearToast: () => setToastMsg(null),
    updateDraftSection,
    saveDraft,
    publishDraft,
    restoreOriginal,
    restoreVersion,
    loadVersions,
    reloadLatest,
  };
}
