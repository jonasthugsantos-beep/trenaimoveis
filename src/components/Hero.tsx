import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Instagram, Phone, Play } from 'lucide-react';
import type { BrokerConfig, PropertyItem } from '../types';
import { getBrokerWhatsAppUrl, isReducedMotion } from '../lib/format';
import { BrandLogoMark } from './BrandLogo';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  config: BrokerConfig;
  properties: PropertyItem[];
  ready: boolean;
  onExplore: () => void;
  onRequestVisit: () => void;
}

interface HeroSlide {
  url: string;
  label: string;
  sublabel: string;
}

export function Hero({ config, properties, ready, onExplore, onRequestVisit }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hairlineRef = useRef<HTMLDivElement>(null);
  const logoFloatRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const slides: HeroSlide[] = useMemo(() => {
    const list: HeroSlide[] = [];
    const seen = new Set<string>();

    // Prioritize cover photos from each registered property first
    properties.forEach((p) => {
      const cover = p.capaUrl || p.fotos[0];
      if (cover && !seen.has(cover)) {
        seen.add(cover);
        list.push({
          url: cover,
          label: p.empreendimento || p.bairro || p.cidade,
          sublabel: p.tipo,
        });
      }
    });

    // Add up to 2 extra highlights per property for a rich slideshow without bloat
    properties.forEach((p) => {
      const extras = p.fotos.filter((u) => u && !seen.has(u)).slice(0, 2);
      extras.forEach((url) => {
        seen.add(url);
        list.push({
          url,
          label: p.empreendimento || p.bairro || p.cidade,
          sublabel: p.tipo,
        });
      });
    });

    return list.slice(0, 12);
  }, [properties]);

  useEffect(() => {
    if (slides.length <= 1) {
      setActiveSlide(0);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const activeVideoUrl = isMobile
    ? config.videoEntradaMobileUrl || config.videoEntradaDesktopUrl
    : config.videoEntradaDesktopUrl || config.videoEntradaMobileUrl;

  const hasVideo = Boolean(activeVideoUrl);

  useEffect(() => {
    if (!hasVideo || !videoRef.current) return;
    const el = videoRef.current;
    el.muted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => setAutoplayBlocked(true));
    }
  }, [hasVideo, activeVideoUrl]);

  useEffect(() => {
    if (!ready || isReducedMotion()) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const lines = section.querySelectorAll('.hero-reveal-line');
      if (lines.length > 0) {
        gsap.fromTo(
          lines,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.95,
            stagger: 0.09,
            ease: 'power3.out',
          }
        );
      }

      if (hairlineRef.current) {
        gsap.fromTo(
          hairlineRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.0, delay: 0.15, ease: 'expo.out' }
        );
      }

      if (logoFloatRef.current) {
        gsap.fromTo(
          logoFloatRef.current,
          { scale: 0.92, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1.05, ease: 'power3.out' }
        );

        gsap.to(logoFloatRef.current, {
          y: -10,
          duration: 3.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, sectionRef);

    // Lightweight GPU-only mouse tilt on desktop fine pointers
    let cleanupMouse: (() => void) | undefined;
    if (window.matchMedia('(pointer: fine)').matches && logoFloatRef.current) {
      const target = logoFloatRef.current;
      const xTo = gsap.quickTo(target, 'x', { duration: 0.65, ease: 'power3.out' });
      const rotYTo = gsap.quickTo(target, 'rotationY', { duration: 0.8, ease: 'power3.out' });
      const rotXTo = gsap.quickTo(target, 'rotationX', { duration: 0.8, ease: 'power3.out' });

      const onMove = (e: MouseEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        xTo(nx * 24);
        rotYTo(nx * 12);
        rotXTo(-ny * 8);
      };
      window.addEventListener('mousemove', onMove, { passive: true });
      cleanupMouse = () => window.removeEventListener('mousemove', onMove);
    }

    return () => {
      cleanupMouse?.();
      ctx.revert();
    };
  }, [ready, hasVideo]);

  const handleManualPlay = () => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().then(() => setAutoplayBlocked(false)).catch(() => {});
    }
  };

  const parts = config.nome.trim().split(' ');
  const firstName = parts[0] || 'Trena';
  const restName = parts.slice(1).join(' ') || 'Imóveis';
  const nextSlide = slides.length > 1 ? (activeSlide + 1) % slides.length : -1;
  const prevSlide = slides.length > 1 ? (activeSlide - 1 + slides.length) % slides.length : -1;

  return (
    <section
      id="entrada"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-between pt-24 sm:pt-32 pb-8 sm:pb-12 px-5 sm:px-8 lg:px-12 overflow-hidden bg-[#FAF7F1]"
    >
      {hasVideo ? (
        <div className="absolute inset-0 z-0 overflow-hidden">
          <video
            ref={videoRef}
            src={activeVideoUrl}
            poster={config.capaEntradaUrl || undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FAF7F1] via-[#FAF7F1]/55 to-[#FAF7F1]/35" />
          {autoplayBlocked && (
            <button
              type="button"
              onClick={handleManualPlay}
              aria-label="Reproduzir vídeo de entrada"
              className="absolute bottom-24 right-6 z-20 inline-flex items-center gap-2 px-5 py-2.5 bg-[#FFFDF9]/85 backdrop-blur-md border border-[#B08D4C] text-xs uppercase tracking-[0.16em] text-[#14161A] rounded-full"
            >
              <Play className="w-3.5 h-3.5 text-[#B08D4C]" />
              Reproduzir
            </button>
          )}
        </div>
      ) : slides.length > 0 ? (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
          {slides.map((slide, idx) => {
            const shouldMount = idx === activeSlide || idx === nextSlide || idx === prevSlide || idx === 0;
            if (!shouldMount) return null;
            const isActive = idx === activeSlide;
            return (
              <div
                key={slide.url}
                style={{
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? 'scale(1.04)' : 'scale(1)',
                  transition: 'opacity 1200ms ease-in-out, transform 6500ms ease-out',
                }}
                className="absolute inset-0 will-change-[opacity,transform]"
              >
                <img
                  src={slide.url}
                  alt={slide.label}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  loading={idx === 0 || isActive || idx === nextSlide ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'low'}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
          {/* Soft editorial ivory veil so dark typography and logo stay ultra-crisp over photos */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FAF7F1]/90 via-[#FAF7F1]/72 to-[#FAF7F1]/52" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FAF7F1]/94 via-[#FAF7F1]/32 to-[#FAF7F1]/48" />
        </div>
      ) : (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(176,141,76,0.14),transparent_60%),linear-gradient(to_bottom,#FAF7F1,#FFFDF9,#FAF7F1)]" />
        </div>
      )}

      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex-1 flex flex-col justify-center py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          <div className="lg:col-span-8">
            <div className="overflow-hidden mb-4 sm:mb-6">
              <p className="hero-reveal-line label-editorial text-[#5E574E]">
                Imobiliária · Imóveis Alto Padrão · {config.cidadeAtuacao}
              </p>
            </div>

            <h1 className="font-serif-editorial font-normal text-[#14161A] leading-[0.86] tracking-[-0.03em] text-[clamp(3.6rem,12vw,10.5rem)] [text-wrap:balance]">
              <span className="line-mask">
                <span className="hero-reveal-line inline-block">
                  {firstName}
                </span>
              </span>
              <span className="line-mask">
                <span className="hero-reveal-line inline-block italic text-[#B08D4C]">
                  {restName}
                </span>
              </span>
            </h1>

            <div
              ref={hairlineRef}
              className="mt-7 sm:mt-10 h-[1px] w-full max-w-2xl bg-[#B08D4C]/75 origin-left"
            />

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#4F4A42] font-medium">
              <span>+16 anos de excelência</span>
              <span aria-hidden="true" className="text-[#B08D4C]">·</span>
              <span>+700 imóveis vendidos nos últimos 15 anos</span>
              <span aria-hidden="true" className="text-[#B08D4C]">·</span>
              <span>{config.creci}</span>
            </div>

            {!hasVideo && slides.length > 0 && slides[activeSlide] && (
              <div className="mt-5 inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#FFFDF9]/80 backdrop-blur-sm border border-[#EFE7DA] text-[11px] uppercase tracking-[0.16em] text-[#5E574E]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B08D4C]" />
                <span>
                  {slides[activeSlide].sublabel} · {slides[activeSlide].label}
                </span>
              </div>
            )}
          </div>

          <div
            className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center"
            style={{ perspective: '900px' }}
          >
            <div ref={logoFloatRef} className="select-none">
              <BrandLogoMark
                size={isMobile ? 168 : 300}
                animateStrokes
                className="drop-shadow-[0_14px_32px_rgba(255,253,249,0.8)]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto pt-6 sm:pt-8 border-t border-[#14161A]/12 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={onRequestVisit}
            data-magnetic="true"
            className="inline-flex items-center justify-center px-7 sm:px-8 py-3.5 sm:py-4 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] hover:text-[#FFFDF9] transition-colors duration-300 rounded-full whitespace-nowrap"
          >
            Agendar visita privada
          </button>
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 sm:py-4 border border-[#14161A]/25 bg-[#FFFDF9]/88 backdrop-blur-sm text-xs uppercase tracking-[0.18em] text-[#14161A] hover:border-[#B08D4C] transition-colors duration-300 rounded-full whitespace-nowrap"
          >
            Explorar acervo
          </button>
          <a
            href={getBrokerWhatsAppUrl(
              config,
              `Olá ${config.nome}, vim pelo site e gostaria de atendimento.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 sm:px-6 py-3.5 sm:py-4 border border-[#EFE7DA] bg-[#FFFDF9]/88 text-xs uppercase tracking-[0.16em] text-[#14161A] hover:border-[#B08D4C] transition-colors rounded-full whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-[#B08D4C]" />
            WhatsApp {config.telefone}
          </a>
          <a
            href={config.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3.5 sm:py-4 border border-[#EFE7DA] bg-[#FFFDF9]/88 text-xs uppercase tracking-[0.16em] text-[#14161A] hover:border-[#B08D4C] transition-colors rounded-full whitespace-nowrap"
          >
            <Instagram className="w-3.5 h-3.5 text-[#B08D4C]" />
            {config.instagram}
          </a>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-4">
          {!hasVideo && slides.length > 1 && (
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Fotos dos imóveis">
              {slides.map((s, idx) => (
                <button
                  key={s.url}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeSlide}
                  aria-label={`Ver foto ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeSlide ? 'w-6 bg-[#B08D4C]' : 'w-1.5 bg-[#14161A]/25 hover:bg-[#14161A]/50'
                  }`}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-[#EFE7DA] bg-[#FFFDF9]/80 text-xs uppercase tracking-[0.18em] text-[#5E574E] hover:text-[#14161A] hover:border-[#B08D4C] transition-colors shrink-0"
          >
            <span className="hidden sm:inline">Role para descobrir</span>
            <span className="sm:hidden">Acervo</span>
            <ArrowDown className="w-3.5 h-3.5 text-[#B08D4C]" />
          </button>
        </div>
      </div>
    </section>
  );
}
