import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

export function useExhibitorAndSwitchRole() {
  const { user, refreshUser, switchRole, addExhibitorRole } = useAuth();
  const navigate = useNavigate();

  const [targetSwitchRole, setTargetSwitchRole] = useState<'ORGANIZER' | 'EXHIBITOR'>('ORGANIZER');
  const [showAddExhibitorModal, setShowAddExhibitorModal] = useState(false);
  const [exhibitorCompanyName, setExhibitorCompanyName] = useState('');
  const [exhibitorCategory, setExhibitorCategory] = useState('Tech & Software');
  const [exhibitorPhone, setExhibitorPhone] = useState('');
  const [exhibitorPassword, setExhibitorPassword] = useState('');
  const [isAddingExhibitor, setIsAddingExhibitor] = useState(false);
  const [addExhibitorError, setAddExhibitorError] = useState<string | null>(null);
  const [addExhibitorSuccess, setAddExhibitorSuccess] = useState<string | null>(null);

  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const [switchPassword, setSwitchPassword] = useState('');
  const [isSwitching, setIsSwitching] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  const handleAddExhibitorRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exhibitorCompanyName.trim()) {
      setAddExhibitorError('Company / Organization name is required.');
      return;
    }
    if (user?.hasPassword !== false && (!exhibitorPassword || exhibitorPassword.length < 6)) {
      setAddExhibitorError('Please enter your account password (at least 6 characters).');
      return;
    }
    setIsAddingExhibitor(true);
    setAddExhibitorError(null);
    try {
      await addExhibitorRole({
        companyName: exhibitorCompanyName.trim(),
        industryCategory: exhibitorCategory,
        companyPhone: exhibitorPhone.trim() || undefined,
        password: exhibitorPassword,
      });
      setAddExhibitorSuccess(
        'Exhibitor role activated successfully! You can now access the Exhibitor Workspace.'
      );
      setTimeout(() => {
        setShowAddExhibitorModal(false);
        setAddExhibitorSuccess(null);
        if (refreshUser) refreshUser();
      }, 1500);
    } catch (err: any) {
      setAddExhibitorError(
        err.message || 'Failed to activate Exhibitor role. Please verify your password.'
      );
    } finally {
      setIsAddingExhibitor(false);
    }
  };

  const handleSwitchToWorkspace = async (e: React.FormEvent) => {
    if (e?.preventDefault) e.preventDefault();
    if (user?.hasPassword !== false && !switchPassword) {
      setSwitchError('Please enter your account password.');
      return;
    }

    setIsSwitching(true);
    setSwitchError(null);
    try {
      await switchRole(targetSwitchRole, switchPassword || undefined);
      setShowSwitchModal(false);
      setSwitchPassword('');
      navigate(targetSwitchRole === 'EXHIBITOR' ? '/exhibitor' : '/organizer');
    } catch (err: any) {
      setSwitchError(err.message || 'Failed to authenticate and switch workspace.');
    } finally {
      setIsSwitching(false);
    }
  };

  return {
    targetSwitchRole,
    setTargetSwitchRole,
    showAddExhibitorModal,
    setShowAddExhibitorModal,
    exhibitorCompanyName,
    setExhibitorCompanyName,
    exhibitorCategory,
    setExhibitorCategory,
    exhibitorPhone,
    setExhibitorPhone,
    exhibitorPassword,
    setExhibitorPassword,
    isAddingExhibitor,
    addExhibitorError,
    setAddExhibitorError,
    addExhibitorSuccess,
    setAddExhibitorSuccess,
    showSwitchModal,
    setShowSwitchModal,
    switchPassword,
    setSwitchPassword,
    isSwitching,
    switchError,
    setSwitchError,
    handleAddExhibitorRole,
    handleSwitchToWorkspace,
  };
}
