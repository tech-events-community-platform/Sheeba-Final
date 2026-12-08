import { useState, useCallback, useEffect } from 'react';
import { api } from '../../../services/api';
import { uploadToCloudinary, fileToDataUrl } from '../../../utils/cloudinary';
import type { IBoothReceipt, IExhibitorBooth } from '../../../types/exhibitor';

export const useBoothPayment = (fetchBooths: () => Promise<void>) => {
  const [payingBooth, setPayingBooth] = useState<IExhibitorBooth | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);

  const [selectedDestinationIndex, setSelectedDestinationIndex] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [paymentOption, setPaymentOption] = useState<'screenshot' | 'reference'>('screenshot');
  const [paymentReference, setPaymentReference] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [isUploadingScreenshot, setIsUploadingScreenshot] = useState(false);

  const [boothReceipts, setBoothReceipts] = useState<IBoothReceipt[]>([]);
  const [isReceiptHistoryExpanded, setIsReceiptHistoryExpanded] = useState(false);

  const fetchReceipts = useCallback(async (vendorId: string) => {
    try {
      setBoothReceipts(await api.exhibitors.getBoothReceipts(vendorId));
    } catch {
      setBoothReceipts([]);
    }
  }, []);

  useEffect(() => {
    if (payingBooth) {
      fetchReceipts(payingBooth.id);
      setIsReceiptHistoryExpanded(false);
    } else {
      setBoothReceipts([]);
    }
  }, [payingBooth, fetchReceipts]);

  const handleScreenshotSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return setPaymentError('Please select a valid image file (PNG, JPG, or WEBP).');
    if (file.size > 5 * 1024 * 1024) return setPaymentError('Screenshot file size must be less than 5MB.');

    setPaymentError(null);
    setScreenshotFile(file);
    try {
      const dataUrl = await fileToDataUrl(file);
      setScreenshotPreview(dataUrl);
      setScreenshotBase64(dataUrl);
      setIsUploadingScreenshot(true);
      try {
        setScreenshotUrl(await uploadToCloudinary(file));
      } catch (uploadErr) {
        console.warn('Screenshot cloud backup failed, continuing with direct image base64:', uploadErr);
      } finally {
        setIsUploadingScreenshot(false);
      }
    } catch (err: any) {
      setPaymentError('Failed to process image file: ' + err.message);
    }
  };

  const handleClearScreenshot = () => {
    setScreenshotFile(null);
    setScreenshotPreview(null);
    setScreenshotBase64(null);
    setScreenshotUrl(null);
  };

  const handleCopyAccount = (accountNum: string, index: number) => {
    navigator.clipboard.writeText(accountNum);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex((prev) => (prev === index ? null : prev)), 2000);
  };

  const handleConfirmPayment = async () => {
    if (!payingBooth) return;
    if (paymentOption === 'reference' && (!paymentReference.trim() || paymentReference.trim().length < 2)) {
      return setPaymentError('Please enter a valid bank transaction reference code or web confirmation URL.');
    }
    if (paymentOption === 'screenshot' && !screenshotFile && !screenshotBase64) {
      return setPaymentError('Please select and upload a payment receipt screenshot.');
    }

    setIsProcessingPayment(true);
    setPaymentError(null);
    setPaymentSuccess(null);

    try {
      let finalScreenshotUrl = screenshotUrl;
      if (screenshotFile && !finalScreenshotUrl) {
        try {
          finalScreenshotUrl = await uploadToCloudinary(screenshotFile);
          setScreenshotUrl(finalScreenshotUrl);
        } catch (uploadErr) {
          console.warn('Could not upload to Cloudinary, sending base64 to server verifier:', uploadErr);
        }
      }

      const destinations = payingBooth.paymentConfig?.destinations || [];
      const detectedProvider = destinations[selectedDestinationIndex]?.provider || 'cbe';

      await api.exhibitors.payForBooth(payingBooth.id, {
        paymentMethod: detectedProvider,
        paymentReference: paymentOption === 'reference' ? paymentReference.trim() : undefined,
        screenshotUrl: finalScreenshotUrl || undefined,
        screenshotBase64: paymentOption === 'screenshot' ? (screenshotBase64 || undefined) : undefined,
      });

      setPaymentSuccess('Payment verified with Links.et! Your booth reservation is confirmed.');
      setTimeout(() => {
        setPayingBooth(null);
        setPaymentSuccess(null);
        handleClearScreenshot();
        setPaymentReference('');
        fetchBooths();
      }, 2000);
    } catch (err: any) {
      setPaymentError(err.message || 'Payment verification failed. Please check the receipt details and try again.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return {
    payingBooth, setPayingBooth, isProcessingPayment, paymentError, setPaymentError, paymentSuccess, setPaymentSuccess,
    selectedDestinationIndex, setSelectedDestinationIndex, copiedIndex, paymentOption, setPaymentOption,
    paymentReference, setPaymentReference, screenshotFile, screenshotPreview, screenshotBase64,
    isUploadingScreenshot, boothReceipts, isReceiptHistoryExpanded, setIsReceiptHistoryExpanded,
    handleScreenshotSelect, handleClearScreenshot, handleCopyAccount, handleConfirmPayment,
  };
};
