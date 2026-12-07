import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { Application, ApplicationStatus, MaturityLevel } from '../../types';
import {
  computeApplicationScore,
  formatDateFr,
  REFERENCE_TODAY,
} from '../../utils/formatters';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Modal } from '../../components/feedback/Modal';
import { StatusBadge } from '../../components/feedback/StatusBadge';
import { ColumnDef, DataTable } from '../../components/tables/DataTable';

interface ApplicationsListPageProps {
  mode?: 'all' | 'evaluations' | 'admissions';
}

const ALL_STATUSES: ApplicationStatus[] = [
  'Brouillon',
  'Soumise',
  'À examiner',
  'En évaluation',
  'Entretien programmé',
  'Acceptée',
  'Refusée',
  "Liste d'attente",
];

export const ApplicationsListPage: React.FC<ApplicationsListPageProps> = ({
  mode = 'all',
}) => {
  const { data, addApplication } = useAppStore();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('Tous');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [sectorFilter, setSectorFilter] = useState('Tous');
  const [assigneeFilter, setAssigneeFilter] = useState('Tous');
  const [modalOpen, setModalOpen] = useState(false);

  // Formulaire nouvelle candidature
  const [candidateName, setCandidateName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+261 34 ');
  const [city, setCity] = useState('Antananarivo');
  const [projectName, setProjectName] = useState('');
  const [sector, setSector] = useState('AgriTech & Intrants');
  const [programId, setProgramId] = useState(data.programs[0]?.id ?? 'prog-1');
  const [maturityLevel, setMaturityLevel] = useState<MaturityLevel>('Prototype');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [targetMarket, setTargetMarket] = useState('');
  const [businessModel, setBusinessModel] = useState('');
  const [needsText, setNeedsText] = useState('');

  const sectors = useMemo(
    () => Array.from(new Set(data.applications.map((a) => a.sector))).sort(),
    [data.applications]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.applications.filter((a) => {
      if (mode === 'evaluations') {
        const relevant =
          a.status === 'Soumise' ||
          a.status === 'À examiner' ||
          a.status === 'En évaluation' ||
          a.status === 'Entretien programmé';
        if (!relevant) return false;
      }
      if (mode === 'admissions') {
        const relevant =
          a.status === 'Entretien programmé' ||
          a.status === 'Acceptée' ||
          a.status === "Liste d'attente" ||
          a.status === 'Refusée' ||
          (a.status === 'En évaluation' && a.evaluations.length > 0);
        if (!relevant) return false;
      }

      const matchProg = programFilter === 'Tous' || a.programId === programFilter;
      const matchStatus = statusFilter === 'Tous' || a.status === statusFilter;
      const matchSector = sectorFilter === 'Tous' || a.sector === sectorFilter;
      const matchAssignee = assigneeFilter === 'Tous' || a.assigneeId === assigneeFilter;
      const matchSearch =
        !q ||
        a.reference.toLowerCase().includes(q) ||
        a.candidateName.toLowerCase().includes(q) ||
        a.projectName.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q);
      return matchProg && matchStatus && matchSector && matchAssignee && matchSearch;
    });
  }, [data.applications, mode, search, programFilter, statusFilter, sectorFilter, assigneeFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim() || !projectName.trim()) return;
    const created = addApplication({
      candidateName: candidateName.trim(),
      email: email.trim() || 'contact@projet.mg',
      phone: phone.trim(),
      city: city.trim(),
      projectName: projectName.trim(),
      sector,
      programId,
      submittedAt: REFERENCE_TODAY,
      status: 'Soumise',
      assigneeId: 'member-1',
      maturityLevel,
      problem: problem.trim() || 'Problème terrain en cours de qualification.',
      solution: solution.trim() || 'Solution entrepreneuriale proposée.',
      targetMarket: targetMarket.trim() || 'Marché national malgache.',
      businessModel: businessModel.trim() || 'Modèle économique en cours de formalisation.',
      supportNeeds: needsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      attachments: [],
    });
    setModalOpen(false);
    setCandidateName('');
    setEmail('');
    setProjectName('');
    setProblem('');
    setSolution('');
    setTargetMarket('');
    setBusinessModel('');
    setNeedsText('');
    navigate(`/candidatures/${created.id}`);
  };

  const pageHeader =
    mode === 'evaluations'
      ? {
          title: 'Évaluations des candidatures',
          subtitle:
            'Instruisez les dossiers soumis, notez les critères et formulez une recommandation motivée.',
        }
      : mode === 'admissions'
      ? {
          title: 'Admissions et sélections',
          subtitle:
            'Statuez sur les dossiers évalués et convertissez les projets acceptés en dossiers entrepreneurs.',
        }
      : {
          title: 'Toutes les candidatures',
          subtitle:
            'Centralisez les dossiers reçus, suivez leur avancement et pilotez la sélection.',
        };

  const columns: ColumnDef<Application>[] = [
    {
      key: 'ref',
      header: 'Référence',
      sortValue: (a) => a.reference,
      render: (a) => (
        <span className="font-mono text-xs text-[#4B5563] dark:text-[#A5B4C5]">
          {a.reference}
        </span>
      ),
    },
    {
      key: 'candidate',
      header: 'Candidat & Projet',
      sortValue: (a) => a.projectName,
      render: (a) => (
        <div>
          <div className="font-medium">{a.projectName}</div>
          <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
            {a.candidateName} · {a.city}
          </div>
        </div>
      ),
    },
    {
      key: 'sector',
      header: 'Secteur',
      sortValue: (a) => a.sector,
      render: (a) => <span className="text-xs">{a.sector}</span>,
    },
    {
      key: 'program',
      header: 'Programme demandé',
      sortValue: (a) => data.programs.find((p) => p.id === a.programId)?.name ?? '',
      render: (a) => (
        <span className="text-xs">
          {data.programs.find((p) => p.id === a.programId)?.name ?? '—'}
        </span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      sortValue: (a) => a.submittedAt,
      render: (a) => (
        <span className="text-xs tabular-nums whitespace-nowrap">
          {formatDateFr(a.submittedAt)}
        </span>
      ),
    },
    {
      key: 'score',
      header: 'Score',
      align: 'right',
      sortValue: (a) => computeApplicationScore(a) ?? -1,
      render: (a) => {
        const s = computeApplicationScore(a);
        return (
          <span className="tabular-nums font-medium">
            {s !== null ? `${s}/100` : '—'}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Statut',
      sortValue: (a) => a.status,
      render: (a) => <StatusBadge label={a.status} />,
    },
    {
      key: 'assignee',
      header: 'Responsable',
      sortValue: (a) => data.team.find((m) => m.id === a.assigneeId)?.fullName ?? '',
      render: (a) => (
        <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
          {data.team.find((m) => m.id === a.assigneeId)?.fullName ?? '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">
            {pageHeader.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            {pageHeader.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle candidature</span>
        </button>
      </div>

      {/* Barre de recherche avancée et filtres */}
      <div className="panel-surface p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        <div className="flex items-center bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5 focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#22252A] focus-within:border-[#426B78] transition-colors">
          <Search className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#A5B4C5] mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Réf., candidat, projet, ville..."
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
          aria-label="Filtrer par statut"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded px-3 py-1.5"
        >
          <option value="Tous">Tous les statuts</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrer par secteur"
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded px-3 py-1.5"
        >
          <option value="Tous">Tous les secteurs</option>
          {sectors.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrer par responsable"
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded px-3 py-1.5"
        >
          <option value="Tous">Tous responsables</option>
          {data.team.map((m) => (
            <option key={m.id} value={m.id}>
              {m.fullName}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(a) => a.id}
        onRowClick={(a) => navigate(`/candidatures/${a.id}`)}
        emptyView={
          <EmptyState
            title="Aucune candidature correspondante"
            description="Modifiez vos filtres de recherche ou enregistrez une nouvelle candidature."
            actionLabel="Nouvelle candidature"
            onAction={() => setModalOpen(true)}
          />
        }
      />

      {/* Modale Création de candidature organisée par sections */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Enregistrer une candidature"
        subtitle="Saisie structurée du dossier porteur et projet."
        maxWidthClass="max-w-3xl"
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
              form="new-app-form"
              className="px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white hover:bg-[#365863]"
            >
              Enregistrer le dossier
            </button>
          </>
        }
      >
        <form id="new-app-form" onSubmit={handleCreate} className="space-y-6">
          {/* Section 1 */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-semibold text-[#426B78] dark:text-[#6F929C]">
              1. Porteur de projet
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Nom complet *</label>
                <input
                  required
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Ex. : Nirina Rakotoson"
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
            </div>
          </fieldset>

          {/* Section 2 */}
          <fieldset className="space-y-3 pt-4 border-t border-[#E2E5E9] dark:border-[#363C44]">
            <legend className="text-xs font-semibold text-[#426B78] dark:text-[#6F929C]">
              2. Projet & programme demandé
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Nom du projet *</label>
                <input
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Ex. : Mahajanga BioPêche"
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Programme visé</label>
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
                <label className="block text-xs font-medium mb-1">Secteur d&apos;activité</label>
                <select
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                >
                  {[
                    'AgriTech & Intrants',
                    'Agroalimentaire',
                    'Artisanat & Textile durable',
                    'Logistique & Mobilité',
                    'Énergie renouvelable',
                    'Économie circulaire',
                    'FinTech & Services',
                    'Santé & Cosmétique naturelle',
                    'Éducation & Formation',
                    'Écotourisme',
                  ].map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Niveau de maturité</label>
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
          </fieldset>

          {/* Section 3 */}
          <fieldset className="space-y-3 pt-4 border-t border-[#E2E5E9] dark:border-[#363C44]">
            <legend className="text-xs font-semibold text-[#426B78] dark:text-[#6F929C]">
              3. Contenu entrepreneurial
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Problème identifié</label>
                <textarea
                  rows={2}
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Solution proposée</label>
                <textarea
                  rows={2}
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Marché ciblé</label>
                <input
                  value={targetMarket}
                  onChange={(e) => setTargetMarket(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Modèle économique</label>
                <input
                  value={businessModel}
                  onChange={(e) => setBusinessModel(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Besoins d&apos;accompagnement (séparés par des virgules)
              </label>
              <input
                value={needsText}
                onChange={(e) => setNeedsText(e.target.value)}
                placeholder="Ex. : Trésorerie, Accès marché, Certification"
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
          </fieldset>
        </form>
      </Modal>
    </div>
  );
};
