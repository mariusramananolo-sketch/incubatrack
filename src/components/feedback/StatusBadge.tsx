import React from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  FileEdit,
  PauseCircle,
  XCircle,
} from 'lucide-react';

type Tone = 'valid' | 'petrol' | 'copper' | 'attention' | 'alert' | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone?: Tone;
}

function inferTone(label: string): Tone {
  const lower = label.toLowerCase();
  if (
    lower.includes('accept') ||
    lower.includes('actif') ||
    lower.includes('termin') ||
    lower.includes('atteint') ||
    lower.includes('réalis') ||
    lower.includes('favorable') ||
    lower.includes('diplômé')
  ) {
    return 'valid';
  }
  if (
    lower.includes('retard') ||
    lower.includes('refus') ||
    lower.includes('abandon') ||
    lower.includes('annul') ||
    lower.includes('défavorable')
  ) {
    return 'alert';
  }
  if (
    lower.includes('attente') ||
    lower.includes('pause') ||
    lower.includes('suspendu') ||
    lower.includes('examiner') ||
    lower.includes('réserv') ||
    lower.includes('préparation')
  ) {
    return 'attention';
  }
  if (
    lower.includes('entretien') ||
    lower.includes('planifi') ||
    lower.includes('évaluation') ||
    lower.includes('en cours') ||
    lower.includes('soumise')
  ) {
    return 'petrol';
  }
  if (lower.includes('post-incubation')) {
    return 'copper';
  }
  return 'neutral';
}

const TONE_CLASSES: Record<Tone, string> = {
  valid: 'text-[#3F6B56] dark:text-[#78AD92]',
  petrol: 'text-[#426B78] dark:text-[#8BB0BC]',
  copper: 'text-[#8F6547] dark:text-[#CFA382]',
  attention: 'text-[#9A682F] dark:text-[#DCA66A]',
  alert: 'text-[#9B4B4B] dark:text-[#D98888]',
  neutral: 'text-[#4B5563] dark:text-[#A5B4C5]',
};

function renderIcon(tone: Tone, label: string) {
  const lower = label.toLowerCase();
  const cls = 'w-3.5 h-3.5 shrink-0';
  if (lower.includes('brouillon') || lower.includes('non démarré') || lower.includes('à venir')) {
    return <FileEdit className={cls} aria-hidden="true" />;
  }
  if (lower.includes('entretien') || lower.includes('planifi')) {
    return <Calendar className={cls} aria-hidden="true" />;
  }
  if (lower.includes('pause') || lower.includes('suspendu')) {
    return <PauseCircle className={cls} aria-hidden="true" />;
  }
  if (tone === 'valid') return <CheckCircle2 className={cls} aria-hidden="true" />;
  if (tone === 'alert' && (lower.includes('refus') || lower.includes('annul') || lower.includes('abandon'))) {
    return <XCircle className={cls} aria-hidden="true" />;
  }
  if (tone === 'alert' || tone === 'attention') return <AlertTriangle className={cls} aria-hidden="true" />;
  return <Clock className={cls} aria-hidden="true" />;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, tone }) => {
  const resolvedTone = tone ?? inferTone(label);
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${TONE_CLASSES[resolvedTone]}`}
    >
      {renderIcon(resolvedTone, label)}
      <span>{label}</span>
    </span>
  );
};
