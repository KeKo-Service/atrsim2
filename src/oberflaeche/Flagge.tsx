/** Kleine Flaggen für die Sprachwahl, als SVG (Emoji-Flaggen zeigt Windows nicht an) */
import type { Sprache } from '../sprache'

export function Flagge({ sprache }: { sprache: Sprache }) {
  switch (sprache) {
    case 'de':
      return (
        <svg viewBox="0 0 5 3" preserveAspectRatio="none" aria-hidden="true">
          <rect width="5" height="1" y="0" fill="#000" />
          <rect width="5" height="1" y="1" fill="#dd0000" />
          <rect width="5" height="1" y="2" fill="#ffce00" />
        </svg>
      )
    case 'fr':
      return (
        <svg viewBox="0 0 3 2" preserveAspectRatio="none" aria-hidden="true">
          <rect width="1" height="2" x="0" fill="#002654" />
          <rect width="1" height="2" x="1" fill="#fff" />
          <rect width="1" height="2" x="2" fill="#ce1126" />
        </svg>
      )
    case 'es':
      return (
        <svg viewBox="0 0 3 4" preserveAspectRatio="none" aria-hidden="true">
          <rect width="3" height="4" fill="#aa151b" />
          <rect width="3" height="2" y="1" fill="#f1bf00" />
        </svg>
      )
    case 'en':
      // Union Jack, vereinfacht nach der gemeinfreien Vorlage
      return (
        <svg viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true">
          <clipPath id="flagge-uk-diagonal">
            <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
          </clipPath>
          <rect width="60" height="30" fill="#012169" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
          <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#flagge-uk-diagonal)" stroke="#c8102e" strokeWidth="4" />
          <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
          <path d="M30,0 v30 M0,15 h60" stroke="#c8102e" strokeWidth="6" />
        </svg>
      )
  }
}
