import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  CheckCircle2,
  Edit2,
  FileText,
  Plus,
} from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import {
  CoachingType,
  DevelopmentStage,
  DocumentCategory,
  EntrepreneurStatus,
} from '../../types';
import {
  computeEvaluationAverage,
  computeJourneyProgress,
  computeObjectiveProgress,
  computeObjectiveStatus,
  formatDateFr,
  formatMGA,
  REFERENCE_TODAY,
} from '../../utils/formatters';
import { Avatar } from '../../components/feedback/Avatar';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Modal } from '../../components/feedback/Modal';
import { StatusBadge } from '../../components/feedback/StatusBadge';

type EntTab =
  | 'profil'
  | 'parcours'
  | 'coaching'
  | 'documents'
  | 'resultats'
  | 'historique';

export const EntrepreneurDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    data,
    updateEntrepreneur,
    addCoachingSession,
    addDocument,
  } = useAppStore();

  const ent = data.entrepreneurs.find((e) => e.id === id);
  const [tab, setTab] = useState<EntTab>('profil');
  const [editOpen, setEditOpen] = useState(false);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);

  // Edit profile state
  const [editPhone, setEditPhone] = useState(ent?.phone ?? '');
  const [editCity, setEditCity] = useState(ent?.city ?? '');
  const [editCompany, setEditCompany] = useState(ent?.companyName ?? '');
  const [editCoachId, setEditCoachId] = useState(ent?.coachId ?? '');
  const [editStage, setEditStage] = useState<DevelopmentStage>(
    ent?.developmentStage ?? 'Diagnostic'
  );
  const [editStatus, setEditStatus] = useState<EntrepreneurStatus>(ent?.status ?? 'Actif');
  const [editLegal, setEditLegal] = useState(ent?.legalStatus ?? 'Informel');
  const [editSummary, setEditSummary] = useState(ent?.projectSummary ?? '');

  // Results inline edit state
  const [jobsCreated, setJobsCreated] = useState(ent?.jobsCreated ?? 0);
  const [annualRevenueMGA, setAnnualRevenueMGA] = useState(ent?.annualRevenueMGA ?? 0);
  const [companyCreated, setCompanyCreated] = useState(ent?.companyCreated ?? false);
  const [fundingObtained, setFundingObtained] = useState(ent?.fundingObtained ?? false);
  const [fundingAmountMGA, setFundingAmountMGA] = useState(ent?.fundingAmountMGA ?? 0);
  const [activePostIncubation, setActivePostIncubation] = useState(
    ent?.activePostIncubation ?? false
  );

  // Session quick modal
  const [sesDate, setSesDate] = useState('2026-12-14');
  const [sesTime, setSesTime] = useState('10:00');
  const [sesType, setSesType] = useState<CoachingType>('Stratégie');
  const [sesSubject, setSesSubject] = useState('');
  const [sesObjectives, setSesObjectives] = useState('');

  // Document quick modal
  const [docName, setDocName] = useState('');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('Livrables');
  const [docType, setDocType] = useState<'PDF' | 'DOCX' | 'XLSX' | 'PPTX'>('PDF');

  const related = useMemo(() => {
    if (!ent) return null;
    const program = data.programs.find((p) => p.id === ent.programId);
    const coach = data.team.find((m) => m.id === ent.coachId);
    const journey = data.journeys.find((j) => j.entrepreneurId === ent.id);
    const objectives = data.objectives.filter((o) => o.entrepreneurId === ent.id);
    const sessions = data.sessions
      .filter((s) => s.entrepreneurId === ent.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const evaluations = data.evaluations
      .filter((ev) => ev.entrepreneurId === ent.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const documents = data.documents.filter((d) => d.entrepreneurId === ent.id);
    const application = ent.applicationId
      ? data.applications.find((a) => a.id === ent.applicationId)
      : undefined;

    const nextSession = sessions
      .filter((s) => s.status === 'Planifiée' && s.date >= REFERENCE_TODAY)
      .sort((a, b) => a.date.localeCompare(b.date))[0];

    return {
      program,
      coach,
      journey,
      journeyProgress: computeJourneyProgress(journey),
      objectives,
      sessions,
      nextSession,
      evaluations,
      documents,
      application,
    };
  }, [ent, data]);

  if (!ent || !related) {
    return (
      <EmptyState
        title="Entrepreneur introuvable"
        description="Ce dossier n'existe pas ou a été supprimé."
        actionLabel="Retour à la liste"
        onAction={() => navigate('/entrepreneurs')}
      />
    );
  }

  const coaches = data.team.filter((m) => m.role === 'Coach');

  const openEditModal = () => {
    setEditPhone(ent.phone);
    setEditCity(ent.city);
    setEditCompany(ent.companyName);
    setEditCoachId(ent.coachId);
    setEditStage(ent.developmentStage);
    setEditStatus(ent.status);
    setEditLegal(ent.legalStatus);
    setEditSummary(ent.projectSummary);
    setEditOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateEntrepreneur(ent.id, {
      phone: editPhone,
      city: editCity,
      companyName: editCompany,
      coachId: editCoachId,
      developmentStage: editStage,
      status: editStatus,
      legalStatus: editLegal,
      projectSummary: editSummary,
    });
    setEditOpen(false);
  };

  const handleSaveResults = (e: React.FormEvent) => {
    e.preventDefault();
    updateEntrepreneur(ent.id, {
      jobsCreated: Number(jobsCreated) || 0,
      annualRevenueMGA: Number(annualRevenueMGA) || 0,
      companyCreated,
      fundingObtained,
      fundingAmountMGA: fundingObtained ? Number(fundingAmountMGA) || 0 : 0,
      activePostIncubation,
    });
  };

  const handlePlanSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sesSubject.trim()) return;
    addCoachingSession({
      entrepreneurId: ent.id,
      coachId: ent.coachId,
      journeyId: related.journey?.id ?? '',
      date: sesDate,
      time: sesTime,
      durationMinutes: 60,
      type: sesType,
      subject: sesSubject.trim(),
      objectives: sesObjectives.trim() || 'Point d’avancement opérationnel.',
      status: 'Planifiée',
      followUpActions: [],
    });
    setSesSubject('');
    setSesObjectives('');
    setSessionModalOpen(false);
  };

  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) return;
    addDocument({
      name: docName.trim(),
      category: docCategory,
      entrepreneurId: ent.id,
      programId: ent.programId,
      addedAt: REFERENCE_TODAY,
      authorName: 'Claire Razafindrakoto',
      fileType: docType,
      sizeLabel: '1,2 Mo',
      isLocalDemo: true,
    });
    setDocName('');
    setDocModalOpen(false);
  };

  const tabs: { id: EntTab; label: string }[] = [
    { id: 'profil', label: 'Profil' },
    { id: 'parcours', label: `Parcours (${related.journeyProgress} %)` },
    { id: 'coaching', label: `Coaching (${related.sessions.length})` },
    { id: 'documents', label: `Documents (${related.documents.length})` },
    { id: 'resultats', label: 'Résultats' },
    { id: 'historique', label: 'Historique' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <Link
          to="/entrepreneurs"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#426B78] mb-2.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour aux entrepreneurs</span>
        </Link>

        {/* En-tête éditorial soigné */}
        <div className="panel-surface p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <Avatar name={ent.fullName} src={ent.avatarUrl} size="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                  <span>{ent.sector}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ent.city}, {ent.region}</span>
                  <span aria-hidden="true">·</span>
                  <StatusBadge label={ent.status} />
                </div>
                <h1 className="text-xl sm:text-2xl font-bold font-display mt-1 tracking-tight">
                  {ent.fullName}
                </h1>
                <div className="text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold text-[#181C22] dark:text-[#F1F4F8]">
                    {ent.companyName}
                  </span>
                  <span>Programme : {related.program?.name ?? '—'}</span>
                  <span>Coach : {related.coach?.fullName ?? '—'}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setSessionModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#E2E5E9] dark:border-[#363C44] hover:bg-[#F7F8FA] dark:hover:bg-[#17191D] transition-colors"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-[#426B78] dark:text-[#6F929C]" />
                <span>Planifier RDV</span>
              </button>
              <button
                type="button"
                onClick={openEditModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Modifier la fiche</span>
              </button>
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

      {/* PROFIL */}
      {tab === 'profil' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 panel-surface p-5 space-y-5">
            <div>
              <h2 className="text-base font-semibold font-display mb-2">
                Présentation du projet entrepreneurial
              </h2>
              <p className="text-sm leading-relaxed text-[#181C22] dark:text-[#F1F4F8]">
                {ent.projectSummary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E2E5E9] dark:border-[#363C44] text-sm">
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Entreprise</div>
                <div className="font-medium mt-0.5">{ent.companyName}</div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Statut juridique</div>
                <div className="font-medium mt-0.5">{ent.legalStatus}</div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Secteur d&apos;activité</div>
                <div className="font-medium mt-0.5">{ent.sector}</div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Niveau de maturité</div>
                <div className="font-medium mt-0.5">{ent.maturityLevel}</div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Stade actuel</div>
                <div className="font-medium mt-0.5">{ent.developmentStage}</div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Date d&apos;admission</div>
                <div className="font-medium mt-0.5 tabular-nums">{formatDateFr(ent.joinedAt)}</div>
              </div>
            </div>

            {related.application && (
              <div className="pt-4 border-t border-[#E2E5E9] dark:border-[#363C44] flex items-center justify-between text-xs">
                <span className="text-[#4B5563] dark:text-[#A5B4C5]">
                  Candidature d&apos;origine :{' '}
                  <span className="font-mono">{related.application.reference}</span>
                </span>
                <Link
                  to={`/candidatures/${related.application.id}`}
                  className="text-[#426B78] dark:text-[#6F929C] font-medium hover:underline"
                >
                  Consulter le dossier de candidature
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 panel-surface p-5 space-y-4">
            <h2 className="text-base font-semibold font-display">Coordonnées & référent</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Email</dt>
                <dd className="font-medium">{ent.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Téléphone</dt>
                <dd className="font-medium tabular-nums">{ent.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Localisation</dt>
                <dd className="font-medium">
                  {ent.city}, {ent.region}
                </dd>
              </div>
            </dl>
            <div className="pt-4 border-t border-[#E2E5E9] dark:border-[#363C44]">
              <label className="block text-xs text-[#4B5563] dark:text-[#A5B4C5] mb-1.5">
                Coach assigné
              </label>
              <select
                value={ent.coachId}
                onChange={(e) => updateEntrepreneur(ent.id, { coachId: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D]"
              >
                {coaches.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* PARCOURS */}
      {tab === 'parcours' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 panel-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold font-display">Étapes du parcours</h2>
                <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                  Avancement global : {related.journeyProgress} %
                </p>
              </div>
              {related.journey && (
                <Link
                  to={`/parcours?id=${related.journey.id}`}
                  className="text-xs font-medium text-[#426B78] dark:text-[#6F929C] hover:underline"
                >
                  Ouvrir le gestionnaire de parcours
                </Link>
              )}
            </div>

            {related.journey ? (
              <ol className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
                {related.journey.stages.map((st) => (
                  <li key={st.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="font-mono text-xs text-[#B78A68] mt-0.5 tabular-nums">
                        0{st.order}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{st.title}</div>
                        <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
                          {st.completedDate
                            ? `Réalisée le ${formatDateFr(st.completedDate)}`
                            : `Prévue le ${formatDateFr(st.plannedDate)}`}
                        </div>
                      </div>
                    </div>
                    <StatusBadge label={st.status} />
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-[#4B5563] dark:text-[#A5B4C5]">
                Aucun parcours associé.
              </p>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <section className="panel-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold font-display">Objectifs & jalons</h2>
                <Link
                  to="/objectifs"
                  className="text-xs text-[#426B78] dark:text-[#6F929C] hover:underline"
                >
                  Gérer
                </Link>
              </div>
              {related.objectives.length === 0 ? (
                <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                  Aucun objectif enregistré pour cet entrepreneur.
                </p>
              ) : (
                <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
                  {related.objectives.map((obj) => {
                    const pct = computeObjectiveProgress(obj);
                    const status = computeObjectiveStatus(obj);
                    return (
                      <li key={obj.id} className="py-3 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium">{obj.title}</span>
                          <StatusBadge label={status} />
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
                          <span>
                            {obj.currentValue} / {obj.targetValue} {obj.unit}
                          </span>
                          <span>{pct} %</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#F0F1F3] dark:bg-[#17191D] rounded-xs overflow-hidden">
                          <div
                            className="h-full bg-[#426B78]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="panel-surface p-5 space-y-3">
              <h2 className="text-base font-semibold font-display">Évaluations réalisées</h2>
              {related.evaluations.length === 0 ? (
                <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                  Aucune évaluation enregistrée.
                </p>
              ) : (
                <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
                  {related.evaluations.map((ev) => (
                    <li key={ev.id} className="py-2.5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{ev.moment}</span>
                        <span className="font-mono text-xs tabular-nums">
                          {computeEvaluationAverage(ev)} / 5
                        </span>
                      </div>
                      <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                        {formatDateFr(ev.date)} · {ev.comments}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}

      {/* COACHING */}
      {tab === 'coaching' && (
        <div className="space-y-4">
          <div className="panel-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Prochain rendez-vous planifié
              </div>
              <div className="text-sm font-semibold mt-0.5">
                {related.nextSession
                  ? `${formatDateFr(related.nextSession.date)} à ${related.nextSession.time} — ${related.nextSession.subject}`
                  : 'Aucun rendez-vous à venir planifié'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSessionModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Nouvelle séance</span>
            </button>
          </div>

          <div className="panel-surface divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
            {related.sessions.length === 0 ? (
              <div className="p-5 text-sm text-[#4B5563] dark:text-[#A5B4C5]">
                Aucune séance de coaching enregistrée.
              </div>
            ) : (
              related.sessions.map((ses) => {
                const coach = data.team.find((m) => m.id === ses.coachId);
                return (
                  <div key={ses.id} className="p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm font-semibold">{ses.subject}</div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
                          {formatDateFr(ses.date)} · {ses.time} ({ses.durationMinutes} min)
                        </span>
                        <StatusBadge label={ses.status} />
                      </div>
                    </div>
                    <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                      {ses.type} · Coach : {coach?.fullName ?? '—'}
                    </div>
                    {ses.report && (
                      <p className="text-xs leading-relaxed bg-[#F7F8FA] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] p-3 rounded-md">
                        {ses.report}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* DOCUMENTS */}
      {tab === 'documents' && (
        <div className="panel-surface overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA]/70 dark:bg-[#22252A]/60 flex items-center justify-between">
            <h2 className="text-base font-semibold font-display">
              Documents & livrables associés
            </h2>
            <button
              type="button"
              onClick={() => setDocModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter un document</span>
            </button>
          </div>
          {related.documents.length === 0 ? (
            <div className="p-5 text-sm text-[#4B5563] dark:text-[#A5B4C5]">
              Aucun document rattaché à cet entrepreneur.
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
              {related.documents.map((d) => (
                <li key={d.id} className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-[#F0F1F3]/40 dark:hover:bg-[#17191D]/30 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-[#426B78] dark:text-[#6F929C] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{d.name}</div>
                      <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                        {d.category} · Ajouté par {d.authorName} le {formatDateFr(d.addedAt)}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-[#4B5563] dark:text-[#A5B4C5] shrink-0">
                    {d.fileType} · {d.sizeLabel}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* RÉSULTATS */}
      {tab === 'resultats' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 panel-surface p-5 space-y-4">
            <h2 className="text-base font-semibold font-display">
              Indicateurs d&apos;impact & activité
            </h2>
            <dl className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] text-sm">
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Chiffre d&apos;affaires déclaré</dt>
                <dd className="font-semibold tabular-nums">{formatMGA(ent.annualRevenueMGA)}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Emplois générés</dt>
                <dd className="font-semibold tabular-nums">{ent.jobsCreated}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Entreprise formalisée</dt>
                <dd className="font-medium">{ent.companyCreated ? 'Oui' : 'Non'}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Financement obtenu</dt>
                <dd className="font-semibold tabular-nums">
                  {ent.fundingObtained ? formatMGA(ent.fundingAmountMGA) : 'Aucun à ce jour'}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Objectifs atteints</dt>
                <dd className="font-semibold tabular-nums">
                  {related.objectives.filter((o) => computeObjectiveStatus(o) === 'Atteint').length} /{' '}
                  {related.objectives.length}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#4B5563] dark:text-[#A5B4C5]">Actif post-incubation</dt>
                <dd className="font-medium">
                  {ent.activePostIncubation ? 'Oui' : 'En cours d’accompagnement'}
                </dd>
              </div>
            </dl>
          </div>

          <form
            onSubmit={handleSaveResults}
            className="lg:col-span-7 panel-surface p-5 space-y-4"
          >
            <h2 className="text-base font-semibold font-display">
              Mettre à jour les résultats déclarés
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
              Ces données alimentent directement les synthèses de programme et les rapports.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Chiffre d&apos;affaires annuel déclaré (MGA)
                </label>
                <input
                  type="number"
                  min={0}
                  step={100000}
                  value={annualRevenueMGA}
                  onChange={(e) => setAnnualRevenueMGA(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Emplois générés</label>
                <input
                  type="number"
                  min={0}
                  value={jobsCreated}
                  onChange={(e) => setJobsCreated(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D] tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={companyCreated}
                  onChange={(e) => setCompanyCreated(e.target.checked)}
                  className="accent-[#426B78]"
                />
                <span>Entreprise créée / formalisée</span>
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={activePostIncubation}
                  onChange={(e) => setActivePostIncubation(e.target.checked)}
                  className="accent-[#426B78]"
                />
                <span>Activité vérifiée post-incubation</span>
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={fundingObtained}
                  onChange={(e) => setFundingObtained(e.target.checked)}
                  className="accent-[#426B78]"
                />
                <span>Financement obtenu</span>
              </label>
              {fundingObtained && (
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Montant du financement (MGA)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500000}
                    value={fundingAmountMGA}
                    onChange={(e) => setFundingAmountMGA(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D] tabular-nums"
                  />
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Enregistrer les résultats</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* HISTORIQUE */}
      {tab === 'historique' && (
        <div className="panel-surface p-5">
          <h2 className="text-base font-semibold font-display mb-4">
            Journal des événements du dossier
          </h2>
          {ent.history.length === 0 ? (
            <p className="text-sm text-[#4B5563] dark:text-[#A5B4C5]">
              Admission enregistrée le {formatDateFr(ent.joinedAt)}.
            </p>
          ) : (
            <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
              {ent.history.map((h) => (
                <li key={h.id} className="py-3 flex items-start justify-between gap-4 text-sm">
                  <div>
                    <div className="font-medium">{h.title}</div>
                    <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                      {h.actor} — {h.detail}
                    </div>
                  </div>
                  <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5] tabular-nums shrink-0">
                    {formatDateFr(h.date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Modale Modification Fiche */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Modifier la fiche entrepreneur"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-md border border-[#E2E5E9] dark:border-[#363C44] text-[#4B5563] dark:text-[#A5B4C5]"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="edit-ent-form"
              className="px-4 py-2 text-sm font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors"
            >
              Enregistrer
            </button>
          </>
        }
      >
        <form id="edit-ent-form" onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Entreprise</label>
              <input
                required
                value={editCompany}
                onChange={(e) => setEditCompany(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Statut juridique</label>
              <select
                value={editLegal}
                onChange={(e) => setEditLegal(e.target.value as typeof editLegal)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="Informel">Informel</option>
                <option value="EI">EI</option>
                <option value="SARLU">SARLU</option>
                <option value="SARL">SARL</option>
                <option value="SA">SA</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Téléphone</label>
              <input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Ville</label>
              <input
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Coach assigné</label>
              <select
                value={editCoachId}
                onChange={(e) => setEditCoachId(e.target.value)}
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
              <label className="block text-xs font-medium mb-1">Stade</label>
              <select
                value={editStage}
                onChange={(e) => setEditStage(e.target.value as DevelopmentStage)}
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
              <label className="block text-xs font-medium mb-1">Statut</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as EntrepreneurStatus)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="Actif">Actif</option>
                <option value="En pause">En pause</option>
                <option value="Diplômé">Diplômé</option>
                <option value="Abandon">Abandon</option>
                <option value="Archivé">Archivé</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Présentation du projet</label>
            <textarea
              rows={3}
              value={editSummary}
              onChange={(e) => setEditSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>
        </form>
      </Modal>

      {/* Modale Planification rapide RDV */}
      <Modal
        open={sessionModalOpen}
        onClose={() => setSessionModalOpen(false)}
        title={`Planifier une séance — ${ent.fullName}`}
        maxWidthClass="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setSessionModalOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded border border-[#E2E5E9] dark:border-[#363C44]"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="quick-ses-form"
              className="px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white"
            >
              Planifier
            </button>
          </>
        }
      >
        <form id="quick-ses-form" onSubmit={handlePlanSession} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Date</label>
              <input
                type="date"
                value={sesDate}
                onChange={(e) => setSesDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Heure</label>
              <input
                type="time"
                value={sesTime}
                onChange={(e) => setSesTime(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Type de séance</label>
            <select
              value={sesType}
              onChange={(e) => setSesType(e.target.value as CoachingType)}
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            >
              {[
                'Stratégie',
                'Marketing',
                'Gestion financière',
                'Commercial',
                'Juridique',
                'Organisation',
                'Technique',
                'Financement',
              ].map((t) => (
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
              value={sesSubject}
              onChange={(e) => setSesSubject(e.target.value)}
              placeholder="Ex. : Revue du plan de trésorerie"
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Objectifs</label>
            <textarea
              rows={2}
              value={sesObjectives}
              onChange={(e) => setSesObjectives(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>
        </form>
      </Modal>

      {/* Modale Ajout document rapide */}
      <Modal
        open={docModalOpen}
        onClose={() => setDocModalOpen(false)}
        title={`Ajouter un document — ${ent.companyName}`}
        subtitle="Métadonnée de démonstration enregistrée dans le stockage local."
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDocModalOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded border border-[#E2E5E9] dark:border-[#363C44]"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="quick-doc-form"
              className="px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white"
            >
              Enregistrer
            </button>
          </>
        }
      >
        <form id="quick-doc-form" onSubmit={handleAddDoc} className="space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1">Nom du fichier *</label>
            <input
              required
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              placeholder="Ex. : Plan_Action_Commerciale.pdf"
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Catégorie</label>
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {[
                  'Business plans',
                  'Documents administratifs',
                  'Présentations',
                  'Livrables',
                  'Évaluations',
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Format</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as typeof docType)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
                <option value="XLSX">XLSX</option>
                <option value="PPTX">PPTX</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
