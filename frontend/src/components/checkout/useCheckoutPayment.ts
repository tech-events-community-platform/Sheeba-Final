import { useState } from 'react';
import { fileToDataUrl, uploadToCloudinary } from '../../utils/cloudinary';

export function useCheckoutPayment(setErrorMsg: (msg: string | null) => void) {
  const [selectedPayment] = useState<'telebirr' | 'cbe' | 'awash'>('telebirr');
  const [paymentOption, setPaymentOption] = useState<'reference' | 'screenshot'>('reference');
  const [paymentReference, setPaymentReference] = useState('');
  const [selectedDestinationIndex, setSelectedDestinationIndex] = useState(0);
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [isUploadingScreenshot, setIsUploadingScreenshot] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleScreenshotSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (PNG, JPG, or WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Screenshot file size must be less than 5MB.');
      return;
    }
    setErrorMsg(null);
    setScreenshotFile(file);
    try {
      const dataUrl = await fileToDataUrl(file);
      setScreenshotPreview(dataUrl);
      setScreenshotBase64(dataUrl);
      setIsUploadingScreenshot(true);
      try {
        setScreenshotUrl(await uploadToCloudinary(file));
      } catch (uploadErr) {
        console.warn(
          'Screenshot cloud backup failed, continuing with direct image base64:',
          uploadErr
        );
      } finally {
        setIsUploadingScreenshot(false);
      }
    } catch (err: any) {
      setErrorMsg('Failed to process image file: ' + err.message);
    }
  };

  const handleCopyAccount = (accountNum: string, index: number) => {
    navigator.clipboard.writeText(accountNum);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex((prev) => (prev === index ? null : prev)), 2000);
  };

  const clearScreenshot = () => {
    setScreenshotFile(null);
    setScreenshotPreview(null);
    setScreenshotBase64(null);
    setScreenshotUrl(null);
  };

  return {
    selectedPayment,
    paymentOption,
    setPaymentOption,
    paymentReference,
    setPaymentReference,
    selectedDestinationIndex,
    setSelectedDestinationIndex,
    screenshotFile,
    screenshotPreview,
    screenshotBase64,
    screenshotUrl,
    setScreenshotUrl,
    isUploadingScreenshot,
    copiedIndex,
    handleScreenshotSelect,
    handleCopyAccount,
    clearScreenshot,
  };
}
