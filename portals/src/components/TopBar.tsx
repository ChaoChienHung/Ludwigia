import React, { useState } from 'react';
import { wonderlandAudio } from '../utils/audio';
import { Volume2, VolumeX, RotateCcw, Sprout, Globe, ArrowLeft } from 'lucide-react';
import { Lang, UI } from '../i18n';
import { PortalItem } from '../types/portal';

const SHORTCUT_ICONS = { sprout: Sprout, globe: Globe } as const;

interface TopBarProps {
  lang: Lang;
  onResetView: () => void;
  /** Visible portals; those with a `shortcut` get a chip here. */
  portals: PortalItem[];
}

// Hall toolbar, floating at the top-left of the full-screen stage: back to the site home
// (Portals has no site navbar), page title (also resets the view), shortcut chips from the
// portal registry, reset and sound. Portal-by-portal navigation lives in the minimap.
export const TopBar: React.FC<TopBarProps> = ({ lang, onResetView, portals }) => {
  const [isMuted, setIsMuted] = useState(wonderlandAudio.getMuted());

  return (
    <div className="portal-toolbar absolute top-4 left-4 md:left-6 z-40 flex items-center gap-2" data-no-drag>
      <a href="../index.html" className="ap-chip" title={UI.goHome[lang]} aria-label={UI.goHome[lang]}>
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span className="hidden sm:inline">{UI.home[lang]}</span>
      </a>
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          onResetView();
        }}
        className="ap-chip portal-toolbar-title"
        title={UI.resetView[lang]}
      >
        {UI.brand[lang]}
      </a>
      <nav className="flex items-center gap-2" aria-label={UI.brand[lang]}>
        {portals.filter((p) => p.shortcut && p.targetUrl).map((p) => {
          const Icon = SHORTCUT_ICONS[p.shortcut!.icon] || Globe;
          return (
            <a key={p.id} href={p.targetUrl} className="ap-chip" title={p.shortcut!.title[lang]} aria-label={p.shortcut!.title[lang]}>
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="hidden md:inline">{p.shortcut!.label[lang]}</span>
            </a>
          );
        })}
        <button
          type="button"
          onClick={onResetView}
          className="ap-chip ap-chip--icon hidden sm:inline-flex"
          title={UI.resetView[lang]}
          aria-label={UI.resetView[lang]}
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setIsMuted(wonderlandAudio.toggleMute())}
          className="ap-chip ap-chip--icon"
          aria-pressed={!isMuted}
          title={isMuted ? UI.soundOn[lang] : UI.soundOff[lang]}
          aria-label={isMuted ? UI.soundOn[lang] : UI.soundOff[lang]}
        >
          {isMuted ? <VolumeX className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
        </button>
      </nav>
    </div>
  );
};
