import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { put, list, del } from '@vercel/blob';
import type {
  AnalyticsData,
  BrokerConfig,
  DevelopmentItem,
  LeadItem,
  PropertyItem,
} from '../../src/types.js';
import { SEED_IMOVEIS } from '../../src/data/seedImoveis.js';

interface SeedState {
  imoveisSeededV1?: boolean;
}

const DEFAULT_CONFIG: BrokerConfig = {
  nome: 'Trena Imóveis',
  nomeExibicao: 'Trena Imóveis | Imobiliária',
  instagram: '@trenaimoveis',
  instagramUrl: 'https://www.instagram.com/trenaimoveis/',
  cidadeAtuacao: 'Mogi das Cruzes - SP',
  creci: 'CRECI: 34723-J',
  telefone: '(11) 99796-5132',
  telefoneComercial: '(11) 4566-5220',
  telefoneLink: 'https://wa.me/5511997965132',
  whatsappConfirmado: true,
  whatsappNumero: '5511997965132',
  email: 'atendimento@trenaimoveis.com.br',
  endereco: 'Rua Mariana Najar, 700 - Sala 205 A, Vila Nova Socorro, Mogi das Cruzes - SP',
  linkBio: 'https://linktr.ee/claudiomogi',
  biografia:
    '🏡 | Imóveis Alto Padrão\n🎖 | +16 anos de excelência\n🤝 | +700 imóveis vendidos nos últimos 15 anos\n📄 | CRECI: 34723-J\nSaiba mais clicando aqui 👇',
  categoriasDestaque: [
    'M. ESSENCE',
    'VEREDAS',
    'MONTEREY V.',
    'REAL PARK',
    'BELLA CITTÁ',
    'CESAR DE SOUZA',
  ],
  fotoCorretorUrl: '',
  videoEntradaDesktopUrl: '',
  videoEntradaMobileUrl: '',
  capaEntradaUrl: '',
  googleAnalyticsId: '',
  googleAdsId: '',
  googleAdsConversionLabel: '',
  googleTagManagerId: '',
};

const DEFAULT_ANALYTICS: AnalyticsData = {
  totalViews: 0,
  propertyViews: {},
  developmentViews: {},
  dailyViews: {},
  sourceViews: {},
};

const BUNDLED_DATA_DIR = path.resolve(process.cwd(), 'data');
const IS_VERCEL_RUNTIME = Boolean(
  process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME
);

function getWritableDataDir(): string {
  if (IS_VERCEL_RUNTIME) {
    return path.join(os.tmpdir(), 'rk-data');
  }
  return BUNDLED_DATA_DIR;
}

function getUploadsDir(): string {
  return path.join(getWritableDataDir(), 'uploads');
}

function hasBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN && process.env.BLOB_READ_WRITE_TOKEN.trim().length > 0);
}

function ensureLocalDirs(): void {
  const dataDir = getWritableDataDir();
  const uploadsDir = getUploadsDir();
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
}

