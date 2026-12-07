import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { exportToCsv } from '../../utils/export';
import {
  computeApplicationScore,
  computeJourneyProgress,
  computeObjectiveProgress,
  computeObjectiveStatus,
  formatDateFr,
  formatMGA,
  REFERENCE_TODAY,
} from '../../utils/formatters';

type ReportType =
  | 'programme'
  | 'candidatures'
  | 'entrepreneurs'
  | 'coaching'
  | 'progression'
  | 'fin_incubation';

const REPORT_TYPES: { id: ReportType; label: string; description: string }[] = [
  {
    id: 'programme',
    label: "Rapport d'un programme",
    description: 'Synthèse exécutive de cohorte, places, candidatures et résultats.',
  },
  {
    id: 'candidatures',
    label: 'Rapport des candidatures',
    description: 'Liste des dossiers déposés, scores indicatifs et décisions.',
  },
  {
    id: 'entrepreneurs',
    label: 'Rapport des entrepreneurs',
    description: 'Portefeuille accompagné, stades, emplois et chiffres d’affaires.',
  },
  {
    id: 'coaching',
    label: 'Rapport de coaching',
    description: 'Volume de séances par coach, thématiques et comptes rendus.',
  },
  {
    id: 'progression',
    label: 'Rapport de progression',
    description: 'Avancement des parcours et atteinte des objectifs mesurables.',
  },
  {
    id: 'fin_incubation',
    label: "Rapport de fin d'incubation",
    description: 'Bilan des parcours terminés, formalisations et financements.',
  },
];

