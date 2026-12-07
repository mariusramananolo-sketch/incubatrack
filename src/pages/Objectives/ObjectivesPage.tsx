import React, { useMemo, useState } from 'react';
import { History, Plus, Search, Trash2, TrendingUp } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { Objective, ObjectiveCategory, ObjectiveStatus } from '../../types';
import {
  computeObjectiveProgress,
  computeObjectiveStatus,
  formatDateFr,
} from '../../utils/formatters';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Modal, SidePanel } from '../../components/feedback/Modal';
import { StatusBadge } from '../../components/feedback/StatusBadge';

type GroupView = 'entrepreneur' | 'programme' | 'categorie' | 'statut';

const CATEGORIES: ObjectiveCategory[] = [
  'Stratégie & Business Plan',
  'Commercial & Clients',
  'Formalisation',
  'Finance & Gestion',
  'Emploi & Impact',
  'Distribution & Opérations',
];

export const ObjectivesPage: React.FC = () => {
  const { data, addObjective, recordObjectiveMeasurement, deleteObjective } =
    useAppStore();

  const [groupView, setGroupView] = useState<GroupView>('entrepreneur');
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('Tous');
  const [categoryFilter, setCategoryFilter] = useState('Tous');
  const [statusFilter, setStatusFilter] = useState('Tous');

  const [selectedObjId, setSelectedObjId] = useState<string | null>(null);
  const selectedObj = useMemo(
    () => data.objectives.find((o) => o.id === selectedObjId) ?? null,
    [data.objectives, selectedObjId]
  );

  const [measureValue, setMeasureValue] = useState<number>(0);
  const [measureNote, setMeasureNote] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Objective | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [cEntId, setCEntId] = useState(data.entrepreneurs[0]?.id ?? 'ent-01');
  const [cTitle, setCTitle] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cCat, setCCat] = useState<ObjectiveCategory>('Commercial & Clients');
  const [cInit, setCInit] = useState(0);
  const [cTarget, setCTarget] = useState(10);
  const [cCurrent, setCCurrent] = useState(0);
  const [cUnit, setCUnit] = useState('clients');
  const [cDeadline, setCDeadline] = useState('2027-02-28');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.objectives.filter((o) => {
      const ent = data.entrepreneurs.find((e) => e.id === o.entrepreneurId);
      const status = computeObjectiveStatus(o);
      const matchProg =
        programFilter === 'Tous' || ent?.programId === programFilter;
      const matchCat = categoryFilter === 'Tous' || o.category === categoryFilter;
      const matchStatus = statusFilter === 'Tous' || status === statusFilter;
      const matchSearch =
        !q ||
        o.title.toLowerCase().includes(q) ||
        ent?.fullName.toLowerCase().includes(q) ||
        ent?.companyName.toLowerCase().includes(q);
      return matchProg && matchCat && matchStatus && matchSearch;
    });
  }, [data.objectives, data.entrepreneurs, search, programFilter, categoryFilter, statusFilter]);

  const grouped = useMemo(() => {
    const groups = new Map<string, Objective[]>();
    filtered.forEach((o) => {
      const ent = data.entrepreneurs.find((e) => e.id === o.entrepreneurId);
      const prog = ent
        ? data.programs.find((p) => p.id === ent.programId)
        : undefined;
      let key = 'Autres';
      if (groupView === 'entrepreneur') {
        key = ent ? `${ent.fullName} — ${ent.companyName}` : 'Entrepreneur';
      } else if (groupView === 'programme') {
        key = prog?.name ?? 'Programme';
      } else if (groupView === 'categorie') {
        key = o.category;
      } else {
        key = computeObjectiveStatus(o);
      }
      const arr = groups.get(key) ?? [];
      arr.push(o);
      groups.set(key, arr);
    });
    return Array.from(groups.entries());
  }, [filtered, groupView, data.entrepreneurs, data.programs]);

  const openMeasurementPanel = (obj: Objective) => {
    setSelectedObjId(obj.id);
    setMeasureValue(obj.currentValue);
    setMeasureNote('');
  };

  const handleRecordMeasure = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedObj) return;
    recordObjectiveMeasurement(
      selectedObj.id,
      Number(measureValue),
      measureNote.trim() || 'Mise à jour de suivi.'
    );
    setMeasureNote('');
  };

  const handleCreateObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    const journey = data.journeys.find((j) => j.entrepreneurId === cEntId);
    addObjective({
      title: cTitle.trim(),
      description: cDesc.trim(),
      entrepreneurId: cEntId,
      journeyId: journey?.id ?? '',
      category: cCat,
      initialValue: Number(cInit) || 0,
      targetValue: Number(cTarget) || 1,
      currentValue: Number(cCurrent) || 0,
      unit: cUnit.trim() || 'unités',
      deadline: cDeadline,
      measurements: [
        {
          id: `m-init-${Date.now()}`,
          date: '2026-12-04',
          value: Number(cCurrent) || 0,
          note: 'Mesure initiale à la création',
          recordedBy: 'Claire Razafindrakoto',
        },
      ],
    });
    setCTitle('');
    setCDesc('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">
            Objectifs et progression
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            Mesurez les résultats quantitatifs atteints par chaque entrepreneur à partir des valeurs saisies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvel objectif</span>
        </button>
      </div>

      {/* Vues de regroupement + Filtres */}
      <div className="panel-surface p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-1 bg-[#F0F1F3] dark:bg-[#17191D] border border-[#E2E5E9]/70 dark:border-[#363C44]/70 p-1 rounded-md">
            {[
              { id: 'entrepreneur' as const, label: 'Par entrepreneur' },
              { id: 'programme' as const, label: 'Par programme' },
              { id: 'categorie' as const, label: 'Par catégorie' },
              { id: 'statut' as const, label: 'Par statut' },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setGroupView(v.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                  groupView === v.id
                    ? 'bg-[#FFFFFF] dark:bg-[#292D33] text-[#426B78] dark:text-[#6F929C] shadow-xs'
                    : 'text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#181C22] dark:hover:text-[#F1F4F8]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
            {filtered.length} objectif(s) affiché(s)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="flex items-center bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5 focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#22252A] focus-within:border-[#426B78] transition-colors">
            <Search className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#A5B4C5] mr-2 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Intitulé, entrepreneur..."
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
            aria-label="Filtrer par catégorie"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs sm:text-sm bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5"
          >
            <option value="Tous">Toutes catégories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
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
            {(['Non démarré', 'En cours', 'En retard', 'Atteint'] as ObjectiveStatus[]).map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      {grouped.length === 0 ? (
        <EmptyState
          title="Aucun objectif trouvé"
          description="Ajustez vos critères de recherche ou créez un nouvel objectif."
          actionLabel="Nouvel objectif"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {grouped.map(([groupTitle, items]) => (
            <section
              key={groupTitle}
              className="panel-surface overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA]/60 dark:bg-[#23262B]/60 flex items-center justify-between">
                <h2 className="text-sm font-semibold font-display">{groupTitle}</h2>
                <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
                  {items.length} objectif(s)
                </span>
              </div>

              <div className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
                {items.map((obj) => {
                  const ent = data.entrepreneurs.find((e) => e.id === obj.entrepreneurId);
                  const pct = computeObjectiveProgress(obj);
                  const status = computeObjectiveStatus(obj);
                  return (
                    <div
                      key={obj.id}
                      className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F0F1F3]/40 dark:hover:bg-[#17191D]/30"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-sm font-semibold">{obj.title}</span>
                          <StatusBadge label={status} />
                        </div>
                        <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] flex flex-wrap gap-x-2">
                          <span>{ent?.fullName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{obj.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            Échéance {formatDateFr(obj.deadline)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="w-44 space-y-1">
                          <div className="flex justify-between text-xs tabular-nums">
                            <span>
                              {obj.currentValue} / {obj.targetValue} {obj.unit}
                            </span>
                            <span className="font-semibold">{pct} %</span>
                          </div>
                          <div className="h-1.5 w-full bg-[#F0F1F3] dark:bg-[#17191D] rounded-xs overflow-hidden">
                            <div
                              className="h-full transition-all"
                              style={{
                                width: `${pct}%`,
                                backgroundColor:
                                  status === 'Atteint'
                                    ? '#56866F'
                                    : status === 'En retard'
                                    ? '#B96868'
                                    : '#426B78',
                              }}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => openMeasurementPanel(obj)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[#E2E5E9] dark:border-[#363C44] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] whitespace-nowrap"
                        >
                          <TrendingUp className="w-3.5 h-3.5 text-[#426B78] dark:text-[#6F929C]" />
                          <span>Mettre à jour</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(obj)}
                          aria-label={`Supprimer ${obj.title}`}
                          className="p-1.5 rounded text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#B96868]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Panneau latéral Mesures & Historique */}
      <SidePanel
        open={Boolean(selectedObj)}
        onClose={() => setSelectedObjId(null)}
        title={selectedObj?.title ?? 'Objectif'}
        subtitle={
          selectedObj
            ? `${
                data.entrepreneurs.find((e) => e.id === selectedObj.entrepreneurId)
                  ?.fullName ?? ''
              } · Cible : ${selectedObj.targetValue} ${selectedObj.unit}`
            : undefined
        }
      >
        {selectedObj && (
          <div className="space-y-6">
            <div className="p-4 rounded bg-[#F0F1F3]/70 dark:bg-[#17191D] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span>Progression calculée</span>
                <StatusBadge label={computeObjectiveStatus(selectedObj)} />
              </div>
              <div className="text-2xl font-bold font-display tabular-nums">
                {selectedObj.currentValue} / {selectedObj.targetValue} {selectedObj.unit}{' '}
                <span className="text-sm font-normal text-[#4B5563] dark:text-[#A5B4C5]">
                  ({computeObjectiveProgress(selectedObj)} %)
                </span>
              </div>
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Valeur initiale : {selectedObj.initialValue} {selectedObj.unit} · Échéance :{' '}
                {formatDateFr(selectedObj.deadline)}
              </p>
            </div>

            <form onSubmit={handleRecordMeasure} className="space-y-3">
              <h3 className="text-sm font-semibold font-display">
                Saisir une nouvelle mesure
              </h3>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Nouvelle valeur ({selectedObj.unit})
                </label>
                <input
                  type="number"
                  required
                  value={measureValue}
                  onChange={(e) => setMeasureValue(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Observation / justificatif
                </label>
                <input
                  type="text"
                  value={measureNote}
                  onChange={(e) => setMeasureNote(e.target.value)}
                  placeholder="Ex. : Contrats signés vérifiés lors du point mensuel"
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 text-xs font-medium rounded bg-[#426B78] text-white hover:bg-[#365863]"
              >
                Enregistrer la mesure
              </button>
            </form>

            <div className="pt-4 border-t border-[#E2E5E9] dark:border-[#363C44] space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold font-display">
                <History className="w-4 h-4 text-[#426B78] dark:text-[#6F929C]" />
                <span>Historique des mesures</span>
              </div>
              <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
                {[...selectedObj.measurements].reverse().map((m) => (
                  <li key={m.id} className="py-2.5 text-xs space-y-0.5">
                    <div className="flex justify-between font-medium">
                      <span className="tabular-nums">
                        {m.value} {selectedObj.unit}
                      </span>
                      <span className="text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
                        {formatDateFr(m.date)}
                      </span>
                    </div>
                    <p className="text-[#4B5563] dark:text-[#A5B4C5]">
                      {m.note} · {m.recordedBy}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </SidePanel>

      {/* Modale Nouvel objectif */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Créer un objectif mesurable"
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
              form="new-obj-form"
              className="px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white"
            >
              Créer l&apos;objectif
            </button>
          </>
        }
      >
        <form id="new-obj-form" onSubmit={handleCreateObjective} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Entrepreneur</label>
              <select
                value={cEntId}
                onChange={(e) => setCEntId(e.target.value)}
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
              <label className="block text-xs font-medium mb-1">Catégorie</label>
              <select
                value={cCat}
                onChange={(e) => setCCat(e.target.value as ObjectiveCategory)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Intitulé *</label>
            <input
              required
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              placeholder="Ex. : Obtenir 15 premiers clients récurrents"
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Description</label>
            <textarea
              rows={2}
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Valeur initiale</label>
              <input
                type="number"
                value={cInit}
                onChange={(e) => setCInit(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Valeur actuelle</label>
              <input
                type="number"
                value={cCurrent}
                onChange={(e) => setCCurrent(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Valeur cible</label>
              <input
                type="number"
                value={cTarget}
                onChange={(e) => setCTarget(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Unité</label>
              <input
                value={cUnit}
                onChange={(e) => setCUnit(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Date limite</label>
            <input
              type="date"
              value={cDeadline}
              onChange={(e) => setCDeadline(e.target.value)}
              className="px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteObjective(deleteTarget.id);
        }}
        title="Supprimer l'objectif"
        message={`Confirmez-vous la suppression de l'objectif « ${deleteTarget?.title ?? ''} » ?`}
        confirmLabel="Supprimer"
      />
    </div>
  );
};
