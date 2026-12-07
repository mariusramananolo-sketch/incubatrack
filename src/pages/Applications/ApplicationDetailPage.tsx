import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  UserPlus,
} from 'lucide-react';
import { APPLICATION_CRITERIA_LABELS } from '../../data/mock';
import { useAppStore } from '../../hooks/useAppStore';
import { ApplicationStatus } from '../../types';
import {
  computeApplicationScore,
  formatDateFr,
  REFERENCE_TODAY,
} from '../../utils/formatters';
import { EmptyState } from '../../components/feedback/EmptyState';
import { StatusBadge } from '../../components/feedback/StatusBadge';

export const ApplicationDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    data,
    updateApplication,
    addApplicationEvaluation,
    decideApplication,
    convertApplicationToEntrepreneur,
  } = useAppStore();

  const app = data.applications.find((a) => a.id === id);

  // Formulaire d'évaluation
  const [evaluatorId, setEvaluatorId] = useState('member-5');
  const [scores, setScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(APPLICATION_CRITERIA_LABELS.map((c) => [c.id, 14]))
  );
  const [evalComment, setEvalComment] = useState('');
  const [recommendation, setRecommendation] = useState<
    'Favorable' | 'Réservée' | 'Défavorable'
  >('Favorable');

  // Formulaire de décision d'admission
  const [decisionStatus, setDecisionStatus] = useState<
    'Acceptée' | 'Refusée' | "Liste d'attente"
  >('Acceptée');
  const [decisionProgramId, setDecisionProgramId] = useState(
    app?.programId ?? data.programs[0]?.id ?? 'prog-1'
  );
  const [justification, setJustification] = useState(
    app?.decisionJustification ?? ''
  );

  // Conversion entrepreneur
  const [selectedCoachId, setSelectedCoachId] = useState('member-2');

  if (!app) {
    return (
      <EmptyState
        title="Candidature introuvable"
        description="Ce dossier de candidature n'existe pas ou a été retiré."
        actionLabel="Retour aux candidatures"
        onAction={() => navigate('/candidatures')}
      />
    );
  }

  const program = data.programs.find((p) => p.id === app.programId);
  const globalScore = computeApplicationScore(app);
  const coaches = data.team.filter((m) => m.role === 'Coach');
  const linkedEntrepreneur = app.linkedEntrepreneurId
    ? data.entrepreneurs.find((e) => e.id === app.linkedEntrepreneurId)
    : undefined;

  const previewScore = Math.round(
    (Object.values(scores).reduce((a, b) => a + b, 0) /
      (APPLICATION_CRITERIA_LABELS.length * 20)) *
      100
  );

  const handleSubmitEval = (e: React.FormEvent) => {
    e.preventDefault();
    addApplicationEvaluation(app.id, {
      evaluatorId,
      date: REFERENCE_TODAY,
      scores: APPLICATION_CRITERIA_LABELS.map((c) => ({
        criterionId: c.id,
        label: c.label,
        score: scores[c.id] ?? 12,
      })),
      comment: evalComment.trim() || 'Analyse enregistrée sans observation complémentaire.',
      recommendation,
    });
    setEvalComment('');
  };

  const handleDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!justification.trim()) return;
    decideApplication(app.id, decisionStatus, justification.trim(), decisionProgramId);
  };

  const handleConvert = () => {
    const ent = convertApplicationToEntrepreneur(app.id, selectedCoachId);
    if (ent) {
      navigate(`/entrepreneurs/${ent.id}`);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Link
          to="/candidatures"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#426B78] mb-2.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour aux candidatures</span>
        </Link>

        <div className="panel-surface p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
              <span className="font-mono font-medium">{app.reference}</span>
              <span aria-hidden="true">·</span>
              <span>{app.sector}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Déposée le {formatDateFr(app.submittedAt)}</span>
              <span aria-hidden="true">·</span>
              <StatusBadge label={app.status} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-display mt-1.5 tracking-tight">
              {app.projectName}
            </h1>
            <p className="text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
              Porté par <span className="font-medium text-[#181C22] dark:text-[#F1F4F8]">{app.candidateName}</span> · {app.city} · Programme : {program?.name ?? '—'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <select
              aria-label="Changer le statut du dossier"
              value={app.status}
              onChange={(e) =>
                updateApplication(app.id, {
                  status: e.target.value as ApplicationStatus,
                })
              }
              className="text-xs font-medium bg-[#F7F8FA] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-2"
            >
              {[
                'Brouillon',
                'Soumise',
                'À examiner',
                'En évaluation',
                'Entretien programmé',
                'Acceptée',
                'Refusée',
                "Liste d'attente",
              ].map((s) => (
                <option key={s} value={s}>
                  Statut : {s}
                </option>
              ))}
            </select>

            {globalScore !== null && (
              <div className="px-3.5 py-1.5 rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D] text-right">
                <div className="text-[10.5px] text-[#4B5563] dark:text-[#A5B4C5]">
                  Score indicatif
                </div>
                <div className="text-sm font-bold font-display tabular-nums text-[#426B78] dark:text-[#6F929C]">
                  {globalScore} / 100
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bannière de conversion lorsque acceptée */}
      {app.status === 'Acceptée' && (
        <div className="panel-surface border-[#56866F]/40 dark:border-[#56866F]/40 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {linkedEntrepreneur ? (
            <>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#56866F] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold">
                    Dossier entrepreneur créé et actif
                  </div>
                  <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                    Les informations de cette candidature ont été transférées sans duplication vers la fiche de {linkedEntrepreneur.fullName}.
                  </p>
                </div>
              </div>
              <Link
                to={`/entrepreneurs/${linkedEntrepreneur.id}`}
                className="px-4 py-2 text-xs font-medium rounded-md bg-[#56866F] text-white hover:bg-[#47735E] transition-colors whitespace-nowrap shrink-0"
              >
                Ouvrir la fiche entrepreneur
              </Link>
            </>
          ) : (
            <>
              <div>
                <div className="text-sm font-semibold">
                  Candidature acceptée — Créer le dossier entrepreneur
                </div>
                <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                  Transférez automatiquement ce projet vers le module Accompagnement et initialisez son parcours.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <select
                  aria-label="Coach assigné"
                  value={selectedCoachId}
                  onChange={(e) => setSelectedCoachId(e.target.value)}
                  className="text-xs bg-[#F7F8FA] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-2"
                >
                  {coaches.map((c) => (
                    <option key={c.id} value={c.id}>
                      Coach : {c.fullName}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleConvert}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Créer le dossier entrepreneur</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Colonne gauche : Dossier projet complet (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <section className="panel-surface p-5 space-y-5">
            <h2 className="text-base font-semibold font-display">
              Présentation du projet et du porteur
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-[#E2E5E9] dark:border-[#363C44] text-sm">
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Email</div>
                <div className="font-medium truncate">{app.email}</div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Téléphone</div>
                <div className="font-medium tabular-nums">{app.phone}</div>
              </div>
              <div>
                <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Maturité</div>
                <div className="font-medium">{app.maturityLevel}</div>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <h3 className="text-xs font-semibold text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                  Problème identifié
                </h3>
                <p className="leading-relaxed">{app.problem}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                  Solution proposée
                </h3>
                <p className="leading-relaxed">{app.solution}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-semibold text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                    Marché ciblé
                  </h3>
                  <p className="leading-relaxed">{app.targetMarket}</p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                    Modèle économique
                  </h3>
                  <p className="leading-relaxed">{app.businessModel}</p>
                </div>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#4B5563] dark:text-[#A5B4C5] mb-1">
                  Besoins d&apos;accompagnement identifiés
                </h3>
                <p className="text-sm">
                  {app.supportNeeds.length > 0
                    ? app.supportNeeds.join(' · ')
                    : 'Aucun besoin spécifique renseigné'}
                </p>
              </div>
            </div>
          </section>

          {/* Pièces justificatives */}
          <section className="panel-surface p-5 space-y-3">
            <h2 className="text-base font-semibold font-display">Pièces justificatives</h2>
            {app.attachments.length === 0 ? (
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Aucune pièce jointe associée à ce dossier.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
                {app.attachments.map((att) => (
                  <li key={att.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-[#426B78] dark:text-[#6F929C]" />
                      <span className="font-medium">{att.name}</span>
                    </div>
                    <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
                      {att.type} · {att.size}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Historique du dossier */}
          <section className="panel-surface p-5 space-y-3">
            <h2 className="text-base font-semibold font-display">Historique du dossier</h2>
            {app.history.length === 0 ? (
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                Dossier déposé le {formatDateFr(app.submittedAt)}.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
                {app.history.map((h) => (
                  <li key={h.id} className="py-2.5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{h.title}</span>
                      <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
                        {formatDateFr(h.date)}
                      </span>
                    </div>
                    <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                      {h.actor} — {h.detail}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Colonne droite : Évaluation & Décision d'admission (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Grille d'évaluation */}
          <section className="panel-surface p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold font-display">
                  Évaluations des jurys
                </h2>
                <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                  Aide à l&apos;analyse — la décision finale reste humaine et motivée.
                </p>
              </div>
              {globalScore !== null && (
                <span className="text-sm font-bold font-display tabular-nums text-[#426B78] dark:text-[#6F929C]">
                  {globalScore}/100
                </span>
              )}
            </div>

            {app.evaluations.length > 0 && (
              <div className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] border-y border-[#E2E5E9] dark:border-[#363C44]">
                {app.evaluations.map((ev) => {
                  const evaluator = data.team.find((m) => m.id === ev.evaluatorId);
                  const evScore = Math.round(
                    (ev.scores.reduce((a, s) => a + s.score, 0) /
                      (ev.scores.length * 20)) *
                      100
                  );
                  return (
                    <div key={ev.id} className="py-3 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">
                          {evaluator?.fullName ?? 'Évaluateur'}
                        </span>
                        <div className="flex items-center gap-2">
                          <StatusBadge label={ev.recommendation} />
                          <span className="font-mono tabular-nums">{evScore}/100</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-[#4B5563] dark:text-[#A5B4C5]">
                        {ev.scores.map((s) => (
                          <div key={s.criterionId} className="flex justify-between">
                            <span className="truncate pr-2">{s.label}</span>
                            <span className="font-mono tabular-nums text-[#181C22] dark:text-[#F1F4F8]">
                              {s.score}/20
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs italic text-[#4B5563] dark:text-[#A5B4C5]">
                        « {ev.comment} »
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <form onSubmit={handleSubmitEval} className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Nouvelle évaluation</span>
                <span className="text-xs font-mono tabular-nums text-[#B78A68]">
                  Score calculé : {previewScore}/100
                </span>
              </div>

              <div>
                <label className="block text-xs mb-1">Évaluateur</label>
                <select
                  value={evaluatorId}
                  onChange={(e) => setEvaluatorId(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D]"
                >
                  {data.team.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                {APPLICATION_CRITERIA_LABELS.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-3">
                    <label className="text-xs text-[#4B5563] dark:text-[#A5B4C5] flex-1">
                      {c.label}
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      value={scores[c.id] ?? 12}
                      onChange={(e) =>
                        setScores((prev) => ({
                          ...prev,
                          [c.id]: Number(e.target.value),
                        }))
                      }
                      className="w-24 accent-[#426B78]"
                    />
                    <span className="w-10 text-right font-mono text-xs tabular-nums">
                      {scores[c.id] ?? 12}/20
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs mb-1">Recommandation</label>
                <select
                  value={recommendation}
                  onChange={(e) =>
                    setRecommendation(
                      e.target.value as 'Favorable' | 'Réservée' | 'Défavorable'
                    )
                  }
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D]"
                >
                  <option value="Favorable">Favorable</option>
                  <option value="Réservée">Réservée</option>
                  <option value="Défavorable">Défavorable</option>
                </select>
              </div>

              <div>
                <label className="block text-xs mb-1">Commentaire de l&apos;évaluateur</label>
                <textarea
                  rows={2}
                  value={evalComment}
                  onChange={(e) => setEvalComment(e.target.value)}
                  placeholder="Points forts, risques identifiés..."
                  className="w-full px-3 py-2 text-xs rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 text-xs font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors"
              >
                Enregistrer l&apos;évaluation
              </button>
            </form>
          </section>

          {/* Décision d'admission */}
          <section className="panel-surface p-5 space-y-4">
            <h2 className="text-base font-semibold font-display">
              Décision d&apos;admission
            </h2>
            {app.decisionJustification && (
              <div className="p-3 rounded-md bg-[#F7F8FA] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] text-xs space-y-1">
                <div className="font-semibold">
                  Décision actuelle : {app.status} ({formatDateFr(app.decisionDate)})
                </div>
                <p className="text-[#4B5563] dark:text-[#A5B4C5]">
                  {app.decisionJustification}
                </p>
              </div>
            )}

            <form onSubmit={handleDecision} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Décision du comité</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Acceptée', "Liste d'attente", 'Refusée'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setDecisionStatus(st)}
                      className={`py-1.5 px-2 text-xs font-medium rounded-md border transition-colors ${
                        decisionStatus === st
                          ? 'bg-[#426B78] text-white border-[#426B78]'
                          : 'border-[#E2E5E9] dark:border-[#363C44] text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F7F8FA] dark:hover:bg-[#17191D]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Programme associé</label>
                <select
                  value={decisionProgramId}
                  onChange={(e) => setDecisionProgramId(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D]"
                >
                  {data.programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Justification *</label>
                <textarea
                  required
                  rows={3}
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                  placeholder="Motif de la décision retenue par la commission..."
                  className="w-full px-3 py-2 text-xs rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#17191D]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 text-xs font-medium rounded-md border border-[#426B78] text-[#426B78] dark:text-[#6F929C] dark:border-[#6F929C] hover:bg-[#426B78] hover:text-white transition-colors"
              >
                Valider la décision d&apos;admission
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};
