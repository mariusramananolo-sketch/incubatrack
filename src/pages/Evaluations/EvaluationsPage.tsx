import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { EvaluationMoment, ProgramEvaluation } from '../../types';
import {
  computeEvaluationAverage,
  formatDateFr,
  REFERENCE_TODAY,
} from '../../utils/formatters';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Modal, SidePanel } from '../../components/feedback/Modal';
import { ColumnDef, DataTable } from '../../components/tables/DataTable';

const MOMENTS: EvaluationMoment[] = [
  'Évaluation initiale',
  'Évaluation intermédiaire',
  'Évaluation finale',
  'Évaluation post-incubation',
];

const DEFAULT_CRITERIA = [
  'Maîtrise opérationnelle',
  'Traction commerciale',
  'Discipline financière',
  'Leadership & autonomie',
];

export const EvaluationsPage: React.FC = () => {
  const { data, addProgramEvaluation } = useAppStore();

  const [search, setSearch] = useState('');
  const [momentFilter, setMomentFilter] = useState('Tous');
  const [programFilter, setProgramFilter] = useState('Tous');
  const [selectedEval, setSelectedEval] = useState<ProgramEvaluation | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Form
  const [entId, setEntId] = useState(data.entrepreneurs[0]?.id ?? 'ent-01');
  const [evaluatorId, setEvaluatorId] = useState('member-5');
  const [moment, setMoment] = useState<EvaluationMoment>('Évaluation intermédiaire');
  const [scores, setScores] = useState<number[]>([4, 4, 3, 4]);
  const [critComments, setCritComments] = useState<string[]>(['', '', '', '']);
  const [strengths, setStrengths] = useState('');
  const [difficulties, setDifficulties] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [comments, setComments] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.evaluations
      .filter((ev) => {
        const ent = data.entrepreneurs.find((e) => e.id === ev.entrepreneurId);
        const matchMoment = momentFilter === 'Tous' || ev.moment === momentFilter;
        const matchProg = programFilter === 'Tous' || ev.programId === programFilter;
        const matchSearch =
          !q ||
          ent?.fullName.toLowerCase().includes(q) ||
          ent?.companyName.toLowerCase().includes(q) ||
          ev.comments.toLowerCase().includes(q);
        return matchMoment && matchProg && matchSearch;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.evaluations, data.entrepreneurs, search, momentFilter, programFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const ent = data.entrepreneurs.find((x) => x.id === entId);
    if (!ent) return;
    addProgramEvaluation({
      entrepreneurId: ent.id,
      programId: ent.programId,
      date: REFERENCE_TODAY,
      evaluatorId,
      moment,
      criteria: DEFAULT_CRITERIA.map((label, idx) => ({
        label,
        score: scores[idx] ?? 3,
        comment: critComments[idx]?.trim() || 'Observé lors de la revue.',
      })),
      comments: comments.trim() || 'Évaluation de suivi enregistrée.',
      strengths: strengths.trim() || 'Engagement du porteur.',
      difficulties: difficulties.trim() || 'Points d’attention opérationnels suivis.',
      recommendations: recommendations.trim() || 'Poursuivre le plan d’accompagnement.',
    });
    setCreateOpen(false);
    setStrengths('');
    setDifficulties('');
    setRecommendations('');
    setComments('');
  };

  const columns: ColumnDef<ProgramEvaluation>[] = [
    {
      key: 'date',
      header: 'Date',
      sortValue: (ev) => ev.date,
      render: (ev) => (
        <span className="text-xs tabular-nums whitespace-nowrap">
          {formatDateFr(ev.date)}
        </span>
      ),
    },
    {
      key: 'entrepreneur',
      header: 'Entrepreneur',
      sortValue: (ev) =>
        data.entrepreneurs.find((e) => e.id === ev.entrepreneurId)?.fullName ?? '',
      render: (ev) => {
        const ent = data.entrepreneurs.find((e) => e.id === ev.entrepreneurId);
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
      key: 'program',
      header: 'Programme',
      sortValue: (ev) => data.programs.find((p) => p.id === ev.programId)?.name ?? '',
      render: (ev) => (
        <span className="text-xs">
          {data.programs.find((p) => p.id === ev.programId)?.name ?? '—'}
        </span>
      ),
    },
    {
      key: 'moment',
      header: 'Moment',
      sortValue: (ev) => ev.moment,
      render: (ev) => <span className="text-xs font-medium">{ev.moment}</span>,
    },
    {
      key: 'evaluator',
      header: 'Évaluateur',
      sortValue: (ev) => data.team.find((m) => m.id === ev.evaluatorId)?.fullName ?? '',
      render: (ev) => (
        <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
          {data.team.find((m) => m.id === ev.evaluatorId)?.fullName ?? '—'}
        </span>
      ),
    },
    {
      key: 'avg',
      header: 'Note moyenne',
      align: 'right',
      sortValue: (ev) => computeEvaluationAverage(ev),
      render: (ev) => (
        <span className="font-mono font-semibold tabular-nums">
          {computeEvaluationAverage(ev)} / 5
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">
            Évaluations de parcours
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            Réalisez les bilans initiaux, intermédiaires, finaux et post-incubation des entrepreneurs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle évaluation</span>
        </button>
      </div>

      {/* Filtres */}
      <div className="panel-surface p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="flex items-center bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5 focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#22252A] focus-within:border-[#426B78] transition-colors">
          <Search className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#A5B4C5] mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Entrepreneur, entreprise..."
            className="w-full bg-transparent text-xs sm:text-sm focus:outline-none"
          />
        </div>
        <select
          aria-label="Moment d'évaluation"
          value={momentFilter}
          onChange={(e) => setMomentFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5"
        >
          <option value="Tous">Tous les moments</option>
          {MOMENTS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          aria-label="Programme"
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
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(ev) => ev.id}
        onRowClick={setSelectedEval}
        emptyView={
          <EmptyState
            title="Aucune évaluation enregistrée"
            description="Saisissez une évaluation pour un entrepreneur accompagné."
            actionLabel="Nouvelle évaluation"
            onAction={() => setCreateOpen(true)}
          />
        }
      />

      {/* Panneau latéral Détail évaluation */}
      <SidePanel
        open={Boolean(selectedEval)}
        onClose={() => setSelectedEval(null)}
        title={selectedEval?.moment ?? 'Évaluation'}
        subtitle={
          selectedEval
            ? `${
                data.entrepreneurs.find((e) => e.id === selectedEval.entrepreneurId)
                  ?.fullName ?? ''
              } · ${formatDateFr(selectedEval.date)}`
            : undefined
        }
      >
        {selectedEval && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E5E9] dark:border-[#363C44]">
              <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Évaluateur :{' '}
                {data.team.find((m) => m.id === selectedEval.evaluatorId)?.fullName}
              </span>
              <span className="font-mono font-bold tabular-nums text-[#426B78] dark:text-[#6F929C]">
                Moyenne : {computeEvaluationAverage(selectedEval)} / 5
              </span>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[#4B5563] dark:text-[#A5B4C5]">
                Critères évalués
              </h3>
              {selectedEval.criteria.map((c, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded bg-[#F0F1F3]/60 dark:bg-[#17191D] space-y-1"
                >
                  <div className="flex justify-between font-medium text-xs">
                    <span>{c.label}</span>
                    <span className="font-mono tabular-nums">{c.score} / 5</span>
                  </div>
                  <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">{c.comment}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-2 border-t border-[#E2E5E9] dark:border-[#363C44]">
              <div>
                <h4 className="text-xs font-semibold text-[#56866F]">Points forts</h4>
                <p className="text-xs mt-0.5 leading-relaxed">{selectedEval.strengths}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[#C58D4F]">Difficultés</h4>
                <p className="text-xs mt-0.5 leading-relaxed">{selectedEval.difficulties}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[#426B78] dark:text-[#6F929C]">
                  Recommandations
                </h4>
                <p className="text-xs mt-0.5 leading-relaxed">
                  {selectedEval.recommendations}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[#4B5563] dark:text-[#A5B4C5]">
                  Appréciation générale
                </h4>
                <p className="text-xs mt-0.5 leading-relaxed">{selectedEval.comments}</p>
              </div>
            </div>
          </div>
        )}
      </SidePanel>

      {/* Modale Nouvelle Évaluation */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Enregistrer une évaluation de parcours"
        maxWidthClass="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded border border-[#E2E5E9] dark:border-[#363C44]"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="new-peval-form"
              className="px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white"
            >
              Enregistrer l&apos;évaluation
            </button>
          </>
        }
      >
        <form id="new-peval-form" onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Entrepreneur</label>
              <select
                value={entId}
                onChange={(e) => setEntId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {data.entrepreneurs.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Moment</label>
              <select
                value={moment}
                onChange={(e) => setMoment(e.target.value as EvaluationMoment)}
                className="w-full px-3 py-2 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {MOMENTS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Évaluateur</label>
              <select
                value={evaluatorId}
                onChange={(e) => setEvaluatorId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {data.team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#E2E5E9] dark:border-[#363C44]">
            <div className="text-xs font-semibold">Notation des critères (1 à 5)</div>
            {DEFAULT_CRITERIA.map((label, idx) => (
              <div key={label} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <span className="sm:col-span-4 text-xs">{label}</span>
                <div className="sm:col-span-3 flex items-center gap-2">
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={scores[idx]}
                    onChange={(e) => {
                      const next = [...scores];
                      next[idx] = Number(e.target.value);
                      setScores(next);
                    }}
                    className="w-20 accent-[#426B78]"
                  />
                  <span className="font-mono text-xs tabular-nums">{scores[idx]}/5</span>
                </div>
                <input
                  type="text"
                  value={critComments[idx]}
                  onChange={(e) => {
                    const next = [...critComments];
                    next[idx] = e.target.value;
                    setCritComments(next);
                  }}
                  placeholder="Observation..."
                  className="sm:col-span-5 px-2.5 py-1.5 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Points forts</label>
              <textarea
                rows={2}
                value={strengths}
                onChange={(e) => setStrengths(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Difficultés</label>
              <textarea
                rows={2}
                value={difficulties}
                onChange={(e) => setDifficulties(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Recommandations</label>
            <input
              value={recommendations}
              onChange={(e) => setRecommendations(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Synthèse générale</label>
            <textarea
              rows={2}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
