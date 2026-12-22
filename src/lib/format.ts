import type { BrokerConfig } from '../types';

export function formatBRL(value: number | null | undefined, sobConsulta?: boolean): string {
  if (sobConsulta || value === null || value === undefined || value <= 0) {
    return 'Sob consulta';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatArea(m2: number | null | undefined): string {
  if (!m2 || m2 <= 0) return '—';
  return `${new Intl.NumberFormat('pt-BR').format(m2)} m²`;
}

export function normalizeWhatsAppDigits(phoneDigits: string): string {
  const digits = (phoneDigits || '').replace(/\D/g, '');
  if (!digits) return '5511997965132';
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function buildWhatsAppLink(phoneDigits: string, message?: string): string {
  const clean = normalizeWhatsAppDigits(phoneDigits);
  if (message && message.trim().length > 0) {
    return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${clean}`;
}

export function getBrokerWhatsAppUrl(config: BrokerConfig, message?: string): string {
  return buildWhatsAppLink(config.whatsappNumero || config.telefone || '5511997965132', message);
}

export function formatBRLWithCents(value: number | null | undefined): string {
  if (value === null || value === undefined || value <= 0) {
    return '—';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function getYouTubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/);
  if (shortsMatch) {
    return `https://www.youtube.com/embed/${shortsMatch[1]}?rel=0&modestbranding=1`;
  }
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
  if (watchMatch && trimmed.includes('youtube.com')) {
    return `https://www.youtube.com/embed/${watchMatch[1]}?rel=0&modestbranding=1`;
  }
  const shortLinkMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
  if (shortLinkMatch) {
    return `https://www.youtube.com/embed/${shortLinkMatch[1]}?rel=0&modestbranding=1`;
  }
  const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/);
  if (embedMatch) {
    return trimmed;
  }
  return null;
}

export function isReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
