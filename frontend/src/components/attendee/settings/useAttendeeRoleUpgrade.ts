import { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { applyOrganizerSchema, validateForm } from '../../../schemas';
import { uploadToCloudinary } from '../../../utils/cloudinary';

export function useAttendeeRoleUpgrade() {
  const { user, refreshUser, applyForOrganizer } = useAuth();

  const [applicantType, setApplicantType] = useState<
    'Individual Organizer' | 'Organization / Institution'
  >(
    user?.applicantType ||
      (user?.organization ? 'Organization / Institution' : 'Individual Organizer')
  );
  const [personalIntro, setPersonalIntro] = useState(
    user?.personalIntroduction || user?.bio || ''
  );
  const [orgName, setOrgName] = useState(user?.organization || '');
  const [orgType, setOrgType] = useState(user?.organizationType || 'Community / Student Club');
  const [applicantPosition, setApplicantPosition] = useState(user?.applicantPosition || '');
  const [orgDescription, setOrgDescription] = useState(
    user?.organizationDescription || user?.bio || ''
  );
  const [orgWebsite, setOrgWebsite] = useState(
    user?.organizationWebsite || user?.socials?.x || ''
  );
  const [orgLogo, setOrgLogo] = useState(user?.organizationLogo || '');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);
  const [orgPhone, setOrgPhone] = useState(user?.phone || '');
  const [applyPassword, setApplyPassword] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applySuccess, setApplySuccess] = useState<string | null>(null);
  const [showApplyForm, setShowApplyForm] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.phone) setOrgPhone(user.phone);
    if (user.organization) setOrgName(user.organization);
    if (user.applicantType) setApplicantType(user.applicantType);
    if (user.personalIntroduction) setPersonalIntro(user.personalIntroduction);
    if (user.organizationType) setOrgType(user.organizationType);
    if (user.applicantPosition) setApplicantPosition(user.applicantPosition);
    if (user.organizationDescription) setOrgDescription(user.organizationDescription);
    if (user.organizationWebsite) setOrgWebsite(user.organizationWebsite);
    if (user.organizationLogo) setOrgLogo(user.organizationLogo);
  }, [user]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setLogoUploadError('Please select an image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLogoUploadError('Logo file size must not exceed 5MB.');
      return;
    }

    setIsUploadingLogo(true);
    setLogoUploadError(null);
    try {
      const uploadedUrl = await uploadToCloudinary(file, { folder: 'sheeba_organization_logos' });
      setOrgLogo(uploadedUrl);
    } catch (err: any) {
      setLogoUploadError(err.message || 'Failed to upload organization logo.');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleApplyOrganizer = async (e: React.FormEvent) => {
    if (e?.preventDefault) e.preventDefault();
    if (user?.hasPassword !== false && !applyPassword) {
      setApplyError('Please enter your account password to authorize your application.');
      return;
    }

    const validation = validateForm(applyOrganizerSchema, {
      applicantType,
      phone: orgPhone,
      applyPassword: applyPassword || undefined,
      personalIntroduction: personalIntro,
      organization: orgName,
      organizationType: orgType,
      applicantPosition,
      organizationDescription: orgDescription,
      organizationWebsite: orgWebsite,
      organizationLogo: orgLogo,
    });

    if (!validation.success) {
      const firstError =
        Object.values(validation.errors || {})[0] ||
        'Please complete all required application fields.';
      setApplyError(firstError);
      return;
    }

    setIsApplying(true);
    setApplyError(null);
    setApplySuccess(null);

    try {
      const res = await applyForOrganizer({
        applicantType,
        phone: orgPhone.trim(),
        personalIntroduction: personalIntro.trim(),
        organization: orgName.trim(),
        organizationType: orgType.trim(),
        applicantPosition: applicantPosition.trim(),
        organizationDescription: orgDescription.trim(),
        organizationWebsite: orgWebsite.trim() || undefined,
        organizationLogo: orgLogo.trim() || undefined,
        password: applyPassword || undefined,
        socials: orgWebsite ? { website: orgWebsite.trim() } : {},
      });

      setApplySuccess(res.message || 'Organizer application submitted for administrative review.');
      setApplyPassword('');
      setShowApplyForm(false);
      if (refreshUser) await refreshUser();
    } catch (err: any) {
      setApplyError(err.message || 'Failed to submit organizer application.');
    } finally {
      setIsApplying(false);
    }
  };

  return {
    applicantType,
    setApplicantType,
    personalIntro,
    setPersonalIntro,
    orgName,
    setOrgName,
    orgType,
    setOrgType,
    applicantPosition,
    setApplicantPosition,
    orgDescription,
    setOrgDescription,
    orgWebsite,
    setOrgWebsite,
    orgLogo,
    setOrgLogo,
    isUploadingLogo,
    logoUploadError,
    orgPhone,
    setOrgPhone,
    applyPassword,
    setApplyPassword,
    isApplying,
    applyError,
    setApplyError,
    applySuccess,
    setApplySuccess,
    showApplyForm,
    setShowApplyForm,
    handleLogoUpload,
    handleApplyOrganizer,
  };
}
