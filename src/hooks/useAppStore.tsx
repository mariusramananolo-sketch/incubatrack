import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  loadAppData,
  resetAppData,
  saveAppData,
} from '../services/storageService';
import {
  ActivityLog,
  AppDataState,
  Application,
  ApplicationEvaluation,
  ApplicationStatus,
  CoachingSession,
  DocumentItem,
  Entrepreneur,
  FollowUpAction,
  Journey,
  JourneyStage,
  Objective,
  OrganizationSettings,
  Program,
  ProgramEvaluation,
  StageStatus,
  TeamMember,
} from '../types';
import { REFERENCE_TODAY } from '../utils/formatters';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

interface AppStoreContextValue {
  data: AppDataState;
  toasts: ToastMessage[];
  periodFilter: 'T4 2026' | 'Année 2026' | 'Tous';
  setPeriodFilter: (p: 'T4 2026' | 'Année 2026' | 'Tous') => void;
  notify: (type: ToastMessage['type'], title: string, description?: string) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;

  // Programmes
  addProgram: (program: Omit<Program, 'id'>) => Program;
  updateProgram: (id: string, patch: Partial<Program>) => void;
  archiveProgram: (id: string) => void;

  // Candidatures
  addApplication: (app: Omit<Application, 'id' | 'reference' | 'evaluations' | 'history'>) => Application;
  updateApplication: (id: string, patch: Partial<Application>) => void;
  addApplicationEvaluation: (appId: string, evaluation: Omit<ApplicationEvaluation, 'id'>) => void;
  decideApplication: (
    appId: string,
    status: Extract<ApplicationStatus, 'Acceptée' | 'Refusée' | 'Liste d\'attente'>,
    justification: string,
    programId: string
  ) => void;
  convertApplicationToEntrepreneur: (appId: string, coachId: string) => Entrepreneur | null;

  // Entrepreneurs
  addEntrepreneur: (ent: Omit<Entrepreneur, 'id' | 'history'>) => Entrepreneur;
  updateEntrepreneur: (id: string, patch: Partial<Entrepreneur>) => void;
  archiveEntrepreneur: (id: string) => void;

  // Parcours
  updateJourneyStage: (
    journeyId: string,
    stageId: string,
    patch: Partial<JourneyStage>
  ) => void;
  addStageComment: (journeyId: string, stageId: string, authorName: string, text: string) => void;
  addStageDeliverable: (journeyId: string, stageId: string, deliverable: string) => void;
  updateJourneyMeta: (journeyId: string, patch: Partial<Journey>) => void;

  // Coaching
  addCoachingSession: (session: Omit<CoachingSession, 'id'>) => CoachingSession;
  updateCoachingSession: (id: string, patch: Partial<CoachingSession>) => void;
  addTaskFromSession: (sessionId: string, action: Omit<FollowUpAction, 'id'>, linkedStageId?: string) => void;
  toggleFollowUpAction: (sessionId: string, actionId: string) => void;

  // Objectifs
  addObjective: (obj: Omit<Objective, 'id'>) => Objective;
  recordObjectiveMeasurement: (objId: string, value: number, note: string) => void;
  deleteObjective: (objId: string) => void;

  // Évaluations de parcours
  addProgramEvaluation: (ev: Omit<ProgramEvaluation, 'id'>) => ProgramEvaluation;

  // Documents
  addDocument: (doc: Omit<DocumentItem, 'id'>) => DocumentItem;
  deleteDocument: (id: string) => void;

