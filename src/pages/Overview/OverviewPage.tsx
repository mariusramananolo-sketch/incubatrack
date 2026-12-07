import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  GitBranch,
  Inbox,
  Users,
} from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { useTheme } from '../../hooks/useTheme';
import {
  computeJourneyProgress,
  computeObjectiveStatus,
  daysBetween,
  formatDateFr,
  formatDateTimeFr,
  REFERENCE_TODAY,
} from '../../utils/formatters';
import { StatusBadge } from '../../components/feedback/StatusBadge';

type PriorityTab = 'rdv' | 'objectives' | 'evaluations' | 'journeys';

export const OverviewPage: React.FC = () => {
  const { data, periodFilter } = useAppStore();
  const { resolvedTheme } = useTheme();
  const [priorityTab, setPriorityTab] = useState<PriorityTab>('rdv');

  const isDark = resolvedTheme === 'dark';
  const axisColor = isDark ? '#A5B4C5' : '#4B5563';
  const gridColor = isDark ? '#363C44' : '#E2E5E9';
  const tooltipBg = isDark ? '#292D33' : '#FFFFFF';
  const tooltipBorder = isDark ? '#363C44' : '#E2E5E9';

  const matchesPeriod = (isoDate: string) => {
    if (periodFilter === 'Tous') return true;
    if (periodFilter === 'Année 2026') return isoDate.startsWith('2026');
    return isoDate >= '2026-10-01';
  };

  // Indicateurs clés calculés avec contexte métier
  const metrics = useMemo(() => {
    const filteredApps = data.applications.filter((a) =>
      matchesPeriod(a.submittedAt)
    );
    const applicationsCount = filteredApps.length;
    const acceptedAppsCount = filteredApps.filter(
      (a) => a.status === 'Acceptée'
    ).length;

    const activeEntrepreneurs = data.entrepreneurs.filter(
      (e) => e.status === 'Actif'
    ).length;
    const totalCapacity = data.programs
      .filter((p) => p.status === 'Actif')
      .reduce((sum, p) => sum + p.capacity, 0);

    const completedSessionsList = data.sessions.filter(
      (s) => s.status === 'Réalisée' && matchesPeriod(s.date)
    );
    const completedSessions = completedSessionsList.length;
    const completedHours = Math.round(
      completedSessionsList.reduce((sum, s) => sum + s.durationMinutes, 0) / 60
    );

    const activeJourneysList = data.journeys.filter(
      (j) => j.status === 'En cours' || j.status === 'En retard'
    );
    const activeJourneys = activeJourneysList.length;
    const delayedJourneys = activeJourneysList.filter(
      (j) => j.status === 'En retard'
    ).length;

    const graduated = data.entrepreneurs.filter(
      (e) => e.status === 'Diplômé'
    ).length;
    const activeProgramsCount = data.programs.filter(
      (p) => p.status === 'Actif'
    ).length;

    return {
      applicationsCount,
      acceptedAppsCount,
      activeEntrepreneurs,
      totalCapacity,
      completedSessions,
      completedHours,
      activeJourneys,
      delayedJourneys,
      graduated,
      activeProgramsCount,
    };
  }, [data, periodFilter]);

  // 1. Évolution des candidatures par mois (2026)
  const applicationsByMonth = useMemo(() => {
    const months = [
      { key: '2026-01', label: 'Jan' },
      { key: '2026-02', label: 'Fév' },
      { key: '2026-03', label: 'Mar' },
      { key: '2026-04', label: 'Avr' },
      { key: '2026-05', label: 'Mai' },
      { key: '2026-06', label: 'Juin' },
      { key: '2026-07', label: 'Juil' },
      { key: '2026-08', label: 'Août' },
      { key: '2026-09', label: 'Sep' },
      { key: '2026-10', label: 'Oct' },
      { key: '2026-11', label: 'Nov' },
      { key: '2026-12', label: 'Déc' },
    ];
    return months.map((m) => ({
      mois: m.label,
      candidatures: data.applications.filter((a) =>
        a.submittedAt.startsWith(m.key)
      ).length,
      acceptees: data.applications.filter(
        (a) => a.submittedAt.startsWith(m.key) && a.status === 'Acceptée'
      ).length,
    }));
  }, [data.applications]);

  // 2. Répartition des entrepreneurs par étape de parcours
  const entrepreneursByStage = useMemo(() => {
    const stages = [
      'Diagnostic',
      'Structuration',
      'Validation',
      'Croissance',
      'Préparation financement',
      'Post-incubation',
    ];
    return stages.map((st) => ({
      etape: st,
      nombre: data.entrepreneurs.filter((e) => e.developmentStage === st).length,
    }));
  }, [data.entrepreneurs]);

  // 3. Progression des programmes d'incubation
  const programProgressData = useMemo(() => {
    return data.programs
      .filter((p) => p.status !== 'Archivé')
      .map((p) => {
        const progJourneys = data.journeys.filter((j) => j.programId === p.id);
        const avgProgress =
          progJourneys.length > 0
            ? Math.round(
                progJourneys.reduce(
                  (acc, j) => acc + computeJourneyProgress(j),
                  0
                ) / progJourneys.length
              )
            : 0;
        return {
          id: p.id,
          code: p.code,
          name: p.name,
          admitted: data.entrepreneurs.filter((e) => e.programId === p.id).length,
          capacity: p.capacity,
          progress: avgProgress,
          status: p.status,
        };
      });
  }, [data.programs, data.journeys, data.entrepreneurs]);

  // 4. Séances de coaching réalisées par période (Août -> Décembre 2026)
  const coachingByMonth = useMemo(() => {
    const months = [
      { key: '2026-08', label: 'Août' },
      { key: '2026-09', label: 'Sep' },
      { key: '2026-10', label: 'Oct' },
      { key: '2026-11', label: 'Nov' },
      { key: '2026-12', label: 'Déc' },
    ];
    return months.map((m) => ({
      mois: m.label,
      realisees: data.sessions.filter(
        (s) => s.date.startsWith(m.key) && s.status === 'Réalisée'
      ).length,
      planifiees: data.sessions.filter(
        (s) => s.date.startsWith(m.key) && s.status === 'Planifiée'
      ).length,
    }));
  }, [data.sessions]);

  // Suivi prioritaire calculé
  const priorityData = useMemo(() => {
    const withoutRecentRdv = data.entrepreneurs
      .filter((e) => e.status === 'Actif')
      .map((e) => {
        const sessions = data.sessions
          .filter((s) => s.entrepreneurId === e.id && s.status !== 'Annulée')
          .sort((a, b) => b.date.localeCompare(a.date));
        const lastDate = sessions[0]?.date;
        const days = lastDate ? daysBetween(lastDate, REFERENCE_TODAY) : 999;
        return { entrepreneur: e, lastDate, days };
      })
      .filter((item) => item.days > 30);

    const overdueObjectives = data.objectives
      .filter((o) => computeObjectiveStatus(o) === 'En retard')
      .map((o) => ({
        objective: o,
        entrepreneur: data.entrepreneurs.find((e) => e.id === o.entrepreneurId),
      }));

    const pendingEvaluations = data.applications.filter(
      (a) =>
        a.status === 'Soumise' ||
        a.status === 'À examiner' ||
        (a.status === 'En évaluation' && a.evaluations.length === 0)
    );

    const endingJourneys = data.journeys
      .filter((j) => j.status === 'En cours' || j.status === 'En retard')
      .filter((j) => daysBetween(REFERENCE_TODAY, j.expectedEndDate) <= 30)
      .map((j) => ({
        journey: j,
        entrepreneur: data.entrepreneurs.find((e) => e.id === j.entrepreneurId),
        program: data.programs.find((p) => p.id === j.programId),
        daysLeft: daysBetween(REFERENCE_TODAY, j.expectedEndDate),
      }));

    return {
      withoutRecentRdv,
      overdueObjectives,
      pendingEvaluations,
      endingJourneys,
    };
  }, [data]);

  return (
    <div className="space-y-4">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-[#181C22] dark:text-[#F1F4F8]">
            Vue d&apos;ensemble
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            Pilotez les candidatures et suivez la progression des entrepreneurs accompagnés.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
          <span>Période :</span>
          <span className="font-semibold text-[#181C22] dark:text-[#F1F4F8]">
            {periodFilter}
          </span>
          <span aria-hidden="true">·</span>
          <span>Réf. {formatDateFr(REFERENCE_TODAY)}</span>
        </div>
      </div>

      {/* Bandeau d'indicateurs institutionnels (grille unifiée 5 colonnes avec séparateurs) */}
      <section
        aria-label="Indicateurs clés de l'incubateur"
        className="panel-surface grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E5E9] dark:divide-[#363C44] overflow-hidden"
      >
        <div className="p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#4B5563] dark:text-[#A5B4C5]">
              Candidatures reçues
            </span>
            <Inbox className="w-3.5 h-3.5 text-[#426B78] dark:text-[#6F929C] shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-display tabular-nums tracking-tight">
              {metrics.applicationsCount}
            </span>
            <Link
              to="/candidatures"
              className="text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline"
            >
              Dossiers
            </Link>
          </div>
          <div className="mt-1 text-[11px] text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
            {metrics.acceptedAppsCount} retenue{metrics.acceptedAppsCount > 1 ? 's' : ''} sur la période
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#4B5563] dark:text-[#A5B4C5]">
              Entrepreneurs actifs
            </span>
            <Users className="w-3.5 h-3.5 text-[#426B78] dark:text-[#6F929C] shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-display tabular-nums tracking-tight">
              {metrics.activeEntrepreneurs}
            </span>
            <Link
              to="/entrepreneurs"
              className="text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline"
            >
              Cohorte
            </Link>
          </div>
          <div className="mt-1 text-[11px] text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
            {metrics.activeProgramsCount} programmes en cours · {metrics.totalCapacity} places
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#4B5563] dark:text-[#A5B4C5]">
              Séances réalisées
            </span>
            <CalendarClock className="w-3.5 h-3.5 text-[#426B78] dark:text-[#6F929C] shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-display tabular-nums tracking-tight">
              {metrics.completedSessions}
            </span>
            <Link
              to="/coaching"
              className="text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline"
            >
              Calendrier
            </Link>
          </div>
          <div className="mt-1 text-[11px] text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
            {metrics.completedHours} h de mentorat dispensées
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#4B5563] dark:text-[#A5B4C5]">
              Parcours actifs
            </span>
            <GitBranch className="w-3.5 h-3.5 text-[#B78A68] shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-display tabular-nums tracking-tight">
              {metrics.activeJourneys}
            </span>
            <Link
              to="/parcours"
              className="text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline"
            >
              Suivi
            </Link>
          </div>
          <div className="mt-1 text-[11px] text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
            {metrics.delayedJourneys > 0 ? (
              <span className="text-[#C58D4F] font-medium">
                {metrics.delayedJourneys} parcours avec vigilance
              </span>
            ) : (
              'Tous les jalons dans les délais'
            )}
          </div>
        </div>

        <div className="p-3.5 sm:p-4 col-span-2 sm:col-span-1 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#4B5563] dark:text-[#A5B4C5]">
              Diplômés &amp; sortants
            </span>
            <Award className="w-3.5 h-3.5 text-[#56866F] dark:text-[#78AD92] shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-display tabular-nums tracking-tight text-[#56866F] dark:text-[#78AD92]">
              {metrics.graduated}
            </span>
            <Link
              to="/resultats"
              className="text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline"
            >
              Bilan
            </Link>
          </div>
          <div className="mt-1 text-[11px] text-[#4B5563] dark:text-[#A5B4C5]">
            Suivi post-incubation actif
          </div>
        </div>
      </section>

      {/* Suivi prioritaire + Activité récente */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Suivi prioritaire (7 cols) */}
        <section className="lg:col-span-7 panel-surface flex flex-col overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA]/60 dark:bg-[#23262B]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-semibold font-display">
                Suivi prioritaire
              </h2>
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Dossiers nécessitant une action de l&apos;équipe d&apos;accompagnement
              </p>
            </div>
            <div className="flex flex-wrap gap-1 bg-[#F0F1F3] dark:bg-[#17191D] p-1 rounded-md border border-[#E2E5E9]/70 dark:border-[#363C44]/70">
              {[
                {
                  id: 'rdv' as const,
                  label: `Sans RDV (${priorityData.withoutRecentRdv.length})`,
                },
                {
                  id: 'objectives' as const,
                  label: `Objectifs (${priorityData.overdueObjectives.length})`,
                },
                {
                  id: 'evaluations' as const,
                  label: `Évaluations (${priorityData.pendingEvaluations.length})`,
                },
                {
                  id: 'journeys' as const,
                  label: `Échéances (${priorityData.endingJourneys.length})`,
                },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPriorityTab(t.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap tabular-nums ${
                    priorityTab === t.id
                      ? 'bg-[#FFFFFF] dark:bg-[#292D33] text-[#426B78] dark:text-[#6F929C] shadow-xs'
                      : 'text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#181C22] dark:hover:text-[#F1F4F8]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] flex-1">
            {priorityTab === 'rdv' &&
              (priorityData.withoutRecentRdv.length === 0 ? (
                <div className="p-6 text-sm text-[#4B5563] dark:text-[#A5B4C5]">
                  Tous les entrepreneurs actifs ont eu un rendez-vous au cours des 30 derniers jours.
                </div>
              ) : (
                priorityData.withoutRecentRdv.map(({ entrepreneur, lastDate, days }) => (
                  <div
                    key={entrepreneur.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F0F1F3]/50 dark:hover:bg-[#17191D]/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {entrepreneur.fullName} · {entrepreneur.companyName}
                      </div>
                      <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5 tabular-nums">
                        {lastDate
                          ? `Dernier rendez-vous le ${formatDateFr(lastDate)} (${days} jours)`
                          : 'Aucun rendez-vous enregistré'}
                      </div>
                    </div>
                    <Link
                      to={`/entrepreneurs/${entrepreneur.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Planifier</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))
              ))}

            {priorityTab === 'objectives' &&
              (priorityData.overdueObjectives.length === 0 ? (
                <div className="p-6 text-sm text-[#4B5563] dark:text-[#A5B4C5]">
                  Aucun objectif en retard actuellement.
                </div>
              ) : (
                priorityData.overdueObjectives.map(({ objective, entrepreneur }) => (
                  <div
                    key={objective.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F0F1F3]/50 dark:hover:bg-[#17191D]/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#C58D4F] shrink-0" />
                        <span className="truncate">{objective.title}</span>
                      </div>
                      <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5 tabular-nums">
                        {entrepreneur?.fullName} · {objective.currentValue}/{objective.targetValue}{' '}
                        {objective.unit} · Échéance {formatDateFr(objective.deadline)}
                      </div>
                    </div>
                    <Link
                      to="/objectifs"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Actualiser</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))
              ))}

            {priorityTab === 'evaluations' &&
              (priorityData.pendingEvaluations.length === 0 ? (
                <div className="p-6 text-sm text-[#4B5563] dark:text-[#A5B4C5]">
                  Toutes les candidatures déposées ont reçu une première évaluation.
                </div>
              ) : (
                priorityData.pendingEvaluations.map((app) => (
                  <div
                    key={app.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F0F1F3]/50 dark:hover:bg-[#17191D]/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        <span className="font-mono text-xs mr-2 text-[#4B5563] dark:text-[#A5B4C5]">
                          {app.reference}
                        </span>
                        {app.projectName} · {app.candidateName}
                      </div>
                      <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5 flex items-center gap-2">
                        <StatusBadge label={app.status} />
                        <span>· Déposée le {formatDateFr(app.submittedAt)}</span>
                      </div>
                    </div>
                    <Link
                      to={`/candidatures/${app.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Évaluer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))
              ))}

            {priorityTab === 'journeys' &&
              (priorityData.endingJourneys.length === 0 ? (
                <div className="p-6 text-sm text-[#4B5563] dark:text-[#A5B4C5]">
                  Aucun parcours n&apos;arrive à échéance dans les 30 prochains jours.
                </div>
              ) : (
                priorityData.endingJourneys.map(({ journey, entrepreneur, program, daysLeft }) => (
                  <div
                    key={journey.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F0F1F3]/50 dark:hover:bg-[#17191D]/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {entrepreneur?.fullName} · {entrepreneur?.companyName}
                      </div>
                      <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5 tabular-nums">
                        {program?.name} · Fin prévue {formatDateFr(journey.expectedEndDate)} (
                        {daysLeft >= 0 ? `dans ${daysLeft} j` : `dépassée de ${Math.abs(daysLeft)} j`})
                      </div>
                    </div>
                    <Link
                      to={`/parcours?id=${journey.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Voir parcours</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))
              ))}
          </div>
        </section>

        {/* Activité récente (5 cols) */}
        <section className="lg:col-span-5 panel-surface flex flex-col overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA]/60 dark:bg-[#23262B]/60 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-semibold font-display">Activité récente</h2>
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Dernières opérations enregistrées sur la plateforme
              </p>
            </div>
            <Briefcase className="w-4 h-4 text-[#4B5563]/60 dark:text-[#A5B4C5]/60 shrink-0" />
          </div>
          <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] flex-1">
            {data.activities.slice(0, 6).map((act) => (
              <li key={act.id} className="px-4 py-2.5 flex items-start gap-3 hover:bg-[#F0F1F3]/40 dark:hover:bg-[#17191D]/30 transition-colors">
                <div className="mt-0.5 text-[#426B78] dark:text-[#6F929C] shrink-0">
                  {act.category === 'coaching' ? (
                    <CalendarClock className="w-4 h-4" />
                  ) : act.category === 'evaluation' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : act.category === 'candidature' ? (
                    <ClipboardList className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs leading-relaxed text-[#181C22] dark:text-[#F1F4F8]">
                    <span className="font-semibold">{act.actorName}</span> {act.action}{' '}
                    <Link
                      to={act.targetPath}
                      className="font-medium text-[#426B78] dark:text-[#6F929C] hover:underline"
                    >
                      {act.targetLabel}
                    </Link>
                  </p>
                  <p className="text-[11px] text-[#4B5563] dark:text-[#A5B4C5] mt-0.5 tabular-nums">
                    {formatDateTimeFr(act.timestamp)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Visualisations (2x2 grille institutionnelle) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Évolution des candidatures par mois */}
        <section className="panel-surface p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-[#E2E5E9]/70 dark:border-[#363C44]/70">
            <div>
              <h2 className="text-sm sm:text-base font-semibold font-display">
                Évolution des candidatures par mois
              </h2>
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Dossiers déposés et dossiers acceptés en 2026
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#426B78] inline-block rounded-xs" />
                Déposées
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#B78A68] inline-block rounded-xs" />
                Acceptées
              </span>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={applicationsByMonth} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="mois" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    fontSize: '12px',
                    borderRadius: '6px',
                  }}
                />
                <Bar dataKey="candidatures" name="Candidatures" fill="#426B78" radius={[2, 2, 0, 0]} />
                <Bar dataKey="acceptees" name="Acceptées" fill="#B78A68" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 2. Répartition des entrepreneurs par étape de parcours */}
        <section className="panel-surface p-4 sm:p-5">
          <div className="pb-3 mb-3 border-b border-[#E2E5E9]/70 dark:border-[#363C44]/70">
            <h2 className="text-sm sm:text-base font-semibold font-display">
              Répartition des entrepreneurs par étape
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
              Positionnement actuel de l&apos;ensemble des cohortes suivies
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={entrepreneursByStage}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="etape"
                  width={130}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    fontSize: '12px',
                    borderRadius: '6px',
                  }}
                />
                <Bar dataKey="nombre" name="Entrepreneurs" radius={[0, 2, 2, 0]}>
                  {entrepreneursByStage.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === entrepreneursByStage.length - 1 ? '#56866F' : '#426B78'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 3. Progression des programmes d'incubation */}
        <section className="panel-surface p-4 sm:p-5">
          <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-[#E2E5E9]/70 dark:border-[#363C44]/70">
            <div>
              <h2 className="text-sm sm:text-base font-semibold font-display">
                Progression des programmes d&apos;incubation
              </h2>
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Avancement moyen des parcours par cohorte
              </p>
            </div>
            <Link
              to="/programmes"
              className="text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline"
            >
              Gérer les programmes
            </Link>
          </div>
          <div className="space-y-3.5">
            {programProgressData.map((prog) => (
              <div key={prog.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <Link
                    to={`/programmes/${prog.id}`}
                    className="font-medium hover:text-[#426B78] dark:hover:text-[#6F929C] truncate"
                  >
                    <span className="font-mono text-xs text-[#4B5563] dark:text-[#A5B4C5] mr-2">
                      {prog.code}
                    </span>
                    {prog.name}
                  </Link>
                  <div className="flex items-center gap-3 text-xs tabular-nums shrink-0">
                    <span className="text-[#4B5563] dark:text-[#A5B4C5]">
                      {prog.admitted}/{prog.capacity} places
                    </span>
                    <span className="font-semibold">{prog.progress} %</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-[#F0F1F3] dark:bg-[#17191D] rounded-xs overflow-hidden">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${prog.progress}%`,
                      backgroundColor: prog.status === 'Clôturé' ? '#56866F' : '#426B78',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Séances de coaching réalisées par période */}
        <section className="panel-surface p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-[#E2E5E9]/70 dark:border-[#363C44]/70">
            <div>
              <h2 className="text-sm sm:text-base font-semibold font-display">
                Séances de coaching par période
              </h2>
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Volume mensuel réalisé et programmé (Août – Décembre 2026)
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#56866F] inline-block rounded-xs" />
                Réalisées
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#6F929C] inline-block rounded-xs" />
                Planifiées
              </span>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={coachingByMonth} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="mois" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    fontSize: '12px',
                    borderRadius: '6px',
                  }}
                />
                <Bar dataKey="realisees" name="Réalisées" fill="#56866F" radius={[2, 2, 0, 0]} />
                <Bar dataKey="planifiees" name="Planifiées" fill="#6F929C" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
