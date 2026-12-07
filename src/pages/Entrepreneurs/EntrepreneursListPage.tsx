import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Archive, Plus, Search } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import {
  DevelopmentStage,
  Entrepreneur,
  EntrepreneurStatus,
  MaturityLevel,
} from '../../types';
import { computeJourneyProgress, REFERENCE_TODAY } from '../../utils/formatters';
import { Avatar } from '../../components/feedback/Avatar';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Modal } from '../../components/feedback/Modal';
import { StatusBadge } from '../../components/feedback/StatusBadge';
import { ColumnDef, DataTable } from '../../components/tables/DataTable';

export const EntrepreneursListPage: React.FC = () => {
  const { data, addEntrepreneur, archiveEntrepreneur } = useAppStore();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('Tous');
  const [coachFilter, setCoachFilter] = useState('Tous');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [modalOpen, setModalOpen] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<Entrepreneur | null>(null);

  // Formulaire création manuelle
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+261 34 ');
  const [city, setCity] = useState('Antananarivo');
  const [region, setRegion] = useState('Analamanga');
  const [sector, setSector] = useState('AgriTech & Intrants');
  const [programId, setProgramId] = useState(data.programs[0]?.id ?? 'prog-1');
  const [coachId, setCoachId] = useState('member-2');
  const [developmentStage, setDevelopmentStage] = useState<DevelopmentStage>('Diagnostic');
  const [maturityLevel, setMaturityLevel] = useState<MaturityLevel>('Prototype');
  const [projectSummary, setProjectSummary] = useState('');

  const coaches = useMemo(
    () => data.team.filter((m) => m.role === 'Coach'),
    [data.team]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.entrepreneurs.filter((e) => {
      const matchProg = programFilter === 'Tous' || e.programId === programFilter;
      const matchCoach = coachFilter === 'Tous' || e.coachId === coachFilter;
      const matchStatus = statusFilter === 'Tous' || e.status === statusFilter;
      const matchSearch =
        !q ||
        e.fullName.toLowerCase().includes(q) ||
        e.companyName.toLowerCase().includes(q) ||
        e.sector.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q);
      return matchProg && matchCoach && matchStatus && matchSearch;
    });
  }, [data.entrepreneurs, search, programFilter, coachFilter, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !companyName.trim()) return;
    const created = addEntrepreneur({
      fullName: fullName.trim(),
      companyName: companyName.trim(),
      email: email.trim() || 'entrepreneur@incubatrack.mg',
      phone: phone.trim(),
      city: city.trim(),
      region: region.trim(),
      sector,
      programId,
      coachId,
      developmentStage,
      status: 'Actif',
      maturityLevel,
      projectSummary:
        projectSummary.trim() || 'Projet entrepreneurial suivi dans le cadre du programme.',
      legalStatus: 'Informel',
      companyCreated: false,
      fundingObtained: false,
      fundingAmountMGA: 0,
      activePostIncubation: false,
      jobsCreated: 1,
      annualRevenueMGA: 0,
      joinedAt: REFERENCE_TODAY,
    });
    setModalOpen(false);
    setFullName('');
    setCompanyName('');
    setEmail('');
    setProjectSummary('');
    navigate(`/entrepreneurs/${created.id}`);
  };

  const getProgress = (entId: string) => {
    const j = data.journeys.find((jr) => jr.entrepreneurId === entId);
    return computeJourneyProgress(j);
  };

  const columns: ColumnDef<Entrepreneur>[] = [
    {
      key: 'name',
      header: 'Entrepreneur',
      sortValue: (e) => e.fullName,
      render: (e) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={e.fullName} src={e.avatarUrl} size="sm" />
          <div>
            <div className="font-medium">{e.fullName}</div>
            <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">{e.city}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'company',
      header: 'Entreprise / Projet',
      sortValue: (e) => e.companyName,
      render: (e) => <span className="font-medium">{e.companyName}</span>,
    },
    {
      key: 'sector',
      header: 'Secteur',
      sortValue: (e) => e.sector,
      render: (e) => <span className="text-xs">{e.sector}</span>,
    },
    {
      key: 'program',
      header: 'Programme',
      sortValue: (e) => data.programs.find((p) => p.id === e.programId)?.name ?? '',
      render: (e) => (
        <span className="text-xs">
          {data.programs.find((p) => p.id === e.programId)?.name ?? '—'}
        </span>
      ),
    },
    {
      key: 'stage',
      header: 'Stade',
      sortValue: (e) => e.developmentStage,
      render: (e) => <span className="text-xs">{e.developmentStage}</span>,
    },
    {
      key: 'coach',
      header: 'Coach assigné',
      sortValue: (e) => data.team.find((m) => m.id === e.coachId)?.fullName ?? '',
      render: (e) => (
        <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
          {data.team.find((m) => m.id === e.coachId)?.fullName ?? '—'}
        </span>
      ),
    },
    {
      key: 'progress',
      header: 'Progression',
      align: 'right',
      sortValue: (e) => getProgress(e.id),
      render: (e) => {
        const p = getProgress(e.id);
        return (
          <div className="inline-flex items-center gap-2 justify-end">
            <div className="w-14 h-1.5 bg-[#F0F1F3] dark:bg-[#17191D] rounded-xs overflow-hidden">
              <div className="h-full bg-[#426B78]" style={{ width: `${p}%` }} />
            </div>
            <span className="text-xs tabular-nums w-8 text-right">{p}%</span>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Statut',
      sortValue: (e) => e.status,
      render: (e) => <StatusBadge label={e.status} />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (e) =>
        e.status !== 'Archivé' ? (
          <button
            type="button"
            onClick={(ev) => {
              ev.stopPropagation();
              setArchiveTarget(e);
            }}
            aria-label={`Archiver ${e.fullName}`}
            className="p-1.5 rounded text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#B96868]"
          >
            <Archive className="w-3.5 h-3.5" />
          </button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">Entrepreneurs</h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            Suivez les porteurs admis, leur progression de parcours et leur coaching individuel.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un entrepreneur</span>
        </button>
      </div>

      {/* Filtres */}
      <div className="panel-surface p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="flex items-center bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5 focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#22252A] focus-within:border-[#426B78] transition-colors">
          <Search className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#A5B4C5] mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nom, entreprise, secteur, ville..."
            className="w-full bg-transparent text-xs sm:text-sm focus:outline-none"
          />
        </div>

        <select
          aria-label="Filtrer par programme"
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded px-3 py-1.5"
        >
          <option value="Tous">Tous les programmes</option>
          {data.programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrer par coach"
          value={coachFilter}
          onChange={(e) => setCoachFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded px-3 py-1.5"
        >
          <option value="Tous">Tous les coachs</option>
          {coaches.map((c) => (
            <option key={c.id} value={c.id}>
              {c.fullName}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrer par statut"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded px-3 py-1.5"
        >
          <option value="Tous">Tous les statuts</option>
          {(['Actif', 'En pause', 'Diplômé', 'Abandon', 'Archivé'] as EntrepreneurStatus[]).map(
            (st) => (
              <option key={st} value={st}>
                {st}
              </option>
            )
          )}
        </select>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(e) => e.id}
        onRowClick={(e) => navigate(`/entrepreneurs/${e.id}`)}
        emptyView={
          <EmptyState
            title="Aucun entrepreneur trouvé"
            description="Modifiez vos filtres ou ajoutez manuellement un dossier entrepreneur."
            actionLabel="Ajouter un entrepreneur"
            onAction={() => setModalOpen(true)}
          />
        }
      />

      {/* Modale Création */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Créer un dossier entrepreneur"
        subtitle="Le parcours d'accompagnement associé sera généré automatiquement."
        maxWidthClass="max-w-2xl"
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
              form="new-ent-form"
              className="px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white hover:bg-[#365863]"
            >
              Créer le dossier
            </button>
          </>
        }
      >
        <form id="new-ent-form" onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Nom complet *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Entreprise ou projet *</label>
              <input
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Téléphone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Ville</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Région</label>
              <input
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Programme</label>
              <select
                value={programId}
                onChange={(e) => setProgramId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {data.programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Coach assigné</label>
              <select
                value={coachId}
                onChange={(e) => setCoachId(e.target.value)}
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
              <label className="block text-xs font-medium mb-1">Secteur</label>
              <input
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Stade de développement</label>
              <select
                value={developmentStage}
                onChange={(e) => setDevelopmentStage(e.target.value as DevelopmentStage)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="Diagnostic">Diagnostic</option>
                <option value="Structuration">Structuration</option>
                <option value="Validation">Validation</option>
                <option value="Croissance">Croissance</option>
                <option value="Préparation financement">Préparation financement</option>
                <option value="Post-incubation">Post-incubation</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Maturité</label>
              <select
                value={maturityLevel}
                onChange={(e) => setMaturityLevel(e.target.value as MaturityLevel)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="Idéation">Idéation</option>
                <option value="Prototype">Prototype</option>
                <option value="Amorçage">Amorçage</option>
                <option value="Croissance">Croissance</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Présentation du projet</label>
            <textarea
              rows={3}
              value={projectSummary}
              onChange={(e) => setProjectSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) archiveEntrepreneur(archiveTarget.id);
        }}
        title="Archiver le dossier entrepreneur"
        message={`Souhaitez-vous archiver le dossier de ${archiveTarget?.fullName ?? ''} (${archiveTarget?.companyName ?? ''}) ?`}
        confirmLabel="Archiver"
        danger={false}
      />
    </div>
  );
};
