import { useId, type SVGProps } from 'react';

interface BrandLogoMarkProps extends SVGProps<SVGSVGElement> {
  size?: number;
  animateStrokes?: boolean;
  variant?: 'dark' | 'watermark';
}

/**
 * Exclusive transparent-background logo mark faithful to Trena Imóveis' Instagram identity:
 * bold stacked lowercase "tre / na." with champagne-gold period, subtle "CRECI 34723-J" arc,
 * and clean "imóveis" wordmark underneath. Zero enclosing box or background fill.
 */
export function BrandLogoMark({
  size = 48,
  animateStrokes = false,
  variant = 'dark',
  className = '',
  ...props
}: BrandLogoMarkProps) {
  const reactId = useId();
  const safeId = reactId.replace(/:/g, '');
  const arcId = `trena-creci-arc-${safeId}`;
  const height = Math.round((size * 108) / 120);

  const isWatermark = variant === 'watermark';
  const primaryFill = isWatermark ? '#FFFFFF' : '#14161A';
  const accentFill = isWatermark ? '#F3DFB4' : '#B08D4C';
  const creciFill = isWatermark ? '#FFFFFF' : '#8A8378';
  const lineOpacity = isWatermark ? '0.65' : '0.45';

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 120 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Logo Trena Imóveis"
      className={`bg-transparent overflow-visible ${className}`}
      {...props}
    >
      <defs>
        <path id={arcId} d="M 88 26 A 34 34 0 0 1 92 78" />
      </defs>

      <path
        d="M18 14 H102"
        stroke={accentFill}
        strokeOpacity={lineOpacity}
        strokeWidth="1.1"
        strokeLinecap="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />

      <text
        x="56"
        y="46"
        textAnchor="middle"
        fill={primaryFill}
        style={{
          fontFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
          fontWeight: 800,
          fontSize: '40px',
          letterSpacing: '-0.055em',
        }}
      >
        tre
      </text>

      <text
        x="55"
        y="79"
        textAnchor="middle"
        fill={primaryFill}
        style={{
          fontFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
          fontWeight: 800,
          fontSize: '40px',
          letterSpacing: '-0.055em',
        }}
      >
        na
        <tspan fill={accentFill}>.</tspan>
      </text>

      <text
        fill={creciFill}
        style={{
          fontFamily: "'Manrope', sans-serif",
          fontWeight: 600,
          fontSize: '5.5px',
          letterSpacing: '0.14em',
        }}
      >
        <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
          CRECI 34723-J
        </textPath>
      </text>

      <path
        d="M18 88 H102"
        stroke={accentFill}
        strokeOpacity={lineOpacity}
        strokeWidth="1.1"
        strokeLinecap="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />

      <text
        x="58"
        y="102"
        textAnchor="middle"
        fill={primaryFill}
        style={{
          fontFamily: "'Manrope', sans-serif",
          fontWeight: 500,
          fontSize: '13.5px',
          letterSpacing: '0.2em',
        }}
      >
        imóveis
      </text>
    </svg>
  );
}

interface PhotoWatermarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Centered vector watermark overlay applied directly over property photography.
 * Zero network cost, zero CORS issues, razor sharp at every viewport size.
 */
export function PhotoWatermark({ size = 'md', className = '' }: PhotoWatermarkProps) {
  const pixelSize = size === 'sm' ? 62 : size === 'lg' ? 168 : 108;
  const opacityClass = size === 'sm' ? 'opacity-40' : size === 'lg' ? 'opacity-45' : 'opacity-42';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 z-10 flex items-center justify-center ${className}`}
    >
      <BrandLogoMark
        variant="watermark"
        size={pixelSize}
        className={`${opacityClass} drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)]`}
      />
    </div>
  );
}
