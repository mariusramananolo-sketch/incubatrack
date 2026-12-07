import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  List,
  Plus,
  Search,
  Square,
} from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { CoachingSession, CoachingStatus, CoachingType } from '../../types';
import { formatDateFr, REFERENCE_TODAY } from '../../utils/formatters';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Modal, SidePanel } from '../../components/feedback/Modal';
import { StatusBadge } from '../../components/feedback/StatusBadge';
import { ColumnDef, DataTable } from '../../components/tables/DataTable';

interface CoachingPageProps {
  defaultView?: 'calendar' | 'list';
}

const SESSION_TYPES: CoachingType[] = [
  'Stratégie',
  'Marketing',
  'Gestion financière',
  'Commercial',
  'Juridique',
  'Organisation',
  'Technique',
  'Financement',
];

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const CoachingPage: React.FC<CoachingPageProps> = ({
  defaultView = 'list',
}) => {
  const {
    data,
    addCoachingSession,
    updateCoachingSession,
    addTaskFromSession,
    toggleFollowUpAction,
  } = useAppStore();

  const [viewMode, setViewMode] = useState<'calendar' | 'list'>(defaultView);
  const [calendarScale, setCalendarScale] = useState<'week' | 'month'>('month');
  const [cursorDate, setCursorDate] = useState<Date>(
    () => new Date(`${REFERENCE_TODAY}T00:00:00`)
  );

  // Filtres
  const [search, setSearch] = useState('');
  const [coachFilter, setCoachFilter] = useState('Tous');
  const [typeFilter, setTypeFilter] = useState('Tous');
  const [statusFilter, setStatusFilter] = useState('Tous');

  // Panneau latéral de détail séance
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const selectedSession = useMemo(
    () => data.sessions.find((s) => s.id === selectedSessionId) ?? null,
    [data.sessions, selectedSessionId]
  );

  const [reportDraft, setReportDraft] = useState('');
  const [nextDateDraft, setNextDateDraft] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDue, setTaskDue] = useState('2026-12-18');
  const [taskStageId, setTaskStageId] = useState('');

  // Modale planification / modification
  const [formOpen, setFormOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<CoachingSession | null>(null);
  const [fEntrepreneurId, setFEntrepreneurId] = useState(
    data.entrepreneurs[0]?.id ?? 'ent-01'
  );
  const [fCoachId, setFCoachId] = useState('member-2');
  const [fDate, setFDate] = useState(REFERENCE_TODAY);
  const [fTime, setFTime] = useState('10:00');
  const [fDuration, setFDuration] = useState(60);
  const [fType, setFType] = useState<CoachingType>('Stratégie');
  const [fSubject, setFSubject] = useState('');
  const [fObjectives, setFObjectives] = useState('');

  const coaches = useMemo(
    () => data.team.filter((m) => m.role === 'Coach'),
    [data.team]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.sessions
      .filter((s) => {
        const ent = data.entrepreneurs.find((e) => e.id === s.entrepreneurId);
        const matchCoach = coachFilter === 'Tous' || s.coachId === coachFilter;
        const matchType = typeFilter === 'Tous' || s.type === typeFilter;
        const matchStatus = statusFilter === 'Tous' || s.status === statusFilter;
        const matchSearch =
          !q ||
          s.subject.toLowerCase().includes(q) ||
          ent?.fullName.toLowerCase().includes(q) ||
          ent?.companyName.toLowerCase().includes(q);
        return matchCoach && matchType && matchStatus && matchSearch;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.sessions, data.entrepreneurs, search, coachFilter, typeFilter, statusFilter]);

  const openDetail = (ses: CoachingSession) => {
    setSelectedSessionId(ses.id);
    setReportDraft(ses.report ?? '');
    setNextDateDraft(ses.nextAppointmentDate ?? '');
    const journey = data.journeys.find((j) => j.id === ses.journeyId);
    setTaskStageId(journey?.stages[0]?.id ?? '');
  };

  const openCreateModal = (presetDate?: string) => {
    setEditingSession(null);
    const ent = data.entrepreneurs[0];
    setFEntrepreneurId(ent?.id ?? 'ent-01');
    setFCoachId(ent?.coachId ?? 'member-2');
    setFDate(presetDate ?? REFERENCE_TODAY);
    setFTime('10:00');
    setFDuration(60);
    setFType('Stratégie');
    setFSubject('');
    setFObjectives('');
    setFormOpen(true);
  };

  const openEditModal = (ses: CoachingSession) => {
    setEditingSession(ses);
    setFEntrepreneurId(ses.entrepreneurId);
    setFCoachId(ses.coachId);
    setFDate(ses.date);
    setFTime(ses.time);
    setFDuration(ses.durationMinutes);
    setFType(ses.type);
    setFSubject(ses.subject);
    setFObjectives(ses.objectives);
    setFormOpen(true);
  };

  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fSubject.trim()) return;
    const journey = data.journeys.find((j) => j.entrepreneurId === fEntrepreneurId);
    if (editingSession) {
      updateCoachingSession(editingSession.id, {
        entrepreneurId: fEntrepreneurId,
        coachId: fCoachId,
        journeyId: journey?.id ?? editingSession.journeyId,
        date: fDate,
        time: fTime,
        durationMinutes: Number(fDuration) || 60,
        type: fType,
        subject: fSubject.trim(),
        objectives: fObjectives.trim(),
      });
    } else {
      addCoachingSession({
        entrepreneurId: fEntrepreneurId,
        coachId: fCoachId,
        journeyId: journey?.id ?? '',
        date: fDate,
        time: fTime,
        durationMinutes: Number(fDuration) || 60,
        type: fType,
        subject: fSubject.trim(),
        objectives: fObjectives.trim() || 'Suivi opérationnel du parcours.',
        status: 'Planifiée',
        followUpActions: [],
      });
    }
    setFormOpen(false);
  };

  const handleSaveReport = (newStatus?: CoachingStatus) => {
    if (!selectedSession) return;
    updateCoachingSession(selectedSession.id, {
      status: newStatus ?? selectedSession.status,
      report: reportDraft,
      nextAppointmentDate: nextDateDraft || undefined,
    });
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession || !taskTitle.trim()) return;
    addTaskFromSession(
      selectedSession.id,
      { title: taskTitle.trim(), dueDate: taskDue, done: false },
      taskStageId || undefined
    );
    setTaskTitle('');
  };

  // Construction grille calendrier
  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const first = new Date(year, month, 1);
    const start = startOfWeek(first);
    const days: Date[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(cursorDate);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursorDate]);

  const stepCalendar = (dir: -1 | 1) => {
    const next = new Date(cursorDate);
    if (calendarScale === 'month') {
      next.setMonth(next.getMonth() + dir);
    } else {
      next.setDate(next.getDate() + dir * 7);
    }
    setCursorDate(next);
  };

  const calendarTitle = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(cursorDate);

  const columns: ColumnDef<CoachingSession>[] = [
    {
      key: 'date',
      header: 'Date & Heure',
      sortValue: (s) => `${s.date} ${s.time}`,
      render: (s) => (
        <div className="tabular-nums whitespace-nowrap">
          <div className="font-medium">{formatDateFr(s.date)}</div>
          <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
            {s.time} · {s.durationMinutes} min
          </div>
        </div>
      ),
    },
    {
      key: 'entrepreneur',
      header: 'Entrepreneur',
      sortValue: (s) =>
        data.entrepreneurs.find((e) => e.id === s.entrepreneurId)?.fullName ?? '',
      render: (s) => {
        const ent = data.entrepreneurs.find((e) => e.id === s.entrepreneurId);
        return (
          <div>
            <div className="font-medium">{ent?.fullName ?? '—'}</div>
            <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
              {ent?.companyName}
            </div>
          </div>
        );
      },
    },
    {
      key: 'type',
      header: 'Thématique',
      sortValue: (s) => s.type,
      render: (s) => <span className="text-xs">{s.type}</span>,
    },
    {
      key: 'subject',
      header: 'Sujet de la séance',
      sortValue: (s) => s.subject,
      render: (s) => <span className="line-clamp-1">{s.subject}</span>,
    },
    {
      key: 'coach',
      header: 'Coach',
      sortValue: (s) => data.team.find((m) => m.id === s.coachId)?.fullName ?? '',
      render: (s) => (
        <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
          {data.team.find((m) => m.id === s.coachId)?.fullName ?? '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Statut',
      sortValue: (s) => s.status,
      render: (s) => <StatusBadge label={s.status} />,
    },
  ];

  const selectedJourney = selectedSession
    ? data.journeys.find((j) => j.id === selectedSession.journeyId)
    : undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">
            {defaultView === 'calendar' ? 'Rendez-vous & Calendrier' : 'Coaching et séances'}
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            Planifiez les rendez-vous individuels, consignez les comptes rendus et assignez les actions de suivi.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center bg-[#FFFFFF] dark:bg-[#292D33] border border-[#E2E5E9] dark:border-[#363C44] rounded-md p-0.5 shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-[#426B78] text-white'
                  : 'text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#181C22] dark:hover:text-[#F1F4F8]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Calendrier</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#426B78] text-white'
                  : 'text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#181C22] dark:hover:text-[#F1F4F8]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Liste</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openCreateModal()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Planifier une séance</span>
          </button>
        </div>
      </div>

      {/* Filtres */}
      <div className="panel-surface p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="flex items-center bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5 focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#22252A] focus-within:border-[#426B78] transition-colors">
          <Search className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#A5B4C5] mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Entrepreneur, sujet..."
            className="w-full bg-transparent text-xs sm:text-sm focus:outline-none"
          />
        </div>
        <select
          aria-label="Filtrer par coach"
          value={coachFilter}
          onChange={(e) => setCoachFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5"
        >
          <option value="Tous">Tous les coachs</option>
          {coaches.map((c) => (
            <option key={c.id} value={c.id}>
              {c.fullName}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrer par type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5"
        >
          <option value="Tous">Tous les types</option>
          {SESSION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrer par statut"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5"
        >
          <option value="Tous">Tous les statuts</option>
          <option value="Planifiée">Planifiée</option>
          <option value="Réalisée">Réalisée</option>
          <option value="Annulée">Annulée</option>
        </select>
      </div>

      {viewMode === 'list' ? (
        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(s) => s.id}
          onRowClick={openDetail}
          emptyView={
            <EmptyState
              title="Aucune séance trouvée"
              description="Modifiez vos filtres ou planifiez une nouvelle séance de coaching."
              actionLabel="Planifier une séance"
              onAction={() => openCreateModal()}
            />
          }
        />
      ) : (
        <div className="panel-surface overflow-hidden">
          {/* Barre du calendrier */}
          <div className="px-4 py-3 border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA]/60 dark:bg-[#23262B]/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepCalendar(-1)}
                aria-label="Période précédente"
                className="p-1.5 rounded border border-[#E2E5E9] dark:border-[#363C44] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCursorDate(new Date(`${REFERENCE_TODAY}T00:00:00`))}
                className="px-2.5 py-1 text-xs font-medium rounded border border-[#E2E5E9] dark:border-[#363C44] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D]"
              >
                Aujourd&apos;hui
              </button>
              <button
                type="button"
                onClick={() => stepCalendar(1)}
                aria-label="Période suivante"
                className="p-1.5 rounded border border-[#E2E5E9] dark:border-[#363C44] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="ml-2 text-sm font-semibold font-display capitalize">
                {calendarTitle}
              </span>
            </div>

            <div className="flex items-center gap-1 bg-[#F0F1F3] dark:bg-[#17191D] p-0.5 rounded">
              <button
                type="button"
                onClick={() => setCalendarScale('week')}
                className={`px-3 py-1 text-xs font-medium rounded ${
                  calendarScale === 'week'
                    ? 'bg-[#FFFFFF] dark:bg-[#292D33] text-[#426B78] dark:text-[#6F929C]'
                    : 'text-[#4B5563] dark:text-[#A5B4C5]'
                }`}
              >
                Semaine
              </button>
              <button
                type="button"
                onClick={() => setCalendarScale('month')}
                className={`px-3 py-1 text-xs font-medium rounded ${
                  calendarScale === 'month'
                    ? 'bg-[#FFFFFF] dark:bg-[#292D33] text-[#426B78] dark:text-[#6F929C]'
                    : 'text-[#4B5563] dark:text-[#A5B4C5]'
                }`}
              >
                Mois
              </button>
            </div>
          </div>

          {/* En-têtes jours de semaine */}
          <div className="hidden md:grid grid-cols-7 border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]/40 text-xs font-semibold text-[#4B5563] dark:text-[#A5B4C5]">
            {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((d) => (
              <div key={d} className="px-3 py-2">
                {d}
              </div>
            ))}
          </div>

          {/* Grille Semaine ou Mois (Desktop / Tablette) */}
          <div className="hidden md:grid grid-cols-7 divide-x divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
            {(calendarScale === 'month' ? monthDays : weekDays).map((day) => {
              const iso = toIso(day);
              const inCurrentMonth = day.getMonth() === cursorDate.getMonth();
              const isToday = iso === REFERENCE_TODAY;
              const daySessions = filtered.filter((s) => s.date === iso);

              return (
                <div
                  key={iso}
                  className={`${
                    calendarScale === 'week' ? 'min-h-[220px]' : 'min-h-[104px]'
                  } p-2 flex flex-col gap-1.5 ${
                    !inCurrentMonth && calendarScale === 'month'
                      ? 'bg-[#F0F1F3]/40 dark:bg-[#17191D]/30 opacity-60'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono tabular-nums px-1.5 py-0.5 rounded ${
                        isToday
                          ? 'bg-[#426B78] text-white font-semibold'
                          : 'text-[#4B5563] dark:text-[#A5B4C5]'
                      }`}
                    >
                      {day.getDate()}
                    </span>
                    <button
                      type="button"
                      onClick={() => openCreateModal(iso)}
                      aria-label={`Planifier le ${iso}`}
                      className="opacity-40 hover:opacity-100 p-0.5 text-[#426B78] dark:text-[#6F929C]"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    {daySessions.map((ses) => {
                      const ent = data.entrepreneurs.find(
                        (e) => e.id === ses.entrepreneurId
                      );
                      const colorCls =
                        ses.status === 'Réalisée'
                          ? 'border-[#56866F] bg-[#56866F]/10'
                          : ses.status === 'Annulée'
                          ? 'border-[#B96868] bg-[#B96868]/10 opacity-60'
                          : 'border-[#426B78] bg-[#426B78]/10';
                      return (
                        <button
                          key={ses.id}
                          type="button"
                          onClick={() => openDetail(ses)}
                          className={`w-full text-left px-1.5 py-1 rounded border text-[11px] leading-tight hover:opacity-90 transition-opacity ${colorCls}`}
                        >
                          <div className="font-mono font-semibold tabular-nums">
                            {ses.time}
                          </div>
                          <div className="truncate font-medium">
                            {ent?.fullName ?? 'Entrepreneur'}
                          </div>
                          <div className="truncate text-[10px] opacity-80">
                            {ses.type}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Liste chronologique compacte sur mobile */}
          <div className="md:hidden divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
            {filtered.map((ses) => {
              const ent = data.entrepreneurs.find((e) => e.id === ses.entrepreneurId);
              return (
                <button
                  key={ses.id}
                  type="button"
                  onClick={() => openDetail(ses)}
                  className="w-full text-left p-4 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono tabular-nums">
                      {formatDateFr(ses.date)} · {ses.time}
                    </span>
                    <StatusBadge label={ses.status} />
                  </div>
                  <div className="text-sm font-medium">{ses.subject}</div>
                  <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                    {ent?.fullName} · {ses.type}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Panneau latéral Fiche séance */}
      <SidePanel
        open={Boolean(selectedSession)}
        onClose={() => setSelectedSessionId(null)}
        title={selectedSession?.subject ?? 'Détail séance'}
        subtitle={
          selectedSession
            ? `${
                data.entrepreneurs.find((e) => e.id === selectedSession.entrepreneurId)
                  ?.fullName ?? ''
              } · ${formatDateFr(selectedSession.date)} à ${selectedSession.time}`
            : undefined
        }
      >
        {selectedSession && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E2E5E9] dark:border-[#363C44]">
              <StatusBadge label={selectedSession.status} />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(selectedSession)}
                  className="px-3 py-1.5 text-xs font-medium rounded border border-[#E2E5E9] dark:border-[#363C44]"
                >
                  Modifier
                </button>
                {selectedSession.status !== 'Annulée' && (
                  <button
                    type="button"
                    onClick={() => updateCoachingSession(selectedSession.id, { status: 'Annulée' })}
                    className="px-3 py-1.5 text-xs font-medium rounded text-[#B96868] border border-[#B96868]/40"
                  >
                    Annuler séance
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Type : {selectedSession.type} · Durée : {selectedSession.durationMinutes} min · Coach :{' '}
                {data.team.find((m) => m.id === selectedSession.coachId)?.fullName}
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                  Objectifs de la séance
                </h3>
                <p>{selectedSession.objectives}</p>
              </div>
            </div>

            {/* Compte rendu */}
            <div className="space-y-3 pt-4 border-t border-[#E2E5E9] dark:border-[#363C44]">
              <h3 className="text-sm font-semibold font-display">
                Compte rendu de séance
              </h3>
              <textarea
                rows={4}
                value={reportDraft}
                onChange={(e) => setReportDraft(e.target.value)}
                placeholder="Synthèse des échanges, décisions prises, points de vigilance..."
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
              <div>
                <label className="block text-xs font-medium mb-1">
                  Prochain rendez-vous conseillé
                </label>
                <input
                  type="date"
                  value={nextDateDraft}
                  onChange={(e) => setNextDateDraft(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveReport('Réalisée')}
                  className="px-4 py-2 text-xs font-medium rounded bg-[#56866F] text-white hover:bg-[#47735E]"
                >
                  Enregistrer comme réalisée
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveReport()}
                  className="px-4 py-2 text-xs font-medium rounded border border-[#E2E5E9] dark:border-[#363C44]"
                >
                  Sauvegarder brouillon
                </button>
              </div>
            </div>

            {/* Actions de suivi & rattachement au parcours */}
            <div className="space-y-3 pt-4 border-t border-[#E2E5E9] dark:border-[#363C44]">
              <h3 className="text-sm font-semibold font-display">
                Actions à réaliser & tâches de parcours
              </h3>
              {selectedSession.followUpActions.length > 0 && (
                <ul className="space-y-2">
                  {selectedSession.followUpActions.map((act) => (
                    <li
                      key={act.id}
                      className="flex items-start justify-between gap-3 text-xs p-2.5 rounded bg-[#F0F1F3]/60 dark:bg-[#17191D]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFollowUpAction(selectedSession.id, act.id)}
                        className="flex items-start gap-2 text-left"
                      >
                        {act.done ? (
                          <CheckSquare className="w-4 h-4 text-[#56866F] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[#4B5563] shrink-0" />
                        )}
                        <span className={act.done ? 'line-through opacity-60' : ''}>
                          {act.title}
                        </span>
                      </button>
                      <span className="text-[11px] text-[#4B5563] dark:text-[#A5B4C5] tabular-nums shrink-0">
                        {formatDateFr(act.dueDate)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleAddTask} className="space-y-2.5">
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Nouvelle action à réaliser..."
                  className="w-full px-3 py-2 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={taskDue}
                    onChange={(e) => setTaskDue(e.target.value)}
                    className="px-3 py-1.5 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                  />
                  <select
                    value={taskStageId}
                    onChange={(e) => setTaskStageId(e.target.value)}
                    className="px-3 py-1.5 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                  >
                    <option value="">Sans étape liée</option>
                    {selectedJourney?.stages.map((st) => (
                      <option key={st.id} value={st.id}>
                        Étape {st.order} : {st.title}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-medium rounded bg-[#426B78] text-white hover:bg-[#365863]"
                >
                  Ajouter l&apos;action de suivi
                </button>
              </form>
            </div>
          </div>
        )}
      </SidePanel>

      {/* Modale Planification / Modification */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingSession ? 'Modifier la séance' : 'Planifier une séance de coaching'}
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded border border-[#E2E5E9] dark:border-[#363C44]"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="session-form"
              className="px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white"
            >
              {editingSession ? 'Mettre à jour' : 'Planifier'}
            </button>
          </>
        }
      >
        <form id="session-form" onSubmit={handleSaveSession} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Entrepreneur</label>
              <select
                value={fEntrepreneurId}
                onChange={(e) => {
                  const id = e.target.value;
                  setFEntrepreneurId(id);
                  const found = data.entrepreneurs.find((x) => x.id === id);
                  if (found) setFCoachId(found.coachId);
                }}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {data.entrepreneurs.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.fullName} ({e.companyName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Coach</label>
              <select
                value={fCoachId}
                onChange={(e) => setFCoachId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {coaches.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Date</label>
              <input
                type="date"
                value={fDate}
                onChange={(e) => setFDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium mb-1">Heure</label>
                <input
                  type="time"
                  value={fTime}
                  onChange={(e) => setFTime(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Durée (min)</label>
                <input
                  type="number"
                  min={15}
                  step={15}
                  value={fDuration}
                  onChange={(e) => setFDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Type de séance</label>
            <select
              value={fType}
              onChange={(e) => setFType(e.target.value as CoachingType)}
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            >
              {SESSION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Sujet *</label>
            <input
              required
              value={fSubject}
              onChange={(e) => setFSubject(e.target.value)}
              placeholder="Ex. : Préparation du dossier de financement BNI"
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Objectifs</label>
            <textarea
              rows={3}
              value={fObjectives}
              onChange={(e) => setFObjectives(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
