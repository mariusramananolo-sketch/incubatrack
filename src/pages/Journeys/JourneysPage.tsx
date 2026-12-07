import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Circle,
  MessageSquarePlus,
  Plus,
  Search,
} from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { JourneyStage, StageStatus } from '../../types';
import { computeJourneyProgress, formatDateFr } from '../../utils/formatters';
import { Avatar } from '../../components/feedback/Avatar';
import { StatusBadge } from '../../components/feedback/StatusBadge';

export const JourneysPage: React.FC = () => {
  const { data, updateJourneyStage, addStageComment, addStageDeliverable } =
    useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('Tous');
  const [statusFilter, setStatusFilter] = useState('Tous');

  const selectedJourneyId = searchParams.get('id') || data.journeys[0]?.id || '';
  const [selectedStageId, setSelectedStageId] = useState<string>('');
  const [commentText, setCommentText] = useState('');
  const [newDeliverable, setNewDeliverable] = useState('');

  const filteredJourneys = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.journeys.filter((j) => {
      const ent = data.entrepreneurs.find((e) => e.id === j.entrepreneurId);
      const matchProg = programFilter === 'Tous' || j.programId === programFilter;
      const matchStatus = statusFilter === 'Tous' || j.status === statusFilter;
      const matchSearch =
        !q ||
        ent?.fullName.toLowerCase().includes(q) ||
        ent?.companyName.toLowerCase().includes(q);
      return matchProg && matchStatus && matchSearch;
    });
  }, [data.journeys, data.entrepreneurs, search, programFilter, statusFilter]);

  const activeJourney =
    data.journeys.find((j) => j.id === selectedJourneyId) ?? filteredJourneys[0];

  useEffect(() => {
    if (activeJourney && activeJourney.stages.length > 0) {
      const inProgressOrLate =
        activeJourney.stages.find((s) => s.status === 'En retard') ??
        activeJourney.stages.find((s) => s.status === 'En cours') ??
        activeJourney.stages[0];
      setSelectedStageId((prev) =>
        activeJourney.stages.some((s) => s.id === prev) ? prev : inProgressOrLate.id
      );
    }
  }, [activeJourney?.id]);

  const activeEnt = activeJourney
    ? data.entrepreneurs.find((e) => e.id === activeJourney.entrepreneurId)
    : undefined;
  const activeProg = activeJourney
    ? data.programs.find((p) => p.id === activeJourney.programId)
    : undefined;
  const activeCoach = activeJourney
    ? data.team.find((m) => m.id === activeJourney.coachId)
    : undefined;
  const activeStage: JourneyStage | undefined = activeJourney?.stages.find(
    (s) => s.id === selectedStageId
  );

  const handleSelectJourney = (id: string) => {
    setSearchParams({ id });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJourney || !activeStage || !commentText.trim()) return;
    addStageComment(
      activeJourney.id,
      activeStage.id,
      'Claire Razafindrakoto',
      commentText.trim()
    );
    setCommentText('');
  };

  const handleAddDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJourney || !activeStage || !newDeliverable.trim()) return;
    addStageDeliverable(activeJourney.id, activeStage.id, newDeliverable.trim());
    setNewDeliverable('');
  };

  const renderStageIcon = (status: StageStatus) => {
    if (status === 'Terminée') {
      return <CheckCircle2 className="w-4 h-4 text-[#56866F] shrink-0" />;
    }
    if (status === 'En retard') {
      return <AlertTriangle className="w-4 h-4 text-[#B96868] shrink-0" />;
    }
    if (status === 'En cours') {
      return <Clock className="w-4 h-4 text-[#B78A68] shrink-0" />;
    }
    return <Circle className="w-4 h-4 text-[#4B5563]/50 dark:text-[#A5B4C5]/50 shrink-0" />;
  };

  return (
    <div className="space-y-4">
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">
          Parcours d&apos;accompagnement
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
          Suivez l&apos;avancement étape par étape des entrepreneurs et mettez à jour les jalons.
        </p>
      </div>

      {/* Filtres globaux */}
      <div className="panel-surface p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="flex items-center bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5 focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#22252A] focus-within:border-[#426B78] transition-colors">
          <Search className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#A5B4C5] mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un entrepreneur..."
            className="w-full bg-transparent text-xs sm:text-sm focus:outline-none"
          />
        </div>
        <select
          aria-label="Filtrer par programme"
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5"
        >
          <option value="Tous">Tous les programmes</option>
          {data.programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrer par statut de parcours"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5"
        >
          <option value="Tous">Tous les statuts</option>
          <option value="En cours">En cours</option>
          <option value="En retard">En retard</option>
          <option value="Terminé">Terminé</option>
          <option value="Suspendu">Suspendu</option>
        </select>
      </div>

      {/* Vue maître-détail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Liste des parcours actifs (4 cols) */}
        <aside className="lg:col-span-4 panel-surface overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA]/60 dark:bg-[#23262B]/60 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#4B5563] dark:text-[#A5B4C5]">
              Parcours ({filteredJourneys.length})
            </span>
          </div>
          <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] max-h-[620px] overflow-y-auto">
            {filteredJourneys.map((j) => {
              const ent = data.entrepreneurs.find((e) => e.id === j.entrepreneurId);
              const prog = computeJourneyProgress(j);
              const selected = j.id === activeJourney?.id;
              return (
                <li key={j.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectJourney(j.id)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      selected
                        ? 'bg-[#426B78]/10 dark:bg-[#426B78]/25'
                        : 'hover:bg-[#F0F1F3]/60 dark:hover:bg-[#17191D]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium truncate">
                        {ent?.fullName ?? 'Entrepreneur'}
                      </span>
                      <StatusBadge label={j.status} />
                    </div>
                    <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] truncate mt-0.5">
                      {ent?.companyName}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-[#F0F1F3] dark:bg-[#17191D] rounded-xs overflow-hidden">
                        <div
                          className="h-full bg-[#426B78]"
                          style={{ width: `${prog}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono tabular-nums">{prog}%</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Timeline & Détail étape (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {activeJourney && activeEnt ? (
            <>
              {/* En-tête parcours sélectionné */}
              <div className="panel-surface p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={activeEnt.fullName} src={activeEnt.avatarUrl} size="md" />
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/entrepreneurs/${activeEnt.id}`}
                          className="text-lg font-bold font-display hover:text-[#426B78] dark:hover:text-[#6F929C]"
                        >
                          {activeEnt.fullName}
                        </Link>
                        <StatusBadge label={activeJourney.status} />
                      </div>
                      <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                        {activeEnt.companyName} · {activeProg?.name} · Coach :{' '}
                        {activeCoach?.fullName ?? '—'}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] tabular-nums sm:text-right">
                    <div>Début : {formatDateFr(activeJourney.startDate)}</div>
                    <div>Fin prévue : {formatDateFr(activeJourney.expectedEndDate)}</div>
                  </div>
                </div>

                {/* Frise horizontale compacte de synthèse */}
                <div className="mt-5 pt-4 border-t border-[#E2E5E9] dark:border-[#363C44] grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {activeJourney.stages.map((st) => {
                    const isSelected = st.id === activeStage?.id;
                    const barColor =
                      st.status === 'Terminée'
                        ? 'bg-[#56866F]'
                        : st.status === 'En retard'
                        ? 'bg-[#B96868]'
                        : st.status === 'En cours'
                        ? 'bg-[#B78A68]'
                        : 'bg-[#E2E5E9] dark:bg-[#363C44]';
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSelectedStageId(st.id)}
                        className={`text-left p-1.5 rounded transition-colors ${
                          isSelected
                            ? 'ring-1 ring-[#426B78] bg-[#F0F1F3]/70 dark:bg-[#17191D]/70'
                            : 'hover:bg-[#F0F1F3]/50 dark:hover:bg-[#17191D]/40'
                        }`}
                      >
                        <div className={`h-1.5 w-full rounded-xs ${barColor}`} />
                        <div className="mt-1.5 text-[10px] font-mono text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
                          0{st.order}
                        </div>
                        <div className="text-[11px] font-medium truncate">{st.title}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Timeline verticale + Panneau de gestion de l'étape */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-5 panel-surface overflow-hidden divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
                  {activeJourney.stages.map((st) => {
                    const isSelected = st.id === activeStage?.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSelectedStageId(st.id)}
                        className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors ${
                          isSelected
                            ? 'bg-[#426B78]/8 dark:bg-[#426B78]/20'
                            : 'hover:bg-[#F0F1F3]/60 dark:hover:bg-[#17191D]/40'
                        }`}
                      >
                        <div className="mt-0.5">{renderStageIcon(st.status)}</div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold truncate">
                              {st.order}. {st.title}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#4B5563] dark:text-[#A5B4C5] mt-0.5 tabular-nums">
                            {st.completedDate
                              ? `Terminée le ${formatDateFr(st.completedDate)}`
                              : `Prévue : ${formatDateFr(st.plannedDate)}`}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeStage && (
                  <div className="md:col-span-7 panel-surface p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-mono text-[#B78A68]">
                          Étape 0{activeStage.order}
                        </div>
                        <h2 className="text-lg font-bold font-display mt-0.5">
                          {activeStage.title}
                        </h2>
                      </div>
                      <select
                        aria-label="Statut de l'étape"
                        value={activeStage.status}
                        onChange={(e) =>
                          updateJourneyStage(activeJourney.id, activeStage.id, {
                            status: e.target.value as StageStatus,
                          })
                        }
                        className="text-xs font-medium px-3 py-1.5 rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3] dark:bg-[#17191D]"
                      >
                        <option value="À venir">À venir</option>
                        <option value="En cours">En cours</option>
                        <option value="Terminée">Terminée</option>
                        <option value="En retard">En retard</option>
                      </select>
                    </div>

                    <p className="text-sm text-[#4B5563] dark:text-[#A5B4C5] leading-relaxed">
                      {activeStage.description}
                    </p>

                    <div className="grid grid-cols-2 gap-3 text-xs pt-3 border-t border-[#E2E5E9] dark:border-[#363C44]">
                      <div>
                        <label className="block text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                          Date prévue
                        </label>
                        <input
                          type="date"
                          value={activeStage.plannedDate}
                          onChange={(e) =>
                            updateJourneyStage(activeJourney.id, activeStage.id, {
                              plannedDate: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D] tabular-nums"
                        />
                      </div>
                      <div>
                        <div className="text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                          Responsable
                        </div>
                        <div className="py-1.5 font-medium">
                          {data.team.find((m) => m.id === activeStage.ownerId)?.fullName ??
                            'Coach'}
                        </div>
                      </div>
                    </div>

                    {/* Livrables attendus */}
                    <div className="pt-3 border-t border-[#E2E5E9] dark:border-[#363C44] space-y-2.5">
                      <h3 className="text-xs font-semibold">Livrables & tâches attendus</h3>
                      <ul className="space-y-1.5 text-xs">
                        {activeStage.deliverables.map((deliv, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[#426B78] dark:text-[#6F929C]">·</span>
                            <span>{deliv}</span>
                          </li>
                        ))}
                      </ul>
                      <form onSubmit={handleAddDeliverable} className="flex gap-2">
                        <input
                          type="text"
                          value={newDeliverable}
                          onChange={(e) => setNewDeliverable(e.target.value)}
                          placeholder="Ajouter un livrable ou une tâche..."
                          className="flex-1 px-3 py-1.5 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded border border-[#E2E5E9] dark:border-[#363C44] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Ajouter</span>
                        </button>
                      </form>
                    </div>

                    {/* Commentaires de suivi */}
                    <div className="pt-3 border-t border-[#E2E5E9] dark:border-[#363C44] space-y-3">
                      <h3 className="text-xs font-semibold">Commentaires de suivi</h3>
                      {activeStage.comments.length > 0 && (
                        <ul className="space-y-2">
                          {activeStage.comments.map((c) => (
                            <li
                              key={c.id}
                              className="p-2.5 rounded bg-[#F0F1F3]/60 dark:bg-[#17191D] text-xs"
                            >
                              <div className="flex justify-between text-[11px] text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                                <span className="font-medium text-[#181C22] dark:text-[#F1F4F8]">
                                  {c.authorName}
                                </span>
                                <span className="tabular-nums">{formatDateFr(c.date)}</span>
                              </div>
                              <p>{c.text}</p>
                            </li>
                          ))}
                        </ul>
                      )}
                      <form onSubmit={handleAddComment} className="flex gap-2">
                        <input
                          type="text"
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Ajouter une note de suivi..."
                          className="flex-1 px-3 py-1.5 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded bg-[#426B78] text-white hover:bg-[#365863]"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                          <span>Publier</span>
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="panel-surface p-8 text-sm text-[#4B5563] dark:text-[#A5B4C5]">
              Sélectionnez un parcours dans la liste pour afficher sa progression détaillée.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
