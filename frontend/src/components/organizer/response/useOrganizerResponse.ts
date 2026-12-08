import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import { uploadToCloudinary } from '../../../utils/cloudinary';

export function useOrganizerResponse() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [adminQuestion, setAdminQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [applicantType, setApplicantType] = useState<'Individual Organizer' | 'Organization / Institution'>('Organization / Institution');
  const [personalIntro, setPersonalIntro] = useState('');
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState('Company / Business');
  const [applicantPosition, setApplicantPosition] = useState('');
  const [orgDescription, setOrgDescription] = useState('');
  const [orgWebsite, setOrgWebsite] = useState('');
  const [orgLogo, setOrgLogo] = useState('');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!token) {
        setFetchError('Verification token is missing. Please access this page using the link in your email.');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const data = await api.auth.getOrganizerResponseDetails(token);
        const app = data.applicant;
        setFullName(app.fullName || '');
        setPhone(app.phone || '');
        setApplicantType(app.applicantType === 'Individual Organizer' ? 'Individual Organizer' : 'Organization / Institution');
        setOrgName(app.organization || '');
        setOrgType(app.organizationType || 'Company / Business');
        setApplicantPosition(app.applicantPosition || '');
        setOrgDescription(app.organizationDescription || '');
        setOrgWebsite(app.organizationWebsite || '');
        setOrgLogo(app.organizationLogo || '');
        setPersonalIntro(app.personalIntroduction || '');
        setAdminQuestion(app.infoRequestedNotes || 'Please review and update your application details.');
      } catch (err: any) {
        setFetchError(err.message || 'Unable to load application details. The link may have expired.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [token]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setLogoUploadError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setLogoUploadError('Logo file size must not exceed 5MB.');
      return;
    }

    setIsUploadingLogo(true);
    setLogoUploadError(null);
    try {
      const url = await uploadToCloudinary(file, { folder: 'sheeba_organization_logos' });
      setOrgLogo(url);
    } catch (err: any) {
      setLogoUploadError(err.message || 'Failed to upload organization logo.');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!answer.trim() && !orgWebsite.trim() && !orgDescription.trim()) {
      setSubmitError('Please provide an answer to the administration or update your information.');
      return;
    }

    const isOrg = applicantType === 'Organization / Institution';
    setIsSubmitting(true);
    try {
      await api.auth.submitOrganizerResponse({
        token,
        answer: answer.trim(),
        phone: phone.trim() || undefined,
        applicant_type: applicantType,
        applicantType,
        personal_introduction: !isOrg ? personalIntro.trim() : undefined,
        organization: isOrg ? orgName.trim() : fullName.trim(),
        organization_type: isOrg ? orgType : undefined,
        applicant_position: isOrg ? applicantPosition.trim() : undefined,
        organization_description: isOrg ? orgDescription.trim() : undefined,
        organization_website: isOrg ? (orgWebsite.trim() || undefined) : undefined,
        organization_logo: isOrg ? (orgLogo || undefined) : undefined,
      });
      setIsSubmitted(true);
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to submit response. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    navigate,
    isLoading,
    isSubmitting,
    fetchError,
    submitError,
    isSubmitted,
    adminQuestion,
    answer, setAnswer,
    phone, setPhone,
    applicantType, setApplicantType,
    personalIntro, setPersonalIntro,
    orgName, setOrgName,
    orgType, setOrgType,
    applicantPosition, setApplicantPosition,
    orgDescription, setOrgDescription,
    orgWebsite, setOrgWebsite,
    orgLogo, setOrgLogo,
    isUploadingLogo,
    logoUploadError,
    handleLogoUpload,
    handleSubmit,
  };
}
