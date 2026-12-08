import { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode, type Html5QrcodeCameraScanConfig } from 'html5-qrcode';

export function useScannerCameraAndAudio(
  eventId: string | undefined,
  activeTab: 'camera' | 'paste' | 'search',
  onVerify: (tokenOrCode: string) => void,
) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameras, setCameras] = useState<Array<{ id: string; label: string }>>([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const lastScannedTokenRef = useRef('');
  const lastScanTimestampRef = useRef(0);

  const playAudioFeedback = useCallback((type: 'success' | 'duplicate' | 'error') => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const freq = type === 'success' ? 880 : type === 'duplicate' ? 554.37 : 220;
      const dur = type === 'success' ? 0.2 : type === 'duplicate' ? 0.15 : 0.35;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(type === 'error' ? 0.25 : 0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {}
    if (navigator.vibrate) {
      try { navigator.vibrate(type === 'success' ? [50] : [100, 50, 100]); } catch {}
    }
  }, [soundEnabled]);

  useEffect(() => {
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices?.length) {
          setCameras(devices);
          const backCam = devices.find((d) =>
            d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('rear') || d.label.toLowerCase().includes('environment'),
          );
          setSelectedCameraId(backCam ? backCam.id : devices[0].id);
        }
      })
      .catch((err) => console.warn('Could not enumerate cameras:', err));
  }, []);

  const stopScanner = useCallback(async () => {
    if (html5QrCodeRef.current?.isScanning) {
      try { await html5QrCodeRef.current.stop(); } catch (err) { console.warn('Error stopping scanner:', err); }
    }
    setIsCameraActive(false);
  }, []);

  const startScanner = useCallback(async (camId?: string) => {
    if (!eventId) return;
    setCameraError(null);
    await stopScanner();
    const targetCameraId = camId || selectedCameraId;
    try {
      const qrScanner = new Html5Qrcode('sheba-qr-reader');
      html5QrCodeRef.current = qrScanner;
      const config: Html5QrcodeCameraScanConfig = { fps: 15, qrbox: { width: 260, height: 260 }, aspectRatio: 1.0 };
      const cameraParam = targetCameraId ? { deviceId: { exact: targetCameraId } } : { facingMode: 'environment' };
      await qrScanner.start(cameraParam, config, (decodedText) => {
        const now = Date.now();
        if (decodedText === lastScannedTokenRef.current && now - lastScanTimestampRef.current < 2000) return;
        lastScannedTokenRef.current = decodedText;
        lastScanTimestampRef.current = now;
        onVerify(decodedText);
      }, () => {});
      setIsCameraActive(true);
    } catch (err: any) {
      console.error('Failed to start camera scanner:', err);
      setCameraError(err.message || 'Camera permission denied or camera not accessible on this device.');
      setIsCameraActive(false);
    }
  }, [eventId, selectedCameraId, onVerify, stopScanner]);

  useEffect(() => {
    if (activeTab === 'camera') {
      const timer = setTimeout(() => { startScanner(); }, 250);
      return () => { clearTimeout(timer); stopScanner(); };
    }
    stopScanner();
  }, [activeTab, selectedCameraId, startScanner, stopScanner]);

  useEffect(() => () => { stopScanner(); }, [stopScanner]);

  return {
    soundEnabled, setSoundEnabled, playAudioFeedback,
    cameras, selectedCameraId, setSelectedCameraId,
    isCameraActive, cameraError, startScanner, stopScanner,
    clearLastToken: () => { lastScannedTokenRef.current = ''; },
  };
}
