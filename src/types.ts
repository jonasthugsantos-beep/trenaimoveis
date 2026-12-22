export interface BrokerConfig {
  nome: string;
  nomeExibicao: string;
  instagram: string;
  instagramUrl: string;
  cidadeAtuacao: string;
  creci: string;
  telefone: string;
  telefoneComercial?: string;
  telefoneLink: string;
  whatsappConfirmado: boolean;
  whatsappNumero: string;
  email?: string;
  endereco?: string;
  linkBio?: string;
  biografia: string;
  categoriasDestaque: string[];
  fotoCorretorUrl: string;
  videoEntradaDesktopUrl: string;
  videoEntradaMobileUrl: string;
  capaEntradaUrl: string;
  googleAnalyticsId?: string;
  googleAdsId?: string;
  googleAdsConversionLabel?: string;
  googleTagManagerId?: string;
}

export interface PropertyItem {
  id: string;
  titulo: string;
  descricao: string;
  preco: number | null;
  precoOriginal?: number | null;
  sobConsulta: boolean;
  finalidade: 'venda' | 'aluguel';
  tipo: string;
  empreendimento?: string;
  endereco?: string;
  bairro: string;
  cidade: string;
  iptu?: number | null;
  condominio?: number | null;
  quartos: number;
  suites: number;
  banheiros: number;
  vagas: number;
  areaM2: number;
  areaTotalM2?: number | null;
  areaTerrenoM2?: number | null;
  areaConstruidaM2?: number | null;
  dimensoes?: string;
  codigo: string;
  diferenciais: string[];
  caracteristicasEmpreendimento?: string[];
  destaque: boolean;
  status: 'publicado' | 'oculto';
  ordem: number;
  fotos: string[];
  capaUrl: string;
  videoUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface TypologyItem {
  id: string;
  nome: string;
  quartos: number;
  suites: number;
  areaM2: number;
  precoAPartir: number | null;
  sobConsulta: boolean;
}

export interface DevelopmentItem {
  id: string;
  nome: string;
  construtora: string;
  bairro: string;
  cidade: string;
  statusObra: 'lançamento' | 'em obras' | 'pronto';
  entregaPrevista: string;
  descricao: string;
  diferenciais: string[];
  destaque: boolean;
  status: 'publicado' | 'oculto';
  ordem: number;
  fotos: string[];
  capaUrl: string;
  videoUrl: string;
  tipologias: TypologyItem[];
  createdAt: string;
  updatedAt: string;
}

export type LeadStatus =
  | 'novo'
  | 'em_atendimento'
  | 'visita_agendada'
  | 'convertido'
  | 'arquivado';

export type LeadOrigin =
  | 'Google Ads'
  | 'Google Orgânico'
  | 'Site Direto'
  | 'Instagram'
  | 'Outro';

export interface LeadItem {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  interesse: string;
  bairro: string;
  imovelId?: string;
  imovelTitulo?: string;
  mensagem: string;
  origem: LeadOrigin;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  gclid: string;
  referrer: string;
  landingPage: string;
  status: LeadStatus;
  notas: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsData {
  totalViews: number;
  propertyViews: Record<string, number>;
  developmentViews: Record<string, number>;
  dailyViews: Record<string, number>;
  sourceViews: Record<string, number>;
}

export const INITIAL_ANALYTICS: AnalyticsData = {
  totalViews: 0,
  propertyViews: {},
  developmentViews: {},
  dailyViews: {},
  sourceViews: {},
};

export const INITIAL_CONFIG: BrokerConfig = {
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
