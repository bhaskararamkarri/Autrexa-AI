export interface OnboardingBrief {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  projectScope: string;
  challenges: string;
  budget: string;
  submittedAt: string;
  status: 'New' | 'Reviewed' | 'Scheduled';
}

export interface PortalAgent {
  id: string;
  client: string;
  workflow: string;
  region: string;
  status: 'Optimal' | 'Warning' | 'Paused';
  uptime: string;
  latency: string;
  tasksMo: string;
}

export interface PortalLog {
  id: string;
  type: 'Alert' | 'Update' | 'Success';
  msg: string;
  time: string;
}

export interface PortalSettings {
  agencyName: string;
  defaultRegion: string;
  alertThresholdMs: number;
  autoScaling: boolean;
  emailNotifications: boolean;
}

const BRIEFS_KEY = 'outcome_origin_briefs';
const AGENTS_KEY = 'outcome_origin_portal_agents';
const LOGS_KEY = 'outcome_origin_portal_logs';
const SETTINGS_KEY = 'outcome_origin_portal_settings';

export const DEFAULT_AGENTS: PortalAgent[] = [
  { id: 'ASTRA-992', client: 'GlobalTech Industries', workflow: 'Lead Qualification', region: 'US-West', status: 'Optimal', uptime: '99.9%', latency: '24ms', tasksMo: '68k' },
  { id: 'ORION-404', client: 'Quantum Financial', workflow: 'Support Triage', region: 'US-East', status: 'Warning', uptime: '98.2%', latency: '150ms', tasksMo: '44k' },
  { id: 'HELIX-771', client: 'Synergy Health', workflow: 'Appointment Sync', region: 'EU-West', status: 'Optimal', uptime: '100%', latency: '18ms', tasksMo: '31k' },
  { id: 'CORTEX-101', client: 'Alpha Logistics', workflow: 'Dispatch Routing', region: 'EU-Central', status: 'Optimal', uptime: '99.9%', latency: '12ms', tasksMo: '28k' },
];

export const DEFAULT_LOGS: PortalLog[] = [
  { id: 'log-1', type: 'Alert', msg: 'API rate limit approaching for ORION-404', time: '10 mins ago' },
  { id: 'log-2', type: 'Update', msg: 'Core system updated to v2.4.1', time: '1 hour ago' },
  { id: 'log-3', type: 'Success', msg: 'New agent deployed for GlobalTech Industries', time: '3 hours ago' },
];

export const DEFAULT_SETTINGS: PortalSettings = {
  agencyName: 'Outcome Origin',
  defaultRegion: 'US-West',
  alertThresholdMs: 120,
  autoScaling: true,
  emailNotifications: true,
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadBriefs(): OnboardingBrief[] {
  return readJson<OnboardingBrief[]>(BRIEFS_KEY, []);
}

export function saveBrief(input: Omit<OnboardingBrief, 'id' | 'submittedAt' | 'status'>): OnboardingBrief {
  const newBrief: OnboardingBrief = {
    ...input,
    id: `OO-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    submittedAt: new Date().toISOString(),
    status: 'New',
  };
  const existing = loadBriefs();
  localStorage.setItem(BRIEFS_KEY, JSON.stringify([newBrief, ...existing]));
  return newBrief;
}

export function updateBriefStatus(id: string, status: OnboardingBrief['status']): OnboardingBrief[] {
  const updated = loadBriefs().map((b) => (b.id === id ? { ...b, status } : b));
  localStorage.setItem(BRIEFS_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteBrief(id: string): OnboardingBrief[] {
  const updated = loadBriefs().filter((b) => b.id !== id);
  localStorage.setItem(BRIEFS_KEY, JSON.stringify(updated));
  return updated;
}

export function loadPortalAgents(): PortalAgent[] {
  return readJson<PortalAgent[]>(AGENTS_KEY, DEFAULT_AGENTS);
}

export function savePortalAgents(agents: PortalAgent[]): void {
  localStorage.setItem(AGENTS_KEY, JSON.stringify(agents));
}

export function loadPortalLogs(): PortalLog[] {
  return readJson<PortalLog[]>(LOGS_KEY, DEFAULT_LOGS);
}

export function savePortalLogs(logs: PortalLog[]): void {
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export function loadPortalSettings(): PortalSettings {
  return readJson<PortalSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
}

export function savePortalSettings(settings: PortalSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
