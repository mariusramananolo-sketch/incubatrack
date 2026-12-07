import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import {
  computeApplicationScore,
  computeJourneyProgress,
  formatCompactMGA,
  formatDateFr,
} from '../../utils/formatters';
import { Avatar } from '../../components/feedback/Avatar';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusBadge } from '../../components/feedback/StatusBadge';

type ProgramTab =
  | 'presentation'
  | 'candidatures'
  | 'entrepreneurs'
  | 'parcours'
  | 'equipe'
  | 'resultats';

export const ProgramDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, updateProgram } = useAppStore();
  const [tab, setTab] = useState<ProgramTab>('presentation');
  const [newStageTitle, setNewStageTitle] = useState('');
  const [newStageDesc, setNewStageDesc] = useState('');
  const [newObjective, setNewObjective] = useState('');

  const program = data.programs.find((p) => p.id === id);

  const related = useMemo(() => {
    if (!program) return null;
    const manager = data.team.find((m) => m.id === program.managerId);
    const applications = data.applications.filter((a) => a.programId === program.id);
    const entrepreneurs = data.entrepreneurs.filter((e) => e.programId === program.id);
    const journeys = data.journeys.filter((j) => j.programId === program.id);
    const coachIds = new Set(entrepreneurs.map((e) => e.coachId));
    const involvedTeam = data.team.filter(
      (m) => m.id === program.managerId || coachIds.has(m.id)
    );

    const completedJourneys = journeys.filter((j) => j.status === 'Terminé').length;
    const companiesCreated = entrepreneurs.filter((e) => e.companyCreated).length;
    const jobsGenerated = entrepreneurs.reduce((acc, e) => acc + e.jobsCreated, 0);
    const fundedCount = entrepreneurs.filter((e) => e.fundingObtained).length;
    const totalFunding = entrepreneurs.reduce((acc, e) => acc + e.fundingAmountMGA, 0);
    const activePost = entrepreneurs.filter((e) => e.activePostIncubation).length;

    return {
      manager,
      applications,
      entrepreneurs,
      journeys,
      involvedTeam,
      completedJourneys,
      companiesCreated,
      jobsGenerated,
      fundedCount,
      totalFunding,
      activePost,
    };
  }, [program, data]);

  if (!program || !related) {
    return (
      <EmptyState
        title="Programme introuvable"
        description="Ce programme n'existe pas ou a été supprimé."
        actionLabel="Retour aux programmes"
        onAction={() => navigate('/programmes')}
      />
    );
  }

  const handleAddStageTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageTitle.trim()) return;
    const nextOrder = program.stageTemplates.length + 1;
    updateProgram(program.id, {
      stageTemplates: [
        ...program.stageTemplates,
        {
          order: nextOrder,
          title: newStageTitle.trim(),
          description: newStageDesc.trim() || 'Étape spécifique au programme.',
          defaultDeliverables: ['Livrable validé'],
          defaultObjectives: ['Valider les critères de l’étape'],
        },
      ],
    });
    setNewStageTitle('');
    setNewStageDesc('');
  };

  const handleRemoveStageTemplate = (order: number) => {
    const next = program.stageTemplates
      .filter((s) => s.order !== order)
      .map((s, idx) => ({ ...s, order: idx + 1 }));
    updateProgram(program.id, { stageTemplates: next });
  };

  const handleAddObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newObjective.trim()) return;
    updateProgram(program.id, {
      objectives: [...program.objectives, newObjective.trim()],
    });
    setNewObjective('');
  };

  const tabs: { id: ProgramTab; label: string }[] = [
    { id: 'presentation', label: 'Présentation' },
    { id: 'candidatures', label: `Candidatures (${related.applications.length})` },
    { id: 'entrepreneurs', label: `Entrepreneurs (${related.entrepreneurs.length})` },
    { id: 'parcours', label: `Parcours (${program.stageTemplates.length} étapes)` },
    { id: 'equipe', label: `Équipe (${related.involvedTeam.length})` },
    { id: 'resultats', label: 'Résultats' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <Link
          to="/programmes"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#426B78] mb-2.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour aux programmes</span>
        </Link>

        <div className="panel-surface p-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                <span className="font-mono font-medium">{program.code}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatDateFr(program.startDate)} – {formatDateFr(program.endDate)}
                </span>
                <span aria-hidden="true">·</span>
                <StatusBadge label={program.status} />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold font-display mt-1.5 tracking-tight">
                {program.name}
              </h1>
              <p className="text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-1 max-w-3xl">
                {program.description}
              </p>
            </div>
            <div className="flex items-center gap-6 text-sm shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-[#E2E5E9] dark:border-[#363C44]">
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Places occupées</div>
                <div className="font-bold font-display text-lg tabular-nums">
                  {related.entrepreneurs.length} / {program.capacity}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Responsable</div>
                <div className="font-medium text-sm">
                  {related.manager?.fullName ?? '—'}
                </div>
              </div>
            </div>
          </div>

          {/* Onglets */}
          <div className="flex items-center gap-1 overflow-x-auto border-t border-[#E2E5E9] dark:border-[#363C44] mt-5 pt-3">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  tab === t.id
                    ? 'bg-[#426B78] text-white shadow-xs'
                    : 'text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Contenu des onglets */}
      {tab === 'presentation' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 panel-surface p-5 space-y-4">
            <h2 className="text-base font-semibold font-display">
              Objectifs spécifiques du programme
            </h2>
            <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
              {program.objectives.map((obj, idx) => (
                <li key={idx} className="py-2.5 text-sm flex items-start gap-3">
                  <span className="font-mono text-xs text-[#B78A68] mt-0.5 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
            <form onSubmit={handleAddObjective} className="flex gap-2 pt-2">
              <input
                type="text"
                value={newObjective}
                onChange={(e) => setNewObjective(e.target.value)}
                placeholder="Ajouter un objectif spécifique au programme..."
                className="flex-1 px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0"
              >
                Ajouter
              </button>
            </form>
          </div>

          <div className="panel-surface p-5 space-y-4">
            <h2 className="text-base font-semibold font-display">Fiche administrative</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Code</dt>
                <dd className="font-mono">{program.code}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Lancement</dt>
                <dd className="tabular-nums">{formatDateFr(program.startDate)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Clôture</dt>
                <dd className="tabular-nums">{formatDateFr(program.endDate)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Capacité</dt>
                <dd className="tabular-nums">{program.capacity} places</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Responsable</dt>
                <dd>{related.manager?.fullName ?? '—'}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {tab === 'candidatures' && (
        <div className="panel-surface overflow-hidden">
          {related.applications.length === 0 ? (
            <div className="p-5 text-sm text-[#4B5563] dark:text-[#A5B4C5]">
              Aucune candidature enregistrée pour ce programme.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#22252A] text-[11.5px] text-[#4B5563] dark:text-[#A5B4C5]">
                  <th className="px-4 py-2.5 font-semibold">Référence</th>
                  <th className="px-4 py-2.5 font-semibold">Candidat & Projet</th>
                  <th className="px-4 py-2.5 font-semibold">Secteur</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Score</th>
                  <th className="px-4 py-2.5 font-semibold">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] text-sm">
                {related.applications.map((app) => {
                  const score = computeApplicationScore(app);
                  return (
                    <tr
                      key={app.id}
                      onClick={() => navigate(`/candidatures/${app.id}`)}
                      className="cursor-pointer hover:bg-[#F0F1F3]/50 dark:hover:bg-[#17191D]/35 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs">{app.reference}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{app.projectName}</div>
                        <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                          {app.candidateName}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">{app.sector}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {score !== null ? `${score} / 100` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge label={app.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'entrepreneurs' && (
        <div className="panel-surface overflow-hidden">
          {related.entrepreneurs.length === 0 ? (
            <div className="p-5 text-sm text-[#4B5563] dark:text-[#A5B4C5]">
              Aucun entrepreneur admis dans ce programme pour le moment.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#22252A] text-[11.5px] text-[#4B5563] dark:text-[#A5B4C5]">
                  <th className="px-4 py-2.5 font-semibold">Entrepreneur</th>
                  <th className="px-4 py-2.5 font-semibold">Entreprise</th>
                  <th className="px-4 py-2.5 font-semibold">Coach</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Progression</th>
                  <th className="px-4 py-2.5 font-semibold">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] text-sm">
                {related.entrepreneurs.map((ent) => {
                  const coach = data.team.find((m) => m.id === ent.coachId);
                  const j = data.journeys.find((jr) => jr.entrepreneurId === ent.id);
                  const prog = computeJourneyProgress(j);
                  return (
                    <tr
                      key={ent.id}
                      onClick={() => navigate(`/entrepreneurs/${ent.id}`)}
                      className="cursor-pointer hover:bg-[#F0F1F3]/50 dark:hover:bg-[#17191D]/35 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={ent.fullName} src={ent.avatarUrl} size="sm" />
                          <div>
                            <div className="font-medium">{ent.fullName}</div>
                            <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                              {ent.city}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{ent.companyName}</td>
                      <td className="px-4 py-3 text-xs">{coach?.fullName ?? '—'}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{prog} %</td>
                      <td className="px-4 py-3">
                        <StatusBadge label={ent.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'parcours' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 panel-surface p-5 space-y-4">
            <h2 className="text-base font-semibold font-display">
              Modèle d&apos;étapes du programme
            </h2>
            <ol className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
              {program.stageTemplates.map((st) => (
                <li key={st.order} className="py-3 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#B78A68] mt-0.5 tabular-nums">
                      0{st.order}
                    </span>
                    <div>
                      <div className="text-sm font-medium">{st.title}</div>
                      <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                        {st.description}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveStageTemplate(st.order)}
                    aria-label={`Retirer l'étape ${st.title}`}
                    className="p-1.5 rounded-md text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#B96868] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-5 panel-surface p-5 space-y-4 self-start">
            <h2 className="text-base font-semibold font-display">
              Ajouter une étape au modèle
            </h2>
            <form onSubmit={handleAddStageTemplate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Titre de l&apos;étape *</label>
                <input
                  required
                  value={newStageTitle}
                  onChange={(e) => setNewStageTitle(e.target.value)}
                  placeholder="Ex. : Audit qualité & normes"
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <textarea
                  rows={3}
                  value={newStageDesc}
                  onChange={(e) => setNewStageDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter l&apos;étape</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {tab === 'equipe' && (
        <div className="panel-surface divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
          {related.involvedTeam.map((m) => (
            <div key={m.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar name={m.fullName} src={m.avatarUrl} size="md" />
                <div>
                  <div className="text-sm font-semibold">{m.fullName}</div>
                  <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                    {m.role} · {m.title}
                  </div>
                </div>
              </div>
              <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] text-right">
                <div>{m.email}</div>
                <div>{m.city}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'resultats' && (
        <div className="panel-surface grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E5E9] dark:divide-[#363C44]">
          {[
            { label: 'Entrepreneurs admis', val: related.entrepreneurs.length },
            { label: 'Parcours terminés', val: related.completedJourneys },
            { label: 'Entreprises créées', val: related.companiesCreated },
            { label: 'Emplois générés', val: related.jobsGenerated },
            {
              label: 'Financements obtenus',
              val: `${related.fundedCount} (${formatCompactMGA(related.totalFunding)})`,
            },
            { label: 'Actifs post-incubation', val: related.activePost },
          ].map((item) => (
            <div key={item.label} className="p-4">
              <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">{item.label}</div>
              <div className="mt-1.5 text-lg font-bold font-display tabular-nums">{item.val}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
