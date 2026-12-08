import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../services/api';
import type { ScannerStaffItem } from '../../../types/event';

export function useEventScanners(
  eventId: string,
  initialRequiresScanners: boolean,
  onScannersToggled?: (enabled: boolean) => void,
) {
  const [loading, setLoading] = useState(true);
  const [requiresScanners, setRequiresScanners] = useState<boolean>(initialRequiresScanners);
  const [scanners, setScanners] = useState<ScannerStaffItem[]>([]);
  const [newEmails, setNewEmails] = useState<string[]>(['']);
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [isDisableModalOpen, setIsDisableModalOpen] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadScanners = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.scanners.getEventScanners(eventId);
      setRequiresScanners(Boolean(data?.requiresScanners));
      setScanners(data?.scanners || []);
    } catch (err) { console.error('Failed to load event scanners:', err); }
    finally { setLoading(false); }
  }, [eventId]);

  useEffect(() => { loadScanners(); }, [loadScanners]);

  const executeToggle = async (targetState: boolean) => {
    setIsToggling(true); setAssignError(null);
    try {
      await api.scanners.toggleScanners(eventId, targetState);
      setRequiresScanners(targetState);
      onScannersToggled?.(targetState);
      setIsDisableModalOpen(false);
      if (!targetState) { setScanners([]); setActionSuccessMsg('Scanner access has been deactivated for all staff members.'); }
      else setActionSuccessMsg('Scanner functionality enabled. You can now assign staff members.');
    } catch (err: any) { setAssignError(err?.message || 'Failed to update scanner status.'); }
    finally { setIsToggling(false); }
  };

  const handleToggleClick = () => {
    if (requiresScanners && scanners.length > 0) setIsDisableModalOpen(true);
    else executeToggle(!requiresScanners);
  };

  const handleAssignScanners = async (e: React.FormEvent) => {
    e.preventDefault(); setAssignError(null); setActionSuccessMsg(null);
    const clean = newEmails.map((em) => em.trim().toLowerCase()).filter(Boolean);
    if (!clean.length) { setAssignError('Please enter at least one valid scanner email address.'); return; }
    if (new Set(clean).size !== clean.length) { setAssignError('Duplicate email addresses detected. Please enter unique emails.'); return; }
    const invalid = clean.find((em) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em));
    if (invalid) { setAssignError(`"${invalid}" is not a valid email address.`); return; }
    setIsAssigning(true);
    try {
      const res = await api.scanners.assignScanners(eventId, clean);
      setActionSuccessMsg(res.message || 'Scanners assigned and invitations dispatched!');
      setNewEmails(['']); setRequiresScanners(true);
      await loadScanners();
    } catch (err: any) { setAssignError(err?.message || 'Failed to assign scanners.'); }
    finally { setIsAssigning(false); }
  };

  const handleRemoveScanner = async (scannerUserId: string) => {
    setRemovingId(scannerUserId); setAssignError(null);
    try {
      await api.scanners.removeScanner(eventId, scannerUserId);
      setScanners((p) => p.filter((s) => s.scannerUserId !== scannerUserId));
      setActionSuccessMsg('Scanner access immediately revoked.');
    } catch (err: any) { setAssignError(err?.message || 'Failed to remove scanner.'); }
    finally { setRemovingId(null); }
  };

  const handleResendInvite = async (scannerUserId: string) => {
    setResendingId(scannerUserId); setAssignError(null);
    try { await api.scanners.resendInvite(eventId, scannerUserId); setActionSuccessMsg('Invitation email resent successfully.'); }
    catch (err: any) { setAssignError(err?.message || 'Failed to resend invitation email.'); }
    finally { setResendingId(null); }
  };

  return {
    loading, requiresScanners, scanners, newEmails, isAssigning, assignError, setAssignError,
    actionSuccessMsg, setActionSuccessMsg, isDisableModalOpen, setIsDisableModalOpen, isToggling,
    resendingId, removingId, loadScanners, executeToggle, handleToggleClick, handleAssignScanners,
    handleRemoveScanner, handleResendInvite,
    handleAddEmailRow: () => setNewEmails((p) => [...p, '']),
    handleUpdateEmail: (i: number, val: string) => { setNewEmails((p) => p.map((em, idx) => (idx === i ? val : em))); setAssignError(null); },
    handleRemoveEmailRow: (i: number) => { setNewEmails((p) => { const n = p.filter((_, idx) => idx !== i); return n.length ? n : ['']; }); setAssignError(null); },
  };
}
