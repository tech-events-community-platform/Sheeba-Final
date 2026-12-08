import { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode, type Html5QrcodeCameraScanConfig } from 'html5-qrcode';

export function useScannerCamera(
  activeTab: 'camera' | 'paste' | 'history',
  selectedEventId: string,
  onVerify: (decodedText: string) => void
) {
  const [cameras, setCameras] = useState<Array<{ id: string; label: string }>>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const lastScannedTokenRef = useRef<string>('');
  const lastScanTimestampRef = useRef<number>(0);

  useEffect(() => {
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          setCameras(devices);
          const backCam = devices.find(
            (d) =>
              d.label.toLowerCase().includes('back') ||
              d.label.toLowerCase().includes('rear') ||
              d.label.toLowerCase().includes('environment')
          );
          setSelectedCameraId(backCam ? backCam.id : devices[0].id);
        }
      })
      .catch((err) => {
        console.warn('Could not enumerate cameras:', err);
      });
  }, []);

  const startCamera = useCallback(async () => {
    if (!selectedCameraId) return;
    setCameraError(null);

    try {
      if (html5QrCodeRef.current) {
        await html5QrCodeRef.current.stop().catch(() => {});
      }

      const qrScanner = new Html5Qrcode('scanner-viewport');
      html5QrCodeRef.current = qrScanner;

      const config: Html5QrcodeCameraScanConfig = {
        fps: 15,
        qrbox: { width: 260, height: 260 },
        aspectRatio: 1.0,
      };

      await qrScanner.start(
        selectedCameraId,
        config,
        (decodedText) => {
          const now = Date.now();
          if (
            decodedText === lastScannedTokenRef.current &&
            now - lastScanTimestampRef.current < 2500
          ) {
            return;
          }
          lastScannedTokenRef.current = decodedText;
          lastScanTimestampRef.current = now;
          onVerify(decodedText);
        },
        () => {}
      );

      setIsCameraActive(true);
    } catch (err: any) {
      console.error('Camera startup error:', err);
      setCameraError(err?.message || 'Unable to access camera. Please allow camera permissions.');
      setIsCameraActive(false);
    }
  }, [selectedCameraId, onVerify]);

  const stopCamera = useCallback(async () => {
    if (html5QrCodeRef.current && isCameraActive) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      } catch {}
      setIsCameraActive(false);
    }
  }, [isCameraActive]);

  useEffect(() => {
    if (activeTab === 'camera' && selectedCameraId && selectedEventId) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [activeTab, selectedCameraId, selectedEventId, startCamera, stopCamera]);

  return {
    cameras,
    selectedCameraId,
    setSelectedCameraId,
    isCameraActive,
    cameraError,
    startCamera,
  };
}
