import React, { useState } from 'react';
import { Download, PlusSquare, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { DownloadAppModal } from './DownloadAppModal';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Suppress button when already launched from Home Screen / standalone window
  if (isInstalled) {
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={install}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7dd3fc] hover:bg-[#bae6fd] text-[#04131d] font-bold text-xs border border-[#bae6fd] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] transition-all cursor-pointer shrink-0"
          title="Install Nexora DEX App"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install App</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowGuideModal(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0e1a2b] hover:bg-[#14243b] text-[#bae6fd] hover:text-white font-semibold text-xs border border-[#7dd3fc]/40 hover:border-[#7dd3fc] transition-all cursor-pointer shrink-0"
          title={isIOS ? 'Add Nexora DEX to iPhone / iPad Home Screen via Safari' : 'Add Nexora DEX to Home Screen'}
        >
          <PlusSquare className="w-3.5 h-3.5 text-[#7dd3fc]" />
          <span className="hidden sm:inline">{isIOS ? 'Add to Safari' : 'Install App'}</span>
        </button>
      )}

      {showGuideModal && (
        <DownloadAppModal onClose={() => setShowGuideModal(false)} />
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-400/40 bg-[#181207]/95 px-3 py-1.5 text-xs font-medium text-amber-300 shadow-lg backdrop-blur-md">
      <WifiOff className="w-3.5 h-3.5 text-amber-400" />
      <span>Offline Mode — Cached interface active</span>
    </div>
  );
};
