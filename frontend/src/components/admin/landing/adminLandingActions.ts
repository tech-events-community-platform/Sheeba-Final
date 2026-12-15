import type {
  LandingAdminState,
  LandingPageContent,
  LandingPageVersionRecord,
  LandingVersionsResponse,
  PublishLandingPayload,
  RestoreLandingVersionPayload,
  RestoreOriginalLandingPayload,
  SaveLandingDraftPayload,
} from '../../../types/landing';
import {
  extractApiErrorMessage,
  isStaleDraftConflictError,
  validateLandingContentDraft,
} from './landingEditorUtils';

export interface AdminLandingApiClient {
  getLandingState: () => Promise<LandingAdminState>;
  saveLandingDraft: (payload: SaveLandingDraftPayload) => Promise<LandingAdminState>;
  publishLanding: (payload?: PublishLandingPayload) => Promise<LandingAdminState>;
  restoreOriginalLanding: (payload?: RestoreOriginalLandingPayload) => Promise<LandingAdminState>;
  getLandingVersions: (params?: { page?: number; limit?: number }) => Promise<LandingVersionsResponse>;
  restoreLandingVersion: (
    versionId: string,
    payload?: RestoreLandingVersionPayload
  ) => Promise<LandingAdminState>;
}

export interface WorkflowActionResult {
  ok: boolean;
  state?: LandingAdminState;
  errorMessage?: string;
  validationErrors?: string[];
  conflict?: boolean;
  blockedDuplicate?: boolean;
}

export function hasDraftChangedFromServer(
  draftContent: LandingPageContent,
  serverState: LandingAdminState | null
): boolean {
  if (!serverState) return false;
  return JSON.stringify(draftContent) !== JSON.stringify(serverState.draftContent);
}

export async function executeSaveDraftWorkflow(
  client: AdminLandingApiClient,
  draftContent: LandingPageContent,
  serverState: LandingAdminState | null
): Promise<WorkflowActionResult> {
  const validationErrors = validateLandingContentDraft(draftContent);
  if (validationErrors.length > 0) {
    return {
      ok: false,
      validationErrors,
      errorMessage: validationErrors[0],
    };
  }

  try {
    const nextState = await client.saveLandingDraft({
      content: draftContent,
      expectedUpdatedAt: serverState?.draftUpdatedAt,
    });
    return { ok: true, state: nextState };
  } catch (err: unknown) {
    if (isStaleDraftConflictError(err)) {
      return {
        ok: false,
        conflict: true,
        errorMessage: extractApiErrorMessage(
          err,
          'Another administrator updated the draft. Reload the latest version before saving.'
        ),
      };
    }
    return {
      ok: false,
      errorMessage: extractApiErrorMessage(err, 'Failed to save draft.'),
    };
  }
}

export async function executePublishWorkflow(
  client: AdminLandingApiClient,
  draftContent: LandingPageContent,
  serverState: LandingAdminState | null,
  changeSummary?: string
): Promise<WorkflowActionResult> {
  let activeState = serverState;

  if (hasDraftChangedFromServer(draftContent, serverState)) {
    const saveResult = await executeSaveDraftWorkflow(client, draftContent, serverState);
    if (!saveResult.ok || !saveResult.state) {
      return saveResult;
    }
    activeState = saveResult.state;
  }

  try {
    const publishedState = await client.publishLanding({
      changeSummary,
      expectedUpdatedAt: activeState?.draftUpdatedAt,
    });
    return { ok: true, state: publishedState };
  } catch (err: unknown) {
    if (isStaleDraftConflictError(err)) {
      return {
        ok: false,
        conflict: true,
        state: activeState ?? undefined,
        errorMessage: extractApiErrorMessage(
          err,
          'Draft changed on the server before publishing. Reload latest state and retry.'
        ),
      };
    }
    return {
      ok: false,
      state: activeState ?? undefined,
      errorMessage: extractApiErrorMessage(err, 'Failed to publish landing page.'),
    };
  }
}

export async function executeRestoreOriginalWorkflow(
  client: AdminLandingApiClient,
  serverState: LandingAdminState | null,
  changeSummary?: string
): Promise<WorkflowActionResult> {
  try {
    const restoredState = await client.restoreOriginalLanding({
      changeSummary,
      expectedUpdatedAt: serverState?.draftUpdatedAt,
    });
    return { ok: true, state: restoredState };
  } catch (err: unknown) {
    if (isStaleDraftConflictError(err)) {
      return {
        ok: false,
        conflict: true,
        errorMessage: extractApiErrorMessage(
          err,
          'Another administrator modified the draft. Reload latest state before restoring.'
        ),
      };
    }
    return {
      ok: false,
      errorMessage: extractApiErrorMessage(err, 'Failed to restore original baseline content.'),
    };
  }
}

export async function executeRestoreVersionWorkflow(
  client: AdminLandingApiClient,
  versionId: string,
  serverState: LandingAdminState | null
): Promise<WorkflowActionResult> {
  try {
    const restoredState = await client.restoreLandingVersion(versionId, {
      expectedUpdatedAt: serverState?.draftUpdatedAt,
    });
    return { ok: true, state: restoredState };
  } catch (err: unknown) {
    if (isStaleDraftConflictError(err)) {
      return {
        ok: false,
        conflict: true,
        errorMessage: extractApiErrorMessage(
          err,
          'Another administrator modified the draft. Reload latest state before restoring this version.'
        ),
      };
    }
    return {
      ok: false,
      errorMessage: extractApiErrorMessage(err, 'Failed to restore selected historical version.'),
    };
  }
}

export function normalizeVersionsResponse(res: LandingVersionsResponse): {
  versions: LandingPageVersionRecord[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
} {
  return {
    versions: res.versions || [],
    pagination: res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 },
  };
}
