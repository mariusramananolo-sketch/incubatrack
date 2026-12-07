import {
  Application,
  Journey,
  Objective,
  ObjectiveStatus,
  ProgramEvaluation,
} from '../types';

export const REFERENCE_TODAY = '2026-12-04';

export function formatDateFr(isoDate?: string | null): string {
  if (!isoDate) return '—';
  const normalized = isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateShortFr(isoDate?: string | null): string {
  if (!isoDate) return '—';
  const normalized = isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function formatDateTimeFr(isoDate?: string | null): string {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function formatMGA(amount: number): string {
  return (
    new Intl.NumberFormat('fr-FR', {
      maximumFractionDigits: 0,
    }).format(amount) + ' MGA'
  );
}

export function formatCompactMGA(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(1).replace('.', ',')} Md MGA`;
  }
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace('.', ',')} M MGA`;
  }
  return formatMGA(amount);
}

export function computeApplicationScore(app: Application): number | null {
  if (!app.evaluations || app.evaluations.length === 0) return null;
  const evalAverages = app.evaluations.map((ev) => {
    if (!ev.scores.length) return 0;
    const sum = ev.scores.reduce((acc, s) => acc + s.score, 0);
    return (sum / (ev.scores.length * 20)) * 100;
  });
  const total = evalAverages.reduce((a, b) => a + b, 0) / evalAverages.length;
  return Math.round(total);
}

export function computeJourneyProgress(journey?: Journey): number {
  if (!journey || journey.stages.length === 0) return 0;
  const completed = journey.stages.filter((s) => s.status === 'Terminée').length;
  const inProgress = journey.stages.filter((s) => s.status === 'En cours').length;
  return Math.round(((completed + inProgress * 0.4) / journey.stages.length) * 100);
}

export function computeObjectiveProgress(obj: Objective): number {
  const span = obj.targetValue - obj.initialValue;
  if (span <= 0) {
    return obj.currentValue >= obj.targetValue ? 100 : 0;
  }
  const raw = ((obj.currentValue - obj.initialValue) / span) * 100;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function computeObjectiveStatus(obj: Objective): ObjectiveStatus {
  if (obj.currentValue >= obj.targetValue) {
    return 'Atteint';
  }
  if (obj.deadline < REFERENCE_TODAY) {
    return 'En retard';
  }
  if (obj.currentValue <= obj.initialValue && obj.measurements.length <= 1) {
    return 'Non démarré';
  }
  return 'En cours';
}

export function computeEvaluationAverage(ev: ProgramEvaluation): number {
  if (!ev.criteria.length) return 0;
  const sum = ev.criteria.reduce((acc, c) => acc + c.score, 0);
  return Number((sum / ev.criteria.length).toFixed(1));
}

export function daysBetween(startIso: string, endIso: string): number {
  const a = new Date(`${startIso.slice(0, 10)}T00:00:00`).getTime();
  const b = new Date(`${endIso.slice(0, 10)}T00:00:00`).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}
