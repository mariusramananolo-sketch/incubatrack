import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Archive, Edit2, Plus, Search } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { Program, ProgramStatus } from '../../types';
import { computeJourneyProgress, formatDateFr } from '../../utils/formatters';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Modal } from '../../components/feedback/Modal';
import { StatusBadge } from '../../components/feedback/StatusBadge';
import { ColumnDef, DataTable } from '../../components/tables/DataTable';

export const ProgramsListPage: React.FC = () => {
  const { data, addProgram, updateProgram, archiveProgram } = useAppStore();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Tous');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Program | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Program | null>(null);

  // Form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [startDate, setStartDate] = useState('2026-09-01');
  const [endDate, setEndDate] = useState('2027-06-30');
  const [managerId, setManagerId] = useState('member-1');
  const [capacity, setCapacity] = useState(12);
  const [status, setStatus] = useState<ProgramStatus>('En préparation');

  const openCreate = () => {
    setEditing(null);
    setCode('PRG-2027');
    setName('');
    setDescription('');
    setObjectivesText('');
    setStartDate('2027-01-15');
    setEndDate('2027-10-30');
    setManagerId('member-1');
    setCapacity(10);
    setStatus('En préparation');
    setModalOpen(true);
  };

  const openEdit = (prog: Program, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditing(prog);
    setCode(prog.code);
    setName(prog.name);
    setDescription(prog.description);
    setObjectivesText(prog.objectives.join('\n'));
    setStartDate(prog.startDate);
    setEndDate(prog.endDate);
    setManagerId(prog.managerId);
    setCapacity(prog.capacity);
    setStatus(prog.status);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    const objectives = objectivesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editing) {
      updateProgram(editing.id, {
        code: code.trim(),
        name: name.trim(),
        description: description.trim(),
        objectives,
        startDate,
        endDate,
        managerId,
        capacity: Number(capacity) || 10,
        status,
      });
    } else {
      addProgram({
        code: code.trim(),
        name: name.trim(),
        description: description.trim(),
        objectives,
        startDate,
        endDate,
        managerId,
        capacity: Number(capacity) || 10,
        status,
        stageTemplates: structuredClone(data.settings.defaultStageTemplates),
      });
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.programs.filter((p) => {
      const matchStatus = statusFilter === 'Tous' || p.status === statusFilter;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [data.programs, search, statusFilter]);

  const getProgramMetrics = (progId: string) => {
    const apps = data.applications.filter((a) => a.programId === progId).length;
    const admitted = data.entrepreneurs.filter((e) => e.programId === progId).length;
    const journeys = data.journeys.filter((j) => j.programId === progId);
    const avg =
      journeys.length > 0
        ? Math.round(
            journeys.reduce((acc, j) => acc + computeJourneyProgress(j), 0) /
              journeys.length
          )
        : 0;
    return { apps, admitted, avg };
  };

  const columns: ColumnDef<Program>[] = [
    {
      key: 'name',
      header: 'Programme',
      sortValue: (p) => p.name,
      render: (p) => (
        <div>
          <div className="font-medium text-[#181C22] dark:text-[#F1F4F8]">
            {p.name}
          </div>
          <div className="text-xs font-mono text-[#4B5563] dark:text-[#A5B4C5]">
            {p.code}
          </div>
        </div>
      ),
    },
    {
      key: 'period',
      header: 'Période',
      sortValue: (p) => p.startDate,
      render: (p) => (
        <span className="text-xs tabular-nums text-[#4B5563] dark:text-[#A5B4C5] whitespace-nowrap">
          {formatDateFr(p.startDate)} – {formatDateFr(p.endDate)}
        </span>
      ),
    },
    {
      key: 'manager',
      header: 'Responsable',
      sortValue: (p) =>
        data.team.find((m) => m.id === p.managerId)?.fullName ?? '',
      render: (p) => (
        <span>
          {data.team.find((m) => m.id === p.managerId)?.fullName ?? '—'}
        </span>
      ),
    },
    {
      key: 'apps',
      header: 'Candidatures',
      align: 'right',
      sortValue: (p) => getProgramMetrics(p.id).apps,
      render: (p) => <span className="tabular-nums">{getProgramMetrics(p.id).apps}</span>,
    },
    {
      key: 'admitted',
      header: 'Admis / Places',
      align: 'right',
      sortValue: (p) => getProgramMetrics(p.id).admitted,
      render: (p) => (
        <span className="tabular-nums">
          {getProgramMetrics(p.id).admitted} / {p.capacity}
        </span>
      ),
    },
    {
      key: 'progress',
      header: 'Progression',
      align: 'right',
      sortValue: (p) => getProgramMetrics(p.id).avg,
      render: (p) => {
        const avg = getProgramMetrics(p.id).avg;
        return (
          <div className="inline-flex items-center gap-2 justify-end">
            <div className="w-16 h-1.5 bg-[#F0F1F3] dark:bg-[#17191D] rounded-xs overflow-hidden">
              <div
                className="h-full bg-[#426B78]"
                style={{ width: `${avg}%` }}
              />
            </div>
            <span className="text-xs font-medium tabular-nums w-9 text-right">
              {avg} %
            </span>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Statut',
      sortValue: (p) => p.status,
      render: (p) => <StatusBadge label={p.status} />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (p) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={(e) => openEdit(p, e)}
            aria-label={`Modifier ${p.name}`}
            className="p-1.5 rounded text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D]"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          {p.status !== 'Archivé' && (
            <button
              type="button"
              onClick={() => setArchiveTarget(p)}
              aria-label={`Archiver ${p.name}`}
              className="p-1.5 rounded text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#B96868] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D]"
            >
              <Archive className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">
            Programmes d&apos;incubation
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            Structurez vos cohortes, capacités d&apos;accueil, responsables et étapes types.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau programme</span>
        </button>
      </div>

      {/* Filtres */}
      <div className="panel-surface p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex items-center bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5 sm:w-80 focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#22252A] focus-within:border-[#426B78] transition-colors">
          <Search className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#A5B4C5] mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un programme ou code..."
            className="w-full bg-transparent text-xs sm:text-sm focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1 bg-[#F0F1F3] dark:bg-[#17191D] border border-[#E2E5E9]/70 dark:border-[#363C44]/70 p-1 rounded-md">
          {['Tous', 'Actif', 'En préparation', 'Clôturé', 'Archivé'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-[#FFFFFF] dark:bg-[#292D33] text-[#426B78] dark:text-[#6F929C] shadow-xs'
                  : 'text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#181C22] dark:hover:text-[#F1F4F8]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(p) => p.id}
        onRowClick={(p) => navigate(`/programmes/${p.id}`)}
        emptyView={
          <EmptyState
            title="Aucun programme trouvé"
            description="Ajustez vos filtres ou créez un nouveau programme d'incubation."
            actionLabel="Nouveau programme"
            onAction={openCreate}
          />
        }
      />

      {/* Modale Création / Modification */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Modifier le programme' : 'Créer un programme d’incubation'}
        subtitle="Renseignez les paramètres de cohorte et de pilotage."
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded border border-[#E2E5E9] dark:border-[#363C44] text-[#4B5563] dark:text-[#A5B4C5]"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="program-form"
              className="px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white hover:bg-[#365863]"
            >
              {editing ? 'Enregistrer' : 'Créer le programme'}
            </button>
          </>
        }
      >
        <form id="program-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Code *</label>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Nom du programme *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. : Incubation agro-écologie"
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Objectifs du programme (un par ligne)
            </label>
            <textarea
              rows={3}
              value={objectivesText}
              onChange={(e) => setObjectivesText(e.target.value)}
              placeholder="Ex. : Accompagner 10 porteurs jusqu'aux premiers contrats..."
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Date de lancement</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Date de clôture</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Responsable</label>
              <select
                value={managerId}
                onChange={(e) => setManagerId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {data.team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Nombre de places</label>
              <input
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Statut</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProgramStatus)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="En préparation">En préparation</option>
                <option value="Actif">Actif</option>
                <option value="Clôturé">Clôturé</option>
                <option value="Archivé">Archivé</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) archiveProgram(archiveTarget.id);
        }}
        title="Archiver le programme"
        message={`Confirmez-vous l'archivage de « ${archiveTarget?.name ?? ''} » ? Les dossiers associés resteront consultables.`}
        confirmLabel="Archiver"
        danger={false}
      />
    </div>
  );
};
