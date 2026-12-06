import '../styles/robot.css'
import { ROBOT_COLORS as COLS } from '../data/constants.js'

/* Robot SVG. `mood` cambia los ojos (ok/no); cambiar `hit` reinicia el golpe del sello. */
export default function Robot({ role, mood = '', hit = 0, size = 150, still = false }) {
  const c = COLS[role]
  return (
    <svg className={'robot' + (still ? ' still' : '')} viewBox="0 0 150 175" data-mood={mood} key={hit} data-hit={hit ? 1 : 0} style={{ width: size }}>
      <ellipse cx="70" cy="168" rx="40" ry="5" fill="#000" opacity=".16" />
      <g className="bot">
        <line x1="70" y1="16" x2="70" y2="32" stroke="#0B1B32" strokeWidth="4" strokeLinecap="round" />
        <circle className="ant" cx="70" cy="12" r="6.5" fill={role === 'aud' ? '#D9443A' : '#C8A96A'} />
        <rect x="22" y="50" width="10" height="24" rx="5" fill={c} /><rect x="108" y="50" width="10" height="24" rx="5" fill={c} />
        <rect x="28" y="32" width="84" height="66" rx="22" fill="#F5F1E8" />
        <rect x="38" y="43" width="64" height="40" rx="15" fill="#132A4A" />
        <g className="eyes"><ellipse className="eye" cx="57" cy="62" rx="6.5" ry="8" fill="#C8A96A" /><ellipse className="eye" cx="83" cy="62" rx="6.5" ry="8" fill="#C8A96A" /></g>
        <g className="eyes-ok" fill="none" stroke="#7fd4b4" strokeWidth="4.5" strokeLinecap="round"><path d="M50 64 q7-10 14 0" /><path d="M76 64 q7-10 14 0" /></g>
        <g className="eyes-no" stroke="#ff8a80" strokeWidth="4.5" strokeLinecap="round"><path d="M51 56 l12 12 M63 56 l-12 12" /><path d="M77 56 l12 12 M89 56 l-12 12" /></g>
        <path d="M58 76 q12 6 24 0" fill="none" stroke="#C8A96A" strokeWidth="3" strokeLinecap="round" opacity=".8" />
        <rect x="40" y="102" width="60" height="52" rx="18" fill={c} />
        <circle className="core" cx="70" cy="126" r="8.5" fill="#F5F1E8" /><circle cx="70" cy="126" r="3.5" fill="#132A4A" />
        <rect x="50" y="152" width="16" height="14" rx="6" fill="#0B1B32" /><rect x="74" y="152" width="16" height="14" rx="6" fill="#0B1B32" />
        <path d="M42 112 q-14 14-8 32" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" />
        <path d="M98 112 q10 4 6 12" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" />
        {role === 'inv' && <g className="mag"><line x1="104" y1="124" x2="124" y2="146" stroke="#0B1B32" strokeWidth="5" strokeLinecap="round" /><circle cx="102" cy="116" r="15" fill="#F5F1E8" fillOpacity=".35" stroke="#0B1B32" strokeWidth="4.5" /></g>}
        {role === 'aud' && <g className="stamp"><rect x="98" y="96" width="14" height="16" rx="5" fill="#0B1B32" /><rect x="90" y="112" width="30" height="9" rx="3" fill="#0B1B32" /><rect x="94" y="121" width="22" height="4" rx="2" fill="#D9443A" /></g>}
        {role === 'red' && <>
          <g><rect x="96" y="132" width="34" height="26" rx="4" fill="#F5F1E8" stroke="#0B1B32" strokeWidth="2.5" transform="rotate(8 113 145)" /><line x1="102" y1="141" x2="124" y2="143" stroke="#9AA5B8" strokeWidth="2" /><line x1="102" y1="149" x2="120" y2="151" stroke="#9AA5B8" strokeWidth="2" /></g>
          <g className="pen"><rect x="100" y="104" width="6" height="30" rx="3" fill="#C8A96A" transform="rotate(26 103 119)" /><polygon points="110,130 114,138 106,134" fill="#0B1B32" /></g>
        </>}
      </g>
    </svg>
  )
}