function readBundledSeed<T>(filename: string, fallback: T): T {
  const bundledPath = path.resolve(BUNDLED_DATA_DIR, filename);
  if (fs.existsSync(bundledPath)) {
    try {
      return JSON.parse(fs.readFileSync(bundledPath, 'utf8')) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

async function readJsonFromBlob<T>(key: string, fallback: T): Promise<T> {
  const { blobs } = await list({ prefix: key });
  const exact = blobs.find((b) => b.pathname === key);
  if (!exact) {
    await put(key, JSON.stringify(fallback, null, 2), {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 60,
    });
    return fallback;
  }
  const url = new URL(exact.url);
  url.searchParams.set('_t', String(Date.now()));
  const res = await fetch(url.toString(), { cache: 'no-store' });
  if (!res.ok) return fallback;
  return (await res.json()) as T;
}

async function writeJsonToBlob<T>(key: string, backupKey: string, data: T): Promise<void> {
  try {
    const { blobs } = await list({ prefix: key });
    const existing = blobs.find((b) => b.pathname === key);
    if (existing) {
      const res = await fetch(`${existing.url}?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const previousBody = await res.text();
        await put(backupKey, previousBody, {
          access: 'public',
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: 'application/json',
          cacheControlMaxAge: 60,
        });
      }
    }
  } catch {
    // Non-blocking backup best-effort
  }

  await put(key, JSON.stringify(data, null, 2), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  });
}

function readJsonLocal<T>(filename: string, fallback: T): T {
  try {
    ensureLocalDirs();
    const filePath = path.resolve(getWritableDataDir(), filename);
    if (!fs.existsSync(filePath)) {
      const seed = readBundledSeed(filename, fallback);
      fs.writeFileSync(filePath, JSON.stringify(seed, null, 2), 'utf8');
      return seed;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return readBundledSeed(filename, fallback);
  }
}

function writeJsonLocal<T>(filename: string, backupFilename: string, data: T): void {
  ensureLocalDirs();
  const dataDir = getWritableDataDir();
  const filePath = path.resolve(dataDir, filename);
  const backupPath = path.resolve(dataDir, backupFilename);
  if (fs.existsSync(filePath)) {
    fs.copyFileSync(filePath, backupPath);
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

async function readSeedState(): Promise<SeedState> {
  try {
    if (hasBlobToken()) {
      const { blobs } = await list({ prefix: 'seed-state.json' });
      const exact = blobs.find((b) => b.pathname === 'seed-state.json');
      if (!exact) return {};
      const url = new URL(exact.url);
      url.searchParams.set('_t', String(Date.now()));
      const res = await fetch(url.toString(), { cache: 'no-store' });
      if (!res.ok) return {};
      return (await res.json()) as SeedState;
    }
    return readJsonLocal<SeedState>('seed-state.json', {});
  } catch {
    return {};
  }
}

async function writeSeedState(state: SeedState): Promise<void> {
  try {
    if (hasBlobToken()) {
      await put('seed-state.json', JSON.stringify(state, null, 2), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
        cacheControlMaxAge: 60,
      });
    } else {
      ensureLocalDirs();
      const filePath = path.resolve(getWritableDataDir(), 'seed-state.json');
      fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf8');
    }
  } catch {
    // Non-blocking seed state persistence
  }
}

export async function getImoveis(): Promise<PropertyItem[]> {
  if (hasBlobToken()) {
    const existing = await readJsonFromBlob<PropertyItem[]>('imoveis.json', SEED_IMOVEIS);
    if (Array.isArray(existing) && existing.length > 0) {
      return existing;
    }
    const seedState = await readSeedState();
    if (!seedState.imoveisSeededV1) {
      await writeJsonToBlob('imoveis.json', 'imoveis.backup.json', SEED_IMOVEIS);
      await writeSeedState({ ...seedState, imoveisSeededV1: true });
      return SEED_IMOVEIS;
    }
    return Array.isArray(existing) ? existing : [];
  }

  const localItems = readJsonLocal<PropertyItem[]>('imoveis.json', SEED_IMOVEIS);
  if (Array.isArray(localItems) && localItems.length > 0) {
    return localItems;
  }
  const seedState = await readSeedState();
  if (!seedState.imoveisSeededV1) {
    try {
      writeJsonLocal('imoveis.json', 'imoveis.backup.json', SEED_IMOVEIS);
      await writeSeedState({ ...seedState, imoveisSeededV1: true });
    } catch {
      // Ephemeral fallback still returns bundled seed items
    }
    return SEED_IMOVEIS;
  }
  return Array.isArray(localItems) ? localItems : [];
}

export async function saveImoveis(items: PropertyItem[]): Promise<void> {
  const sorted = [...items].sort((a, b) => a.ordem - b.ordem);
  if (hasBlobToken()) {
    await writeJsonToBlob('imoveis.json', 'imoveis.backup.json', sorted);
  } else {
    writeJsonLocal('imoveis.json', 'imoveis.backup.json', sorted);
  }
  await writeSeedState({ imoveisSeededV1: true });
}

export async function getEmpreendimentos(): Promise<DevelopmentItem[]> {
  if (hasBlobToken()) {
    return readJsonFromBlob<DevelopmentItem[]>('empreendimentos.json', []);
  }
  return readJsonLocal<DevelopmentItem[]>('empreendimentos.json', []);
}

export async function saveEmpreendimentos(items: DevelopmentItem[]): Promise<void> {
  const sorted = [...items].sort((a, b) => a.ordem - b.ordem);
  if (hasBlobToken()) {
    await writeJsonToBlob('empreendimentos.json', 'empreendimentos.backup.json', sorted);
  } else {
    writeJsonLocal('empreendimentos.json', 'empreendimentos.backup.json', sorted);
  }
}

export async function getConfiguracao(): Promise<BrokerConfig> {
  if (hasBlobToken()) {
    const saved = await readJsonFromBlob<Partial<BrokerConfig>>('configuracao.json', DEFAULT_CONFIG);
    return { ...DEFAULT_CONFIG, ...saved };
  }
  const saved = readJsonLocal<Partial<BrokerConfig>>('configuracao.json', DEFAULT_CONFIG);
  return { ...DEFAULT_CONFIG, ...saved };
}

export async function saveConfiguracao(config: BrokerConfig): Promise<void> {
  if (hasBlobToken()) {
    await writeJsonToBlob('configuracao.json', 'configuracao.backup.json', config);
  } else {
    writeJsonLocal('configuracao.json', 'configuracao.backup.json', config);
  }
}

export async function getLeads(): Promise<LeadItem[]> {
  if (hasBlobToken()) {
    return readJsonFromBlob<LeadItem[]>('leads.json', []);
  }
  return readJsonLocal<LeadItem[]>('leads.json', []);
}

export async function saveLeads(items: LeadItem[]): Promise<void> {
  const sorted = [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  if (hasBlobToken()) {
    await writeJsonToBlob('leads.json', 'leads.backup.json', sorted);
  } else {
    writeJsonLocal('leads.json', 'leads.backup.json', sorted);
  }
}

export async function getAnalytics(): Promise<AnalyticsData> {
  if (hasBlobToken()) {
    const data = await readJsonFromBlob<Partial<AnalyticsData>>('analytics.json', DEFAULT_ANALYTICS);
    return { ...DEFAULT_ANALYTICS, ...data };
  }
  const data = readJsonLocal<Partial<AnalyticsData>>('analytics.json', DEFAULT_ANALYTICS);
  return { ...DEFAULT_ANALYTICS, ...data };
}

export async function saveAnalytics(data: AnalyticsData): Promise<void> {
  if (hasBlobToken()) {
    await writeJsonToBlob('analytics.json', 'analytics.backup.json', data);
  } else {
    writeJsonLocal('analytics.json', 'analytics.backup.json', data);
  }
}

export async function storeUploadedBuffer(
  buffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<string> {
  const safeExt = path.extname(originalName).replace(/[^a-zA-Z0-9.]/g, '').slice(0, 12) || '.bin';
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;

  if (hasBlobToken()) {
    const blob = await put(`midia/${uniqueName}`, buffer, {
      access: 'public',
      contentType: mimeType,
      addRandomSuffix: false,
    });
    return blob.url;
  }

  ensureLocalDirs();
  const uploadsDir = getUploadsDir();
  const targetPath = path.resolve(uploadsDir, uniqueName);
  if (!targetPath.startsWith(uploadsDir + path.sep)) {
    throw new Error('Caminho de upload inválido');
  }
  fs.writeFileSync(targetPath, buffer);
  return `/api/uploads/${uniqueName}`;
}

export async function deleteStoredMedia(urls: string[]): Promise<void> {
  const validUrls = urls.filter((u) => typeof u === 'string' && u.length > 0);
  if (validUrls.length === 0) return;

  if (hasBlobToken()) {
    const blobUrls = validUrls.filter((u) => u.startsWith('https://'));
    if (blobUrls.length > 0) {
      try {
        await del(blobUrls);
      } catch {
        // Ignore missing/already deleted blobs
      }
    }
    return;
  }

  ensureLocalDirs();
  const uploadsDir = getUploadsDir();
  for (const url of validUrls) {
    if (url.startsWith('/api/uploads/')) {
      const filename = path.basename(url.slice('/api/uploads/'.length));
      const target = path.resolve(uploadsDir, filename);
      if (target.startsWith(uploadsDir + path.sep) && fs.existsSync(target)) {
        try {
          fs.unlinkSync(target);
        } catch {
          // Best-effort cleanup
        }
      }
    }
  }
}

export function getStorageStatus(): { mode: 'vercel-blob' | 'vercel-temp' | 'local-json' } {
  if (hasBlobToken()) return { mode: 'vercel-blob' };
  if (IS_VERCEL_RUNTIME) return { mode: 'vercel-temp' };
  return { mode: 'local-json' };
}
