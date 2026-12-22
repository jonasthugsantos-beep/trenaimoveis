import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { isReducedMotion } from '../lib/format';

interface PreloaderProps {
  onComplete: () => void;
}

/**
 * 7-second free-standing cinematic architectural intro:
 * 1) Draws a realistic modern two-story luxury residence stroke-by-stroke (no enclosing circle/box)
 * 2) Illuminates warm interior glass + infinity pool reflections
 * 3) Writes the monumental name "Trena Imóveis" with stroke-to-ink calligraphy
 * 4) Sweeps golden light and parts cleanly at exactly 7.0s to reveal the preloaded site
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const [done, setDone] = useState(false);
  const [percent, setPercent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const finishIntro = () => {
    setDone(true);
    onComplete();
  };

  useEffect(() => {
    if (isReducedMotion()) {
      finishIntro();
      return;
    }

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      const root = containerRef.current;
      if (!root) return;

      const houseStrokes = root.querySelectorAll('.arch-draw') as NodeListOf<SVGGeometryElement>;
      houseStrokes.forEach((el) => {
        const len = typeof el.getTotalLength === 'function' ? el.getTotalLength() : 320;
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });

      const guideLines = root.querySelectorAll('.arch-guide');
      const warmFills = root.querySelectorAll('.arch-glow');
      const poolFills = root.querySelectorAll('.arch-pool');
      const nameStrokes = root.querySelectorAll('.name-write');
      const nameFills = root.querySelectorAll('.name-fill');
      const penLine = root.querySelector('.pen-underline') as SVGGeometryElement | null;

      if (penLine && typeof penLine.getTotalLength === 'function') {
        const penLen = penLine.getTotalLength();
        gsap.set(penLine, { strokeDasharray: penLen, strokeDashoffset: penLen });
      }

      gsap.set(guideLines, { opacity: 0 });
      gsap.set(warmFills, { opacity: 0 });
      gsap.set(poolFills, { opacity: 0 });
      gsap.set(nameStrokes, { strokeDasharray: 460, strokeDashoffset: 460, opacity: 1 });
      gsap.set(nameFills, { opacity: 0 });
      gsap.set(subtitleRef.current, { opacity: 0, y: 10 });

      const tl = gsap.timeline({
        onComplete: finishIntro,
      });
      timelineRef.current = tl;

      // 0.0s - 0.7s: Subtle drafting elevation guides fade in
      tl.to(
        guideLines,
        { opacity: 1, duration: 0.65, stagger: 0.04, ease: 'power2.out' },
        0
      );

      // 0.15s - 3.35s: Draw realistic modern residence stroke-by-stroke
      tl.to(
        houseStrokes,
        {
          strokeDashoffset: 0,
          duration: 1.8,
          stagger: 0.045,
          ease: 'power2.inOut',
        },
        0.15
      );

      // 2.65s - 4.15s: Warm interior glass glow & reflecting pool water awaken
      tl.to(
        warmFills,
        { opacity: 1, duration: 1.35, stagger: 0.12, ease: 'power2.out' },
        2.65
      );
      tl.to(
        poolFills,
        { opacity: 1, duration: 1.2, ease: 'power2.out' },
        2.85
      );

      // 2.55s - 4.85s: Write out "Trena Imóveis" stroke-by-stroke, then fill rich ink & gold
      tl.to(
        nameStrokes,
        {
          strokeDashoffset: 0,
          duration: 1.9,
          stagger: 0.18,
          ease: 'power2.inOut',
        },
        2.55
      );
      tl.to(
        nameFills,
        {
          opacity: 1,
          duration: 0.95,
          stagger: 0.14,
          ease: 'power2.out',
        },
        3.95
      );

      // 4.1s - 5.15s: Golden drafting underline sweeps beneath the brand name
      if (penLine) {
        tl.to(
          penLine,
          { strokeDashoffset: 0, duration: 1.05, ease: 'power3.inOut' },
          4.1
        );
      }

      // 4.5s - 5.3s: Editorial subtitle settles smoothly
      tl.to(
        subtitleRef.current,
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
        4.5
      );

      // 4.85s - 6.05s: Subtle golden light sweep across the residence & typography
      if (sweepRef.current) {
        tl.fromTo(
          sweepRef.current,
          { xPercent: -120, opacity: 0 },
          { xPercent: 210, opacity: 0.65, duration: 1.2, ease: 'power2.inOut' },
          4.85
        );
      }

      // 0.05s - 6.1s: Smooth 000 -> 100 numeric counter & bottom gold hairline
      tl.to(
        counter,
        {
          val: 100,
          duration: 6.0,
          ease: 'power1.inOut',
          onUpdate: () => setPercent(Math.round(counter.val)),
        },
        0.05
      );
      if (progressRef.current) {
        tl.fromTo(
          progressRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 6.0, ease: 'power1.inOut' },
          0.05
        );
      }

      // 5.95s - 6.3s: Subtle lift and fade of center composition
      tl.to(
        [stageRef.current, '.preloader-meta'],
        { opacity: 0, y: -14, duration: 0.35, ease: 'power2.in' },
        5.95
      );

      // 6.25s - 7.0s: Split ivory curtain reveal at exactly 7.0 seconds
      tl.to(
        topCurtainRef.current,
        { yPercent: -100, duration: 0.75, ease: 'power4.out' },
        6.25
      );
      tl.to(
        bottomCurtainRef.current,
        { yPercent: 100, duration: 0.75, ease: 'power4.out' },
        6.25
      );
    }, containerRef);

    const guard = window.setTimeout(() => {
      finishIntro();
    }, 7300);

    return () => {
      window.clearTimeout(guard);
      ctx.revert();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={containerRef}
      aria-label="Introdução Trena Imóveis"
      className="fixed inset-0 z-[90] select-none overflow-hidden"
    >
      {/* Seamless open ivory split curtains */}
      <div ref={topCurtainRef} className="absolute inset-x-0 top-0 h-1/2 bg-[#FAF7F1]" />
      <div ref={bottomCurtainRef} className="absolute inset-x-0 bottom-0 h-1/2 bg-[#FAF7F1]" />

      {/* Subtle warm ambient horizon glow — completely borderless */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(176,141,76,0.11),transparent_62%)]" />

      {/* Free-standing full-bleed stage (zero circle, zero square, zero card) */}
      <div className="relative z-10 h-full w-full flex flex-col items-center justify-center px-4 sm:px-8">
        <div
          ref={stageRef}
          className="relative w-full max-w-[980px] flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Cinematic diagonal light sweep */}
          <div
            ref={sweepRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-transparent via-[#FFFDF9]/85 to-transparent opacity-0 -skew-x-12 z-20"
          />

          {/* Realistic modern two-story residence architectural drawing */}
          <svg
            viewBox="0 0 880 280"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-[780px] h-auto overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="trena-warm-glass" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#F0D9A3" stopOpacity="0.48" />
                <stop offset="55%" stopColor="#D7B26B" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#B08D4C" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="trena-pool-water" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D7C8AE" stopOpacity="0.34" />
                <stop offset="50%" stopColor="#B08D4C" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#14161A" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            {/* Interior warm glass illumination (fades in after drafting lines) */}
            <rect className="arch-glow" x="278" y="80" width="234" height="74" fill="url(#trena-warm-glass)" />
            <rect className="arch-glow" x="278" y="160" width="234" height="68" fill="url(#trena-warm-glass)" />
            <rect className="arch-glow" x="524" y="80" width="150" height="74" fill="url(#trena-warm-glass)" />
            <rect className="arch-glow" x="536" y="162" width="112" height="66" fill="url(#trena-warm-glass)" />
            <rect className="arch-glow" x="152" y="162" width="106" height="66" fill="#EFE7DA" fillOpacity="0.45" />

            {/* Infinity pool water fill */}
            <polygon className="arch-pool" points="180,236 690,236 646,262 224,262" fill="url(#trena-pool-water)" />

            {/* Subtle architectural elevation guide lines */}
            <line className="arch-guide" x1="40" y1="228" x2="840" y2="228" stroke="#B08D4C" strokeOpacity="0.32" strokeWidth="0.7" />
            <line className="arch-guide" x1="64" y1="74" x2="816" y2="74" stroke="#B08D4C" strokeOpacity="0.16" strokeWidth="0.6" strokeDasharray="3 5" />
            <line className="arch-guide" x1="64" y1="156" x2="816" y2="156" stroke="#B08D4C" strokeOpacity="0.16" strokeWidth="0.6" strokeDasharray="3 5" />
            <text className="arch-guide" x="54" y="71" fill="#8A8378" fontSize="8" fontFamily="Manrope, sans-serif" letterSpacing="0.14em">+6.80</text>
            <text className="arch-guide" x="54" y="153" fill="#8A8378" fontSize="8" fontFamily="Manrope, sans-serif" letterSpacing="0.14em">+3.40</text>
            <text className="arch-guide" x="54" y="224" fill="#8A8378" fontSize="8" fontFamily="Manrope, sans-serif" letterSpacing="0.14em">+0.00</text>

            {/* Ground plane / horizon terrace */}
            <line className="arch-draw" x1="20" y1="228" x2="860" y2="228" stroke="#14161A" strokeWidth="1.35" />

            {/* Upper cantilevered roof slab & fascia overhang */}
            <path className="arch-draw" d="M236 66 H706 V78 H236 Z" stroke="#14161A" strokeWidth="1.6" strokeLinejoin="miter" />
            <line className="arch-draw" x1="248" y1="72" x2="698" y2="72" stroke="#B08D4C" strokeWidth="0.9" />

            {/* Recessed penthouse skylight trim */}
            <path className="arch-draw" d="M312 66 V54 H582 V66" stroke="#14161A" strokeWidth="1.05" />
            <line className="arch-draw" x1="360" y1="54" x2="360" y2="66" stroke="#B08D4C" strokeWidth="0.7" />
            <line className="arch-draw" x1="510" y1="54" x2="510" y2="66" stroke="#B08D4C" strokeWidth="0.7" />

            {/* Main double-height architectural frame & columns */}
            <line className="arch-draw" x1="274" y1="78" x2="274" y2="228" stroke="#14161A" strokeWidth="1.5" />
            <line className="arch-draw" x1="516" y1="78" x2="516" y2="228" stroke="#14161A" strokeWidth="1.5" />
            <line className="arch-draw" x1="680" y1="78" x2="680" y2="228" stroke="#14161A" strokeWidth="1.5" />

            {/* Floating mid-level mezzanine slab */}
            <path className="arch-draw" d="M262 152 H702 V160 H262 Z" stroke="#14161A" strokeWidth="1.35" />
            <line className="arch-draw" x1="274" y1="156" x2="680" y2="156" stroke="#B08D4C" strokeWidth="0.85" />

            {/* Left single-story garage / arrival wing */}
            <path className="arch-draw" d="M126 146 H274 V228 H126 Z" stroke="#14161A" strokeWidth="1.45" />
            <line className="arch-draw" x1="118" y1="146" x2="274" y2="146" stroke="#B08D4C" strokeWidth="1.05" />
            <rect className="arch-draw" x="150" y="162" width="108" height="66" stroke="#14161A" strokeWidth="1.05" />
            {/* Vertical garage slat lines */}
            <line className="arch-draw" x1="168" y1="162" x2="168" y2="228" stroke="#8A8378" strokeWidth="0.6" />
            <line className="arch-draw" x1="186" y1="162" x2="186" y2="228" stroke="#8A8378" strokeWidth="0.6" />
            <line className="arch-draw" x1="204" y1="162" x2="204" y2="228" stroke="#8A8378" strokeWidth="0.6" />
            <line className="arch-draw" x1="222" y1="162" x2="222" y2="228" stroke="#8A8378" strokeWidth="0.6" />
            <line className="arch-draw" x1="240" y1="162" x2="240" y2="228" stroke="#8A8378" strokeWidth="0.6" />

            {/* Double-height glass curtain wall mullions */}
            <line className="arch-draw" x1="334" y1="78" x2="334" y2="228" stroke="#14161A" strokeWidth="0.85" />
            <line className="arch-draw" x1="394" y1="78" x2="394" y2="228" stroke="#14161A" strokeWidth="0.85" />
            <line className="arch-draw" x1="454" y1="78" x2="454" y2="228" stroke="#14161A" strokeWidth="0.85" />

            {/* Interior floating staircase silhouette */}
            <path className="arch-draw" d="M294 228 L314 212 L334 212 L354 196 L374 196 L394 180 L414 180 L434 164 L454 164" stroke="#B08D4C" strokeWidth="0.95" />

            {/* Upper right master suite glass balcony & railing */}
            <line className="arch-draw" x1="516" y1="138" x2="680" y2="138" stroke="#B08D4C" strokeWidth="0.9" />
            <line className="arch-draw" x1="566" y1="78" x2="566" y2="152" stroke="#14161A" strokeWidth="0.8" />
            <line className="arch-draw" x1="622" y1="78" x2="622" y2="152" stroke="#14161A" strokeWidth="0.8" />

            {/* Vertical architectural brise-soleil louvers on right wing */}
            <line className="arch-draw" x1="696" y1="78" x2="696" y2="228" stroke="#B08D4C" strokeWidth="0.75" />
            <line className="arch-draw" x1="704" y1="78" x2="704" y2="228" stroke="#B08D4C" strokeWidth="0.75" />
            <line className="arch-draw" x1="712" y1="78" x2="712" y2="228" stroke="#B08D4C" strokeWidth="0.75" />
            <path className="arch-draw" d="M680 152 H724 V228 H680" stroke="#14161A" strokeWidth="1.2" />

            {/* Lower right gourmet lounge sliding glass doors */}
            <rect className="arch-draw" x="536" y="162" width="112" height="66" stroke="#14161A" strokeWidth="1.0" />
            <line className="arch-draw" x1="573" y1="162" x2="573" y2="228" stroke="#14161A" strokeWidth="0.75" />
            <line className="arch-draw" x1="611" y1="162" x2="611" y2="228" stroke="#14161A" strokeWidth="0.75" />

            {/* Pool deck terrace coping & infinity pool perspective */}
            <polygon className="arch-draw" points="180,236 690,236 646,262 224,262" stroke="#B08D4C" strokeWidth="1.15" />
            <line className="arch-draw" x1="254" y1="246" x2="368" y2="246" stroke="#B08D4C" strokeOpacity="0.65" strokeWidth="0.75" />
            <line className="arch-draw" x1="422" y1="252" x2="578" y2="252" stroke="#B08D4C" strokeOpacity="0.55" strokeWidth="0.75" />

            {/* Minimalist architectural landscape trees (left & right) */}
            <path className="arch-draw" d="M96 228 V162 M96 178 C80 166 78 148 96 132 C114 148 112 166 96 178 Z" stroke="#14161A" strokeWidth="1.0" />
            <path className="arch-draw" d="M768 228 V152 M768 164 C752 150 750 130 768 114 C786 130 784 150 768 164 Z" stroke="#14161A" strokeWidth="1.0" />
            <path className="arch-draw" d="M798 228 V182 M798 188 C786 178 786 164 798 152 C810 164 810 178 798 188 Z" stroke="#B08D4C" strokeWidth="0.9" />
          </svg>

          {/* Monumental free-standing SVG calligraphy writing out the brand name */}
          <svg
            viewBox="0 0 920 128"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="mt-1 sm:mt-2 w-full max-w-[820px] h-auto overflow-visible"
            aria-label="Trena Imóveis"
          >
            {/* Stroke-drawn outline layer (creates realistic live writing effect) */}
            <text
              x="460"
              y="88"
              textAnchor="middle"
              fill="none"
              stroke="#14161A"
              strokeWidth="1.25"
              className="name-write"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 400,
                fontSize: '104px',
                letterSpacing: '-0.025em',
              }}
            >
              <tspan>Trena </tspan>
              <tspan fontStyle="italic" stroke="#B08D4C">Imóveis</tspan>
            </text>

            {/* Rich ink & champagne fill layer fading in as writing completes */}
            <text
              x="460"
              y="88"
              textAnchor="middle"
              className="name-fill"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 400,
                fontSize: '104px',
                letterSpacing: '-0.025em',
              }}
            >
              <tspan fill="#14161A">Trena </tspan>
              <tspan fontStyle="italic" fill="#B08D4C">Imóveis</tspan>
            </text>

            {/* Sweeping gold calligraphy underline */}
            <path
              className="pen-underline"
              d="M168 110 Q460 118 752 108"
              stroke="#B08D4C"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>

          <p
            ref={subtitleRef}
            className="mt-2 sm:mt-3 label-editorial text-[#5E574E] text-center px-4"
          >
            Imóveis Alto Padrão · +16 Anos de Excelência · Mogi das Cruzes/SP · CRECI: 34723-J
          </p>
        </div>

        {/* Minimal bottom timeline bar & skip pill */}
        <div className="preloader-meta mt-8 sm:mt-10 flex flex-col items-center gap-5 w-60 sm:w-80">
          <div className="w-full">
            <div className="h-[1px] w-full bg-[#EFE7DA] overflow-hidden">
              <div
                ref={progressRef}
                className="h-full w-full bg-[#B08D4C] origin-left"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#8A8378] tabular-nums">
              <span>Arquitetura &amp; Alto Padrão</span>
              <span>{String(percent).padStart(3, '0')}%</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              timelineRef.current?.kill();
              finishIntro();
            }}
            className="px-5 py-2 rounded-full border border-[#EFE7DA] bg-[#FFFDF9]/90 text-[10px] uppercase tracking-[0.16em] text-[#8A8378] hover:text-[#14161A] hover:border-[#B08D4C] transition-colors"
          >
            Pular introdução
          </button>
        </div>
      </div>
    </div>
  );
}