export const ReportsPage: React.FC = () => {
  const { data, notify } = useAppStore();

  const [reportType, setReportType] = useState<ReportType>('programme');
  const [period, setPeriod] = useState<'T4 2026' | 'Année 2026' | 'Tous'>('Année 2026');
  const [programId, setProgramId] = useState<string>('Tous');
  const [coachId, setCoachId] = useState<string>('Tous');
  const [statusFilter, setStatusFilter] = useState<string>('Tous');

  const coaches = data.team.filter((m) => m.role === 'Coach');

  const matchesPeriod = (iso: string) => {
    if (period === 'Tous') return true;
    if (period === 'Année 2026') return iso.startsWith('2026');
    return iso >= '2026-10-01';
  };

  // Génération dynamique des lignes du rapport
  const reportPayload = useMemo(() => {
    const selectedProg = data.programs.find((p) => p.id === programId);

    if (reportType === 'candidatures') {
      const rows = data.applications.filter((a) => {
        const mp = programId === 'Tous' || a.programId === programId;
        const ms = statusFilter === 'Tous' || a.status === statusFilter;
        return mp && ms && matchesPeriod(a.submittedAt);
      });
      return {
        title: 'Rapport des candidatures',
        headers: ['Référence', 'Candidat', 'Projet', 'Secteur', 'Programme', 'Date', 'Score', 'Statut'],
        rows: rows.map((a) => [
          a.reference,
          a.candidateName,
          a.projectName,
          a.sector,
          data.programs.find((p) => p.id === a.programId)?.name ?? '—',
          formatDateFr(a.submittedAt),
          computeApplicationScore(a) ?? '—',
          a.status,
        ]),
        summary: `${rows.length} candidature(s) · ${
          rows.filter((r) => r.status === 'Acceptée').length
        } acceptée(s) · ${rows.filter((r) => r.status === 'Refusée').length} refusée(s).`,
      };
    }

    if (reportType === 'entrepreneurs' || reportType === 'fin_incubation') {
      const rows = data.entrepreneurs.filter((e) => {
        if (reportType === 'fin_incubation' && e.status !== 'Diplômé') return false;
        const mp = programId === 'Tous' || e.programId === programId;
        const mc = coachId === 'Tous' || e.coachId === coachId;
        const ms = statusFilter === 'Tous' || e.status === statusFilter;
        return mp && mc && ms;
      });
      return {
        title:
          reportType === 'fin_incubation'
            ? "Rapport de fin d'incubation"
            : 'Rapport des entrepreneurs',
        headers: [
          'Entrepreneur',
          'Entreprise',
          'Programme',
          'Coach',
          'Stade',
          'Emplois',
          'CA déclaré (MGA)',
          'Financement (MGA)',
          'Statut',
        ],
        rows: rows.map((e) => [
          e.fullName,
          e.companyName,
          data.programs.find((p) => p.id === e.programId)?.name ?? '—',
          data.team.find((m) => m.id === e.coachId)?.fullName ?? '—',
          e.developmentStage,
          e.jobsCreated,
          formatMGA(e.annualRevenueMGA),
          e.fundingObtained ? formatMGA(e.fundingAmountMGA) : '0 MGA',
          e.status,
        ]),
        summary: `${rows.length} entrepreneur(s) · ${rows.reduce(
          (a, b) => a + b.jobsCreated,
          0
        )} emplois · ${formatMGA(rows.reduce((a, b) => a + b.fundingAmountMGA, 0))} financés.`,
      };
    }

    if (reportType === 'coaching') {
      const rows = data.sessions.filter((s) => {
        const ent = data.entrepreneurs.find((e) => e.id === s.entrepreneurId);
        const mp = programId === 'Tous' || ent?.programId === programId;
        const mc = coachId === 'Tous' || s.coachId === coachId;
        const ms = statusFilter === 'Tous' || s.status === statusFilter;
        return mp && mc && ms && matchesPeriod(s.date);
      });
      return {
        title: 'Rapport de coaching',
        headers: ['Date', 'Heure', 'Entrepreneur', 'Coach', 'Thématique', 'Sujet', 'Durée (min)', 'Statut'],
        rows: rows.map((s) => [
          formatDateFr(s.date),
          s.time,
          data.entrepreneurs.find((e) => e.id === s.entrepreneurId)?.fullName ?? '—',
          data.team.find((m) => m.id === s.coachId)?.fullName ?? '—',
          s.type,
          s.subject,
          s.durationMinutes,
          s.status,
        ]),
        summary: `${rows.length} séance(s) · ${
          rows.filter((r) => r.status === 'Réalisée').length
        } réalisée(s) · ${rows.reduce((a, b) => a + b.durationMinutes, 0)} minutes cumulées.`,
      };
    }

    if (reportType === 'progression') {
      const rows = data.objectives.filter((o) => {
        const ent = data.entrepreneurs.find((e) => e.id === o.entrepreneurId);
        const mp = programId === 'Tous' || ent?.programId === programId;
        const mc = coachId === 'Tous' || ent?.coachId === coachId;
        const st = computeObjectiveStatus(o);
        const ms = statusFilter === 'Tous' || st === statusFilter;
        return mp && mc && ms;
      });
      return {
        title: 'Rapport de progression des objectifs',
        headers: [
          'Entrepreneur',
          'Objectif',
          'Catégorie',
          'Actuel / Cible',
          'Progression',
          'Échéance',
          'Statut',
        ],
        rows: rows.map((o) => [
          data.entrepreneurs.find((e) => e.id === o.entrepreneurId)?.fullName ?? '—',
          o.title,
          o.category,
          `${o.currentValue} / ${o.targetValue} ${o.unit}`,
          `${computeObjectiveProgress(o)} %`,
          formatDateFr(o.deadline),
          computeObjectiveStatus(o),
        ]),
        summary: `${rows.length} objectif(s) analysé(s) · ${
          rows.filter((o) => computeObjectiveStatus(o) === 'Atteint').length
        } atteint(s) · ${
          rows.filter((o) => computeObjectiveStatus(o) === 'En retard').length
        } en retard.`,
      };
    }

    // Rapport d'un programme
    const progs = selectedProg ? [selectedProg] : data.programs;
    return {
      title: selectedProg
        ? `Rapport du programme — ${selectedProg.name}`
        : 'Rapport consolidé des programmes',
      headers: [
        'Code',
        'Programme',
        'Période',
        'Candidatures',
        'Admis / Places',
        'Progression moyenne',
        'Emplois',
        'Statut',
      ],
      rows: progs.map((p) => {
        const apps = data.applications.filter((a) => a.programId === p.id).length;
        const ents = data.entrepreneurs.filter((e) => e.programId === p.id);
        const journeys = data.journeys.filter((j) => j.programId === p.id);
        const avg =
          journeys.length > 0
            ? Math.round(
                journeys.reduce((acc, j) => acc + computeJourneyProgress(j), 0) /
                  journeys.length
              )
            : 0;
        const jobs = ents.reduce((acc, e) => acc + e.jobsCreated, 0);
        return [
          p.code,
          p.name,
          `${formatDateFr(p.startDate)} – ${formatDateFr(p.endDate)}`,
          apps,
          `${ents.length} / ${p.capacity}`,
          `${avg} %`,
          jobs,
          p.status,
        ];
      }),
      summary: `${progs.length} programme(s) · ${data.entrepreneurs.length} entrepreneurs suivis au total.`,
    };
  }, [reportType, period, programId, coachId, statusFilter, data]);

  const handleExportCsv = () => {
    exportToCsv(
      `incubatrack-${reportType}-${REFERENCE_TODAY}.csv`,
      reportPayload.headers,
      reportPayload.rows
    );
    notify('success', 'Export CSV téléchargé');
  };

  const handleExportPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1 no-print">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">Rapports</h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            Générez des synthèses institutionnelles à partir des données réelles du prototype.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#FFFFFF] dark:bg-[#292D33] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-[#426B78] dark:text-[#6F929C]" />
            <span>Exporter CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Exporter PDF / Imprimer</span>
          </button>
        </div>
      </div>

      {/* Sélecteur de modèle de rapport + Filtres */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 no-print">
        <div className="lg:col-span-4 panel-surface overflow-hidden divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
          {REPORT_TYPES.map((rt) => (
            <button
              key={rt.id}
              type="button"
              onClick={() => {
                setReportType(rt.id);
                setStatusFilter('Tous');
              }}
              className={`w-full text-left px-4 py-3 transition-colors ${
                reportType === rt.id
                  ? 'bg-[#426B78]/10 dark:bg-[#426B78]/25'
                  : 'hover:bg-[#F0F1F3]/50 dark:hover:bg-[#17191D]/40'
              }`}
            >
              <div className="text-sm font-semibold">{rt.label}</div>
              <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                {rt.description}
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 panel-surface p-4 sm:p-5 space-y-4 self-start">
          <h2 className="text-sm font-semibold font-display">Paramètres du rapport</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                Période
              </label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as typeof period)}
                className="w-full text-xs px-3 py-2 rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="T4 2026">T4 2026</option>
                <option value="Année 2026">Année 2026</option>
                <option value="Tous">Toutes périodes</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                Programme
              </label>
              <select
                value={programId}
                onChange={(e) => setProgramId(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="Tous">Tous</option>
                {data.programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                Coach
              </label>
              <select
                value={coachId}
                onChange={(e) => setCoachId(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="Tous">Tous</option>
                {coaches.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                Statut
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="Tous">Tous</option>
                {reportType === 'candidatures' &&
                  ['Soumise', 'En évaluation', 'Acceptée', 'Refusée', "Liste d'attente"].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                {reportType === 'entrepreneurs' &&
                  ['Actif', 'En pause', 'Diplômé'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                {reportType === 'coaching' &&
                  ['Planifiée', 'Réalisée', 'Annulée'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                {reportType === 'progression' &&
                  ['En cours', 'En retard', 'Atteint'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Aperçu structuré du rapport */}
      <section className="panel-surface p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3.5 border-b border-[#E2E5E9] dark:border-[#363C44]">
          <div>
            <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
              {data.settings.organizationName} · Généré le {formatDateFr(REFERENCE_TODAY)}
            </div>
            <h2 className="text-lg sm:text-xl font-bold font-display mt-0.5">{reportPayload.title}</h2>
          </div>
          <div className="text-xs font-medium text-[#426B78] dark:text-[#6F929C] tabular-nums">
            {reportPayload.summary}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#22252A] text-[11.5px] text-[#4B5563] dark:text-[#A5B4C5]">
                {reportPayload.headers.map((h) => (
                  <th key={h} className="px-3 py-2.5 font-semibold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] text-xs sm:text-sm">
              {reportPayload.rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={reportPayload.headers.length}
                    className="px-3 py-6 text-center text-[#4B5563] dark:text-[#A5B4C5]"
                  >
                    Aucune donnée ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              ) : (
                reportPayload.rows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2.5 tabular-nums">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
