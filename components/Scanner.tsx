import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { X, Zap, Check, Volume2, VolumeX, Layers } from 'lucide-react';

interface ScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onClose: () => void;
  lastScannedCode?: string | null;
}

export const Scanner: React.FC<ScannerProps> = ({ onScanSuccess, onClose, lastScannedCode }) => {
  const [isRapidMode, setIsRapidMode] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastScanTime, setLastScanTime] = useState(0);
  const [flash, setFlash] = useState(false);

  // Pour le son de succès
  const playBeep = () => {
    if (!soundEnabled) return;
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.value = 880; // A5
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.1);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  };

  useEffect(() => {
    const onScanSuccessHandler = (decodedText: string) => {
      // Prévention des doubles scans ultra-rapides (debounce 2 secondes)
      const now = Date.now();
      if (decodedText === lastScannedCode && now - lastScanTime < 2000) return;
      
      setLastScanTime(now);
      setFlash(true);
      setTimeout(() => setFlash(false), 300);

      // Feedback Haptique & Sonore
      if (navigator.vibrate) navigator.vibrate(50);
      playBeep();

      onScanSuccess(decodedText);

      // Si PAS en mode rapide, on ferme
      if (!isRapidMode) {
        onClose();
      }
    };

    const config = { 
      fps: 20, // Plus rapide
      qrbox: { width: 280, height: 280 },
      aspectRatio: 1.0,
      showTorchButtonIfSupported: true,
      videoConstraints: {
        facingMode: "environment",
        focusMode: "continuous"
      }
    };

    const scanner = new Html5QrcodeScanner("reader", config, false);
    
    scanner.render(onScanSuccessHandler, (err) => { /* ignore errors */ });

    return () => {
      scanner.clear().catch(console.error);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRapidMode, lastScannedCode, soundEnabled, lastScanTime]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      {/* Flash Overlay Effect */}
      <div className={`absolute inset-0 bg-white z-50 pointer-events-none transition-opacity duration-300 ${flash ? 'opacity-50' : 'opacity-0'}`}></div>

      <div className="relative w-full h-full flex flex-col">
        {/* Header Scanner */}
        <div className="absolute top-0 left-0 right-0 z-20 p-4 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent pt-8 md:pt-4">
          <div>
            <h3 className="text-white font-bold text-xl tracking-wider flex items-center gap-2">
              <Zap className="text-yellow-400 fill-yellow-400 w-5 h-5 animate-pulse" />
              SCANNER
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="text-white bg-white/10 hover:bg-red-500/80 backdrop-blur-md rounded-full p-3 transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Camera View */}
        <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          <div id="reader" className="w-full h-full object-cover grayscale-[20%] contrast-125"></div>
          
          {/* Custom Viewfinder Overlay */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
             <div className="w-72 h-72 border-2 border-indigo-500/30 rounded-3xl relative">
                {/* Coins Tech */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-indigo-500 rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-indigo-500 rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-indigo-500 rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-indigo-500 rounded-br-xl"></div>
                
                {/* Laser Animation */}
                <div className="absolute left-2 right-2 top-1/2 h-0.5 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)] animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
                
                {/* Info Text */}
                <div className="absolute -bottom-10 left-0 right-0 text-center">
                  <span className="bg-black/60 text-white text-xs px-3 py-1 rounded-full backdrop-blur font-mono border border-white/10">
                    VISEZ LE QR CODE
                  </span>
                </div>
             </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-black/80 backdrop-blur-xl border-t border-white/10 p-6 pb-10">
          <div className="flex items-center justify-between max-w-md mx-auto">
            
            {/* Mode Toggle */}
            <button 
              onClick={() => setIsRapidMode(!isRapidMode)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${isRapidMode ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-500'}`}
            >
              <div className={`w-10 h-6 rounded-full p-1 transition-colors ${isRapidMode ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${isRapidMode ? 'translate-x-4' : 'translate-x-0'}`}></div>
              </div>
              <span className="text-[10px] font-bold uppercase">Mode Rafale</span>
            </button>

            {/* Sound Toggle */}
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-4 rounded-full border transition-all ${soundEnabled ? 'bg-white text-black border-white' : 'bg-transparent text-slate-500 border-slate-700'}`}
            >
              {soundEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
            </button>

            {/* Status Indicator */}
            <div className="flex flex-col items-center gap-1">
               <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/20 rounded-lg border border-emerald-500/30">
                 <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                 <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">Prêt</span>
               </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};