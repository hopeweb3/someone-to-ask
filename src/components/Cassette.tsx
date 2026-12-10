import { motion, MotionValue, useTransform } from 'framer-motion'

type Props = { glossX: MotionValue<number>; fast?: boolean }

function Screw({ x, y, r = 11, a = 20 }: { x: number; y: number; r?: number; a?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 3} fill="#050506" />
      <circle r={r} fill="url(#c-screw)" stroke="#2a2b2e" strokeWidth="1" />
      <g transform={`rotate(${a})`} stroke="#0b0b0c" strokeWidth="2.4" strokeLinecap="round">
        <line x1={-r + 3.5} y1="0" x2={r - 3.5} y2="0" />
        <line x1="0" y1={-r + 3.5} x2="0" y2={r - 3.5} />
      </g>
      <path d={`M ${-r + 2} -2 A ${r - 2} ${r - 2} 0 0 1 2 ${-r + 2}`} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1" />
    </g>
  )
}

function Reel({ cx, cy, pack, fast }: { cx: number; cy: number; pack: number; fast?: boolean }) {
  const teeth = [0, 60, 120, 180, 240, 300]
  return (
    <g>
      {/* wound magnetic tape */}
      <circle cx={cx} cy={cy} r={pack} fill="url(#c-tape)" />
      {[0.94, 0.86, 0.77, 0.69, 0.6].map((k, i) => (
        <circle key={i} cx={cx} cy={cy} r={pack * k} fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="0.8" />
      ))}
      <path d={`M ${cx - pack * 0.9} ${cy - pack * 0.32} A ${pack} ${pack} 0 0 1 ${cx - pack * 0.2} ${cy - pack * 0.95}`} fill="none" stroke="rgba(210,214,222,.22)" strokeWidth="2.5" strokeLinecap="round" />
      {/* hub */}
      <g className={`reel ${fast ? 'reel-fast' : ''}`}>
        <circle cx={cx} cy={cy} r="41" fill="#e9eaec" stroke="#8d9097" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r="34" fill="url(#c-hub)" stroke="#5f6269" strokeWidth="1" />
        <circle cx={cx} cy={cy} r="22" fill="#060607" stroke="#a9acb3" strokeWidth="1.6" />
        {teeth.map((d) => (
          <rect key={d} x={cx - 3.2} y={cy - 22} width="6.4" height="9.5" rx="1.2" fill="#c9ccd2" transform={`rotate(${d} ${cx} ${cy})`} />
        ))}
        {[30, 150, 270].map((d) => (
          <circle key={d} cx={cx} cy={cy - 29} r="2.1" fill="#3a3c41" transform={`rotate(${d} ${cx} ${cy})`} />
        ))}
        <path d={`M ${cx - 30} ${cy - 12} A 32 32 0 0 1 ${cx - 6} ${cy - 31}`} fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </g>
  )
}

export default function Cassette({ glossX, fast }: Props) {
  const glossT = useTransform(glossX, (v) => `translate(${v} 0) skewX(-22)`)
  return (
    <svg className="cassette" viewBox="-30 -24 1120 760" role="img" aria-label="물어볼 어른 카세트테이프">
      <defs>
        <linearGradient id="c-body" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#232427" />
          <stop offset="0.35" stopColor="#121214" />
          <stop offset="1" stopColor="#070708" />
        </linearGradient>
        <linearGradient id="c-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f6fa" />
          <stop offset="0.22" stopColor="#9a9ea7" />
          <stop offset="0.55" stopColor="#2c2d31" />
          <stop offset="0.85" stopColor="#5c5f66" />
          <stop offset="1" stopColor="#c9ccd3" />
        </linearGradient>
        <linearGradient id="c-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#efe9df" />
          <stop offset="0.6" stopColor="#e2dbd0" />
          <stop offset="1" stopColor="#cdc5b9" />
        </linearGradient>
        <linearGradient id="c-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1c1f" />
          <stop offset="1" stopColor="#09090a" />
        </linearGradient>
        <radialGradient id="c-tape" cx="0.38" cy="0.32" r="0.9">
          <stop offset="0" stopColor="#2a2623" />
          <stop offset="0.5" stopColor="#151312" />
          <stop offset="1" stopColor="#0a0909" />
        </radialGradient>
        <linearGradient id="c-hub" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbfbfc" />
          <stop offset="0.45" stopColor="#a4a7ae" />
          <stop offset="0.6" stopColor="#e3e4e7" />
          <stop offset="1" stopColor="#6d7077" />
        </linearGradient>
        <radialGradient id="c-screw" cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#f2f3f5" />
          <stop offset="0.5" stopColor="#8c8f96" />
          <stop offset="1" stopColor="#3b3d42" />
        </radialGradient>
        <linearGradient id="c-gloss" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="c-ribbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a332e" />
          <stop offset="0.5" stopColor="#15120f" />
          <stop offset="1" stopColor="#2c2622" />
        </linearGradient>
        <radialGradient id="c-floor" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#c98a3c" stopOpacity="0.13" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <filter id="c-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 -0.12" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id="c-soft"><feGaussianBlur stdDeviation="14" /></filter>
        <clipPath id="c-clip-body"><rect x="10" y="10" width="980" height="620" rx="26" /></clipPath>
        <clipPath id="c-clip-win"><rect x="232" y="226" width="536" height="138" rx="69" /></clipPath>
      </defs>

      {/* studio glow behind the object so it never dissolves into the black */}
      <ellipse cx="500" cy="330" rx="640" ry="400" fill="url(#c-floor)" />
      <ellipse cx="500" cy="668" rx="430" ry="20" fill="#fff" opacity="0.05" filter="url(#c-soft)" />

      {/* loose magnetic tape escaping the shell */}
      <g fill="none" strokeLinecap="round" display="none">
        <path d="M 716 624 C 742 706, 880 742, 968 684 C 1056 626, 1084 520, 1040 452 C 1008 402, 936 404, 918 452 C 904 490, 940 520, 968 500" stroke="url(#c-ribbon)" strokeWidth="13" />
        <path d="M 716 624 C 742 706, 880 742, 968 684 C 1056 626, 1084 520, 1040 452 C 1008 402, 936 404, 918 452 C 904 490, 940 520, 968 500" stroke="rgba(215,220,230,.34)" strokeWidth="1.4" transform="translate(-3 -4)" />
        <ellipse cx="948" cy="566" rx="8" ry="7" fill="#1a1613" stroke="rgba(215,220,230,.3)" strokeWidth="1" />
      </g>

      {/* shell */}
      <rect x="10" y="10" width="980" height="620" rx="26" fill="url(#c-body)" />
      <rect x="10" y="10" width="980" height="620" rx="26" fill="#000" filter="url(#c-grain)" opacity="0.5" />
      <rect x="10" y="10" width="980" height="620" rx="26" fill="none" stroke="url(#c-rim)" strokeWidth="3" />
      <rect x="22" y="22" width="956" height="596" rx="18" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="1.5" />
      <path d="M 40 12.5 H 960" stroke="rgba(255,255,255,.75)" strokeWidth="1.6" strokeLinecap="round" />
      {/* write-protect tabs */}
      <rect x="84" y="9" width="46" height="9" rx="2" fill="#000" stroke="#4d5056" strokeWidth="1" />
      <rect x="870" y="9" width="46" height="9" rx="2" fill="#000" stroke="#4d5056" strokeWidth="1" />
      {/* moulded ribs on both sides */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} stroke="rgba(255,255,255,.09)" strokeWidth="2">
          <line x1="30" y1={440 + i * 22} x2="54" y2={440 + i * 22} />
          <line x1="946" y1={440 + i * 22} x2="970" y2={440 + i * 22} />
        </g>
      ))}

      {/* paper label */}
      <rect x="62" y="50" width="876" height="372" rx="9" fill="url(#c-paper)" />
      <rect x="62" y="50" width="876" height="372" rx="9" fill="#1b1b1b" filter="url(#c-grain)" opacity="0.55" />
      <rect x="62" y="50" width="876" height="372" rx="9" fill="none" stroke="rgba(0,0,0,.45)" strokeWidth="1.5" />
      <rect x="62" y="186" width="876" height="4" fill="#c8102e" />
      <rect x="62" y="194" width="876" height="1" fill="#c8102e" opacity="0.7" />
      {/* ruled writing lines */}
      <g stroke="#3a3c40" strokeWidth="1" opacity="0.4">
        <line x1="96" y1="166" x2="770" y2="166" />
        <line x1="96" y1="120" x2="770" y2="120" strokeDasharray="1 5" />
      </g>
      {/* worn corner + fold */}
      <path d="M 938 392 L 938 422 L 904 422 Z" fill="rgba(0,0,0,.16)" />
      <path d="M 70 58 l 26 3 M 842 404 l 60 -4 M 120 408 l 44 2" stroke="rgba(0,0,0,.18)" strokeWidth="1" />

      {/* label typography: real text, separate layer from the artwork */}
      <g className="c-type">
        <text x="98" y="84" className="c-mono" fontSize="15" letterSpacing="5" fill="#26272a">BEEN THERE</text>
        <text x="100" y="162" className="c-hand" fontSize="98" fill="#131315" transform="rotate(-1.6 100 162)">물어볼 어른</text>
        <g transform="translate(812 74)">
          <rect width="94" height="94" rx="6" fill="#131315" />
          <text x="47" y="72" textAnchor="middle" className="c-serif" fontSize="74" fontWeight="700" fill="#e6e7e9">A</text>
        </g>
        <text x="98" y="405" className="c-mono" fontSize="14" letterSpacing="4" fill="#26272a">SOMEONE TO ASK</text>
        <text x="500" y="405" textAnchor="middle" className="c-mono" fontSize="14" letterSpacing="4" fill="#26272a">SIDE A</text>
        <text x="902" y="405" textAnchor="end" className="c-mono" fontSize="14" letterSpacing="4" fill="#c8102e">C-60</text>
        <g stroke="#26272a" strokeWidth="1" opacity="0.55">
          <line x1="98" y1="384" x2="902" y2="384" />
        </g>
        {/* minute scale */}
        {Array.from({ length: 21 }).map((_, i) => (
          <line key={i} x1={300 + i * 20} y1="372" x2={300 + i * 20} y2={i % 5 === 0 ? 362 : 367} stroke="#26272a" strokeWidth="1" opacity="0.6" />
        ))}
      </g>

      {/* smoked glass window with the mechanism behind it */}
      <rect x="226" y="220" width="548" height="150" rx="75" fill="#0a0a0b" stroke="#55585e" strokeWidth="1.5" />
      <rect x="232" y="226" width="536" height="138" rx="69" fill="url(#c-glass)" />
      <g clipPath="url(#c-clip-win)">
        <Reel cx={318} cy={295} pack={128} fast={fast} />
        <Reel cx={682} cy={295} pack={74} fast={fast} />
        {/* tape path between the packs and the guide posts */}
        <path d="M 318 423 L 440 380 M 682 369 L 560 380" stroke="#191614" strokeWidth="3" />
        <circle cx="500" cy="352" r="7" fill="#b9bcc2" />
        <rect x="462" y="244" width="76" height="6" rx="3" fill="rgba(255,255,255,.08)" />
        <path d="M 232 258 Q 500 214 768 258 L 768 226 L 232 226 Z" fill="rgba(255,255,255,.07)" />
      </g>
      <rect x="232" y="226" width="536" height="138" rx="69" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1" />
      <path d="M 300 229 H 700" stroke="rgba(255,255,255,.5)" strokeWidth="1.2" strokeLinecap="round" />

      {/* lower trapezoid: head opening */}
      <path d="M 186 630 L 226 452 H 774 L 814 630 Z" fill="#0d0d0e" stroke="#6a6d74" strokeWidth="1.5" />
      <path d="M 228 454 H 772" stroke="rgba(255,255,255,.4)" strokeWidth="1.2" />
      <path d="M 246 612 H 754" stroke="#1d1916" strokeWidth="9" strokeLinecap="round" />
      <path d="M 246 609 H 754" stroke="rgba(220,224,232,.28)" strokeWidth="1" />
      <circle cx="304" cy="548" r="17" fill="#000" stroke="#73767d" strokeWidth="1.6" />
      <circle cx="696" cy="548" r="17" fill="#000" stroke="#73767d" strokeWidth="1.6" />
      <circle cx="304" cy="548" r="6" fill="#b9bcc2" />
      <circle cx="696" cy="548" r="6" fill="#b9bcc2" />
      <rect x="388" y="560" width="20" height="30" rx="3" fill="#000" stroke="#5b5e64" strokeWidth="1.2" />
      <rect x="592" y="560" width="20" height="30" rx="3" fill="#000" stroke="#5b5e64" strokeWidth="1.2" />
      <rect x="456" y="556" width="88" height="34" rx="4" fill="#17181a" stroke="#6a6d74" strokeWidth="1.2" />
      <rect x="474" y="566" width="52" height="16" rx="2" fill="#8a6a45" opacity="0.75" />
      <text x="500" y="500" textAnchor="middle" className="c-mono" fontSize="12" letterSpacing="6" fill="rgba(255,255,255,.34)">NORMAL BIAS · 120μs EQ</text>

      <Screw x={46} y={46} a={18} />
      <Screw x={954} y={46} a={64} />
      <Screw x={46} y={594} a={-28} />
      <Screw x={954} y={594} a={41} />
      <Screw x={500} y={470} r={9} a={8} />

      {/* light wear and scratches */}
      <g stroke="rgba(255,255,255,.1)" strokeWidth="0.8" strokeLinecap="round">
        <path d="M 120 470 l 58 -9 M 150 520 l 30 4 M 838 478 l 70 12 M 860 540 l 36 -5 M 600 34 l 90 3 M 250 600 l -40 6" />
      </g>

      {/* moving studio reflection */}
      <g clipPath="url(#c-clip-body)" style={{ mixBlendMode: 'screen' }}>
        <motion.rect x="-200" y="-60" width="260" height="800" fill="url(#c-gloss)" style={{ transform: glossT }} />
        <motion.rect x="140" y="-60" width="70" height="800" fill="url(#c-gloss)" opacity="0.6" style={{ transform: glossT }} />
      </g>
    </svg>
  )
}