  // Équipe & Paramètres
  assignCoachToEntrepreneur: (entrepreneurId: string, coachId: string) => void;
  addTeamMember: (member: Omit<TeamMember, 'id'>) => TeamMember;
  updateSettings: (patch: Partial<OrganizationSettings>) => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppDataState>(() => loadAppData());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [periodFilter, setPeriodFilter] = useState<'T4 2026' | 'Année 2026' | 'Tous'>(
    () => loadAppData().settings.defaultPeriod
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = uid('toast');
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  useEffect(() => {
    const res = saveAppData(data);
    if (!res.ok) {
      notify('error', 'Erreur de sauvegarde locale', res.error);
    }
  }, [data, notify]);

  const appendActivity = (
    prev: AppDataState,
    entry: Omit<ActivityLog, 'id' | 'timestamp'>
  ): ActivityLog[] => {
    const item: ActivityLog = {
      id: uid('log'),
      timestamp: new Date().toISOString(),
      ...entry,
    };
    return [item, ...prev.activities].slice(0, 30);
  };

  const resetDemoData = () => {
    const fresh = resetAppData();
    setData(fresh);
    notify('info', 'Données de démonstration réinitialisées', 'L’environnement initial a été restauré.');
  };

  // Programmes
  const addProgram = (program: Omit<Program, 'id'>): Program => {
    const created: Program = { ...program, id: uid('prog') };
    setData((prev) => ({
      ...prev,
      programs: [created, ...prev.programs],
      activities: appendActivity(prev, {
        actorName: 'Claire Razafindrakoto',
        action: 'a créé le programme',
        targetLabel: created.name,
        targetPath: `/programmes/${created.id}`,
        category: 'programme',
      }),
    }));
    notify('success', 'Programme créé', `« ${created.name} » a été ajouté.`);
    return created;
  };

  const updateProgram = (id: string, patch: Partial<Program>) => {
    setData((prev) => ({
      ...prev,
      programs: prev.programs.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    notify('success', 'Programme mis à jour');
  };

  const archiveProgram = (id: string) => {
    setData((prev) => ({
      ...prev,
      programs: prev.programs.map((p) => (p.id === id ? { ...p, status: 'Archivé' } : p)),
    }));
    notify('info', 'Programme archivé');
  };

  // Candidatures
  const addApplication = (
    app: Omit<Application, 'id' | 'reference' | 'evaluations' | 'history'>
  ): Application => {
    const nextNum = data.applications.length + 1;
    const reference = `CAND-2026-${String(nextNum).padStart(3, '0')}`;
    const created: Application = {
      ...app,
      id: uid('app'),
      reference,
      evaluations: [],
      history: [
        {
          id: uid('h'),
          date: app.submittedAt || REFERENCE_TODAY,
          actor: 'Claire Razafindrakoto',
          title: 'Dossier enregistré',
          detail: `Création de la candidature ${reference} pour ${app.projectName}.`,
        },
      ],
    };
    setData((prev) => ({
      ...prev,
      applications: [created, ...prev.applications],
      activities: appendActivity(prev, {
        actorName: 'Claire Razafindrakoto',
        action: 'a enregistré la candidature',
        targetLabel: `${created.reference} · ${created.projectName}`,
        targetPath: `/candidatures/${created.id}`,
        category: 'candidature',
      }),
    }));
    notify('success', 'Candidature enregistrée', `Référence ${reference}`);
    return created;
  };

  const updateApplication = (id: string, patch: Partial<Application>) => {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const addApplicationEvaluation = (
    appId: string,
    evaluation: Omit<ApplicationEvaluation, 'id'>
  ) => {
    const ev: ApplicationEvaluation = { ...evaluation, id: uid('ev-app') };
    setData((prev) => {
      const target = prev.applications.find((a) => a.id === appId);
      const evaluator = prev.team.find((m) => m.id === ev.evaluatorId);
      return {
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === appId
            ? {
                ...a,
                status: a.status === 'À examiner' || a.status === 'Soumise' ? 'En évaluation' : a.status,
                evaluations: [...a.evaluations, ev],
                history: [
                  ...a.history,
                  {
                    id: uid('h'),
                    date: ev.date,
                    actor: evaluator?.fullName ?? 'Évaluateur',
                    title: 'Évaluation ajoutée',
                    detail: `Recommandation : ${ev.recommendation}`,
                  },
                ],
              }
            : a
        ),
        activities: target
          ? appendActivity(prev, {
              actorName: evaluator?.fullName ?? 'Évaluateur',
              action: 'a évalué la candidature',
              targetLabel: `${target.reference} · ${target.projectName}`,
              targetPath: `/candidatures/${target.id}`,
              category: 'candidature',
            })
          : prev.activities,
      };
    });
    notify('success', 'Évaluation enregistrée', 'La grille d’analyse a été ajoutée au dossier.');
  };

  const decideApplication = (
    appId: string,
    status: Extract<ApplicationStatus, 'Acceptée' | 'Refusée' | 'Liste d\'attente'>,
    justification: string,
    programId: string
  ) => {
    setData((prev) => {
      const target = prev.applications.find((a) => a.id === appId);
      return {
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === appId
            ? {
                ...a,
                status,
                programId,
                decisionJustification: justification,
                decisionDate: REFERENCE_TODAY,
                decidedBy: 'Claire Razafindrakoto',
                history: [
                  ...a.history,
                  {
                    id: uid('h'),
                    date: REFERENCE_TODAY,
                    actor: 'Claire Razafindrakoto',
                    title: `Décision d’admission : ${status}`,
                    detail: justification,
                  },
                ],
              }
            : a
        ),
        activities: target
          ? appendActivity(prev, {
              actorName: 'Claire Razafindrakoto',
              action: `a statué (${status}) sur`,
              targetLabel: `${target.reference} · ${target.projectName}`,
              targetPath: `/candidatures/${target.id}`,
              category: 'candidature',
            })
          : prev.activities,
      };
    });
    notify('success', `Décision enregistrée : ${status}`);
  };

  const buildJourneyForEntrepreneur = (
    ent: Entrepreneur,
    program: Program | undefined,
    templates: Program['stageTemplates']
  ): Journey => {
    const start = new Date(`${ent.joinedAt}T00:00:00`);
    const stages: JourneyStage[] = templates.map((tpl, idx) => {
      const planned = new Date(start);
      planned.setDate(planned.getDate() + (idx + 1) * 30);
      return {
        id: `${ent.id}-st-${idx + 1}`,
        order: tpl.order,
        title: tpl.title,
        description: tpl.description,
        objectives: tpl.defaultObjectives,
        ownerId: ent.coachId,
        plannedDate: planned.toISOString().slice(0, 10),
        status: idx === 0 ? 'En cours' : 'À venir',
        deliverables: tpl.defaultDeliverables,
        comments: [],
      };
    });
    return {
      id: `jrn-${ent.id}`,
      entrepreneurId: ent.id,
      programId: ent.programId,
      coachId: ent.coachId,
      startDate: ent.joinedAt,
      expectedEndDate: program?.endDate ?? '2027-06-30',
      status: 'En cours',
      stages,
    };
  };

  const convertApplicationToEntrepreneur = (
    appId: string,
    coachId: string
  ): Entrepreneur | null => {
    const app = data.applications.find((a) => a.id === appId);
    if (!app) return null;
    if (app.linkedEntrepreneurId) {
      const existing = data.entrepreneurs.find((e) => e.id === app.linkedEntrepreneurId);
      if (existing) {
        notify('info', 'Dossier déjà existant', `${existing.fullName} est déjà suivi(e).`);
        return existing;
      }
    }

    const program = data.programs.find((p) => p.id === app.programId);
    const newEnt: Entrepreneur = {
      id: uid('ent'),
      applicationId: app.id,
      fullName: app.candidateName,
      email: app.email,
      phone: app.phone,
      city: app.city,
      region: app.city === 'Antananarivo' ? 'Analamanga' : 'Madagascar',
      companyName: app.projectName,
      sector: app.sector,
      programId: app.programId,
      coachId,
      developmentStage: 'Diagnostic',
      status: 'Actif',
      maturityLevel: app.maturityLevel,
      projectSummary: `${app.problem} — Solution : ${app.solution}`,
      legalStatus: 'Informel',
      companyCreated: false,
      fundingObtained: false,
      fundingAmountMGA: 0,
      activePostIncubation: false,
      jobsCreated: 1,
      annualRevenueMGA: 0,
      joinedAt: REFERENCE_TODAY,
      history: [
        {
          id: uid('eh'),
          date: REFERENCE_TODAY,
          actor: 'Claire Razafindrakoto',
          title: 'Dossier créé depuis candidature acceptée',
          detail: `Issu du dossier ${app.reference} (${app.projectName}).`,
        },
      ],
    };

    const newJourney = buildJourneyForEntrepreneur(
      newEnt,
      program,
      program?.stageTemplates ?? data.settings.defaultStageTemplates
    );

    setData((prev) => ({
      ...prev,
      entrepreneurs: [newEnt, ...prev.entrepreneurs],
      journeys: [newJourney, ...prev.journeys],
      applications: prev.applications.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'Acceptée',
              linkedEntrepreneurId: newEnt.id,
              history: [
                ...a.history,
                {
                  id: uid('h'),
                  date: REFERENCE_TODAY,
                  actor: 'Claire Razafindrakoto',
                  title: 'Transfert en dossier entrepreneur',
                  detail: `Dossier ${newEnt.companyName} créé sans ressaisie.`,
                },
              ],
            }
          : a
      ),
      activities: appendActivity(prev, {
        actorName: 'Claire Razafindrakoto',
        action: 'a créé le dossier entrepreneur de',
        targetLabel: `${newEnt.fullName} · ${newEnt.companyName}`,
        targetPath: `/entrepreneurs/${newEnt.id}`,
        category: 'entrepreneur',
      }),
    }));

    notify(
      'success',
      'Dossier entrepreneur créé',
      `${newEnt.fullName} et son parcours initial ont été créés.`
    );
    return newEnt;
  };

  // Entrepreneurs
  const addEntrepreneur = (ent: Omit<Entrepreneur, 'id' | 'history'>): Entrepreneur => {
    const created: Entrepreneur = {
      ...ent,
      id: uid('ent'),
      history: [
        {
          id: uid('eh'),
          date: ent.joinedAt || REFERENCE_TODAY,
          actor: 'Claire Razafindrakoto',
          title: 'Création manuelle du dossier',
          detail: `Intégré dans le programme sélectionné.`,
        },
      ],
    };
    const program = data.programs.find((p) => p.id === created.programId);
    const newJourney = buildJourneyForEntrepreneur(
      created,
      program,
      program?.stageTemplates ?? data.settings.defaultStageTemplates
    );

    setData((prev) => ({
      ...prev,
      entrepreneurs: [created, ...prev.entrepreneurs],
      journeys: [newJourney, ...prev.journeys],
      activities: appendActivity(prev, {
        actorName: 'Claire Razafindrakoto',
        action: 'a ajouté l’entrepreneur',
        targetLabel: `${created.fullName} · ${created.companyName}`,
        targetPath: `/entrepreneurs/${created.id}`,
        category: 'entrepreneur',
      }),
    }));
    notify('success', 'Entrepreneur ajouté', `Le parcours de ${created.fullName} a été initialisé.`);
    return created;
  };

  const updateEntrepreneur = (id: string, patch: Partial<Entrepreneur>) => {
    setData((prev) => ({
      ...prev,
      entrepreneurs: prev.entrepreneurs.map((e) => {
        if (e.id !== id) return e;
        const statusChanged = patch.status && patch.status !== e.status;
        const nextHistory = statusChanged
          ? [
              ...e.history,
              {
                id: uid('eh'),
                date: REFERENCE_TODAY,
                actor: 'Claire Razafindrakoto',
                title: `Changement de statut : ${patch.status}`,
                detail: `Statut précédent : ${e.status}.`,
              },
            ]
          : e.history;
        return { ...e, ...patch, history: nextHistory };
      }),
      journeys: patch.coachId || patch.programId
        ? prev.journeys.map((j) =>
            j.entrepreneurId === id
              ? {
                  ...j,
                  coachId: patch.coachId ?? j.coachId,
                  programId: patch.programId ?? j.programId,
                }
              : j
          )
        : prev.journeys,
    }));
    notify('success', 'Fiche entrepreneur mise à jour');
  };

  const archiveEntrepreneur = (id: string) => {
    updateEntrepreneur(id, { status: 'Archivé' });
  };

  // Parcours
  const recomputeJourneyStatus = (stages: JourneyStage[], current: Journey['status']): Journey['status'] => {
    if (current === 'Suspendu') return 'Suspendu';
    if (stages.every((s) => s.status === 'Terminée')) return 'Terminé';
    if (stages.some((s) => s.status === 'En retard')) return 'En retard';
    return 'En cours';
  };

  const updateJourneyStage = (
    journeyId: string,
    stageId: string,
    patch: Partial<JourneyStage>
  ) => {
    setData((prev) => ({
      ...prev,
      journeys: prev.journeys.map((j) => {
        if (j.id !== journeyId) return j;
        const nextStages = j.stages.map((s) => {
          if (s.id !== stageId) return s;
          const nextStatus: StageStatus = patch.status ?? s.status;
          const completedDate =
            nextStatus === 'Terminée'
              ? patch.completedDate ?? s.completedDate ?? REFERENCE_TODAY
              : undefined;
          return { ...s, ...patch, status: nextStatus, completedDate };
        });
        return {
          ...j,
          stages: nextStages,
          status: recomputeJourneyStatus(nextStages, j.status),
        };
      }),
    }));
    notify('success', 'Étape de parcours mise à jour');
  };

  const addStageComment = (
    journeyId: string,
    stageId: string,
    authorName: string,
    text: string
  ) => {
    setData((prev) => ({
      ...prev,
      journeys: prev.journeys.map((j) =>
        j.id === journeyId
          ? {
              ...j,
              stages: j.stages.map((s) =>
                s.id === stageId
                  ? {
                      ...s,
                      comments: [
                        ...s.comments,
                        { id: uid('cmt'), authorName, date: REFERENCE_TODAY, text },
                      ],
                    }
                  : s
              ),
            }
          : j
      ),
    }));
    notify('success', 'Commentaire ajouté à l’étape');
  };

  const addStageDeliverable = (journeyId: string, stageId: string, deliverable: string) => {
    setData((prev) => ({
      ...prev,
      journeys: prev.journeys.map((j) =>
        j.id === journeyId
          ? {
              ...j,
              stages: j.stages.map((s) =>
                s.id === stageId
                  ? {
                      ...s,
                      deliverables: [...s.deliverables, deliverable],
                    }
                  : s
              ),
            }
          : j
      ),
    }));
    notify('success', 'Tâche / livrable associé au parcours');
  };

  const updateJourneyMeta = (journeyId: string, patch: Partial<Journey>) => {
    setData((prev) => ({
      ...prev,
      journeys: prev.journeys.map((j) => (j.id === journeyId ? { ...j, ...patch } : j)),
    }));
    notify('success', 'Parcours mis à jour');
  };

  // Coaching
  const addCoachingSession = (session: Omit<CoachingSession, 'id'>): CoachingSession => {
    const created: CoachingSession = { ...session, id: uid('ses') };
    setData((prev) => {
      const ent = prev.entrepreneurs.find((e) => e.id === created.entrepreneurId);
      const coach = prev.team.find((m) => m.id === created.coachId);
      return {
        ...prev,
        sessions: [created, ...prev.sessions],
        activities: appendActivity(prev, {
          actorName: coach?.fullName ?? 'Coach',
          action: 'a planifié une séance de coaching avec',
          targetLabel: ent ? `${ent.fullName} (${ent.companyName})` : 'Entrepreneur',
          targetPath: `/coaching`,
          category: 'coaching',
        }),
      };
    });
    notify('success', 'Séance de coaching planifiée');
    return created;
  };

  const updateCoachingSession = (id: string, patch: Partial<CoachingSession>) => {
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    notify('success', 'Séance mise à jour');
  };

  const addTaskFromSession = (
    sessionId: string,
    action: Omit<FollowUpAction, 'id'>,
    linkedStageId?: string
  ) => {
    const newAction: FollowUpAction = {
      ...action,
      id: uid('act'),
      linkedStageId,
    };
    setData((prev) => {
      const session = prev.sessions.find((s) => s.id === sessionId);
      const nextSessions = prev.sessions.map((s) =>
        s.id === sessionId
          ? { ...s, followUpActions: [...s.followUpActions, newAction] }
          : s
      );
      const nextJourneys =
        session && linkedStageId
          ? prev.journeys.map((j) =>
              j.id === session.journeyId
                ? {
                    ...j,
                    stages: j.stages.map((st) =>
                      st.id === linkedStageId
                        ? {
                            ...st,
                            deliverables: [...st.deliverables, `[Action coaching] ${action.title}`],
                          }
                        : st
                    ),
                  }
                : j
            )
          : prev.journeys;

      return {
        ...prev,
        sessions: nextSessions,
        journeys: nextJourneys,
      };
    });
    notify(
      'success',
      'Action de suivi enregistrée',
      linkedStageId ? 'La tâche a également été rattachée à l’étape du parcours.' : undefined
    );
  };

  const toggleFollowUpAction = (sessionId: string, actionId: string) => {
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              followUpActions: s.followUpActions.map((a) =>
                a.id === actionId ? { ...a, done: !a.done } : a
              ),
            }
          : s
      ),
    }));
  };

  // Objectifs
  const addObjective = (obj: Omit<Objective, 'id'>): Objective => {
    const created: Objective = { ...obj, id: uid('obj') };
    setData((prev) => ({
      ...prev,
      objectives: [created, ...prev.objectives],
    }));
    notify('success', 'Objectif créé');
    return created;
  };

  const recordObjectiveMeasurement = (objId: string, value: number, note: string) => {
    setData((prev) => ({
      ...prev,
      objectives: prev.objectives.map((o) =>
        o.id === objId
          ? {
              ...o,
              currentValue: value,
              measurements: [
                ...o.measurements,
                {
                  id: uid('m'),
                  date: REFERENCE_TODAY,
                  value,
                  note,
                  recordedBy: 'Claire Razafindrakoto',
                },
              ],
            }
          : o
      ),
    }));
    notify('success', 'Mesure enregistrée', 'La progression a été recalculée.');
  };

  const deleteObjective = (objId: string) => {
    setData((prev) => ({
      ...prev,
      objectives: prev.objectives.filter((o) => o.id !== objId),
    }));
    notify('info', 'Objectif supprimé');
  };

  // Évaluations de parcours
  const addProgramEvaluation = (ev: Omit<ProgramEvaluation, 'id'>): ProgramEvaluation => {
    const created: ProgramEvaluation = { ...ev, id: uid('peval') };
    setData((prev) => {
      const ent = prev.entrepreneurs.find((e) => e.id === created.entrepreneurId);
      const evaluator = prev.team.find((m) => m.id === created.evaluatorId);
      return {
        ...prev,
        evaluations: [created, ...prev.evaluations],
        activities: appendActivity(prev, {
          actorName: evaluator?.fullName ?? 'Évaluateur',
          action: `a enregistré une ${created.moment.toLowerCase()} pour`,
          targetLabel: ent ? ent.companyName : 'Entrepreneur',
          targetPath: '/evaluations',
          category: 'evaluation',
        }),
      };
    });
    notify('success', 'Évaluation enregistrée');
    return created;
  };

  // Documents
  const addDocument = (doc: Omit<DocumentItem, 'id'>): DocumentItem => {
    const created: DocumentItem = { ...doc, id: uid('doc') };
    setData((prev) => ({
      ...prev,
      documents: [created, ...prev.documents],
    }));
    notify('success', 'Document ajouté', `« ${created.name} » est disponible dans l’espace documentaire.`);
    return created;
  };

  const deleteDocument = (id: string) => {
    setData((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== id),
    }));
    notify('info', 'Document supprimé');
  };

  // Équipe & Paramètres
  const assignCoachToEntrepreneur = (entrepreneurId: string, coachId: string) => {
    updateEntrepreneur(entrepreneurId, { coachId });
  };

  const addTeamMember = (member: Omit<TeamMember, 'id'>): TeamMember => {
    const created: TeamMember = { ...member, id: uid('member') };
    setData((prev) => ({
      ...prev,
      team: [...prev.team, created],
    }));
    notify('success', 'Membre ajouté à l’équipe');
    return created;
  };

  const updateSettings = (patch: Partial<OrganizationSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    notify('success', 'Paramètres enregistrés');
  };

  return (
    <AppStoreContext.Provider
      value={{
        data,
        toasts,
        periodFilter,
        setPeriodFilter,
        notify,
        dismissToast,
        resetDemoData,
        addProgram,
        updateProgram,
        archiveProgram,
        addApplication,
        updateApplication,
        addApplicationEvaluation,
        decideApplication,
        convertApplicationToEntrepreneur,
        addEntrepreneur,
        updateEntrepreneur,
        archiveEntrepreneur,
        updateJourneyStage,
        addStageComment,
        addStageDeliverable,
        updateJourneyMeta,
        addCoachingSession,
        updateCoachingSession,
        addTaskFromSession,
        toggleFollowUpAction,
        addObjective,
        recordObjectiveMeasurement,
        deleteObjective,
        addProgramEvaluation,
        addDocument,
        deleteDocument,
        assignCoachToEntrepreneur,
        addTeamMember,
        updateSettings,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
};

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore doit être utilisé dans AppStoreProvider');
  return ctx;
}
