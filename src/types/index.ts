export type ThemeMode = 'light' | 'dark' | 'system';

export type TeamRole =
  | 'Responsable de programme'
  | 'Coach'
  | 'Évaluateur'
  | 'Administrateur';

export interface TeamMember {
  id: string;
  fullName: string;
  role: TeamRole;
  title: string;
  specialty: string;
  email: string;
  phone: string;
  city: string;
  avatarUrl?: string;
  active: boolean;
}

export type ProgramStatus = 'En préparation' | 'Actif' | 'Clôturé' | 'Archivé';

export interface StageTemplate {
  order: number;
  title: string;
  description: string;
  defaultDeliverables: string[];
  defaultObjectives: string[];
}

export interface Program {
  id: string;
  code: string;
  name: string;
  description: string;
  objectives: string[];
  startDate: string;
  endDate: string;
  managerId: string;
  capacity: number;
  status: ProgramStatus;
  stageTemplates: StageTemplate[];
}

export type ApplicationStatus =
  | 'Brouillon'
  | 'Soumise'
  | 'À examiner'
  | 'En évaluation'
  | 'Entretien programmé'
  | 'Acceptée'
  | 'Refusée'
  | 'Liste d\'attente';

export type MaturityLevel = 'Idéation' | 'Prototype' | 'Amorçage' | 'Croissance';

export interface ApplicationCriterionScore {
  criterionId: string;
  label: string;
  score: number; // 0 à 20
}

export interface ApplicationEvaluation {
  id: string;
  evaluatorId: string;
  date: string;
  scores: ApplicationCriterionScore[];
  comment: string;
  recommendation: 'Favorable' | 'Réservée' | 'Défavorable';
}

export interface HistoryEvent {
  id: string;
  date: string;
  actor: string;
  title: string;
  detail: string;
}

export interface Application {
  id: string;
  reference: string;
  candidateName: string;
  email: string;
  phone: string;
  city: string;
  projectName: string;
  sector: string;
  programId: string;
  submittedAt: string;
  status: ApplicationStatus;
  assigneeId: string;
  maturityLevel: MaturityLevel;
  problem: string;
  solution: string;
  targetMarket: string;
  businessModel: string;
  supportNeeds: string[];
  attachments: { id: string; name: string; type: string; size: string }[];
  evaluations: ApplicationEvaluation[];
  decisionJustification?: string;
  decisionDate?: string;
  decidedBy?: string;
  linkedEntrepreneurId?: string;
  history: HistoryEvent[];
}

export type EntrepreneurStatus =
  | 'Actif'
  | 'En pause'
  | 'Diplômé'
  | 'Abandon'
  | 'Archivé';

export type DevelopmentStage =
  | 'Diagnostic'
  | 'Structuration'
  | 'Validation'
  | 'Croissance'
  | 'Préparation financement'
  | 'Post-incubation';

export interface Entrepreneur {
  id: string;
  applicationId?: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  region: string;
  companyName: string;
  sector: string;
  programId: string;
  coachId: string;
  developmentStage: DevelopmentStage;
  status: EntrepreneurStatus;
  maturityLevel: MaturityLevel;
  projectSummary: string;
  legalStatus: 'Informel' | 'EI' | 'SARLU' | 'SARL' | 'SA';
  companyCreated: boolean;
  fundingObtained: boolean;
  fundingAmountMGA: number;
  activePostIncubation: boolean;
  jobsCreated: number;
  annualRevenueMGA: number;
  avatarUrl?: string;
  joinedAt: string;
  history: HistoryEvent[];
}

export type JourneyStatus = 'En cours' | 'Terminé' | 'En retard' | 'Suspendu';
export type StageStatus = 'À venir' | 'En cours' | 'Terminée' | 'En retard';

export interface StageComment {
  id: string;
  authorName: string;
  date: string;
  text: string;
}

export interface JourneyStage {
  id: string;
  order: number;
  title: string;
  description: string;
  objectives: string[];
  ownerId: string;
  plannedDate: string;
  completedDate?: string;
  status: StageStatus;
  deliverables: string[];
  comments: StageComment[];
}

export interface Journey {
  id: string;
  entrepreneurId: string;
  programId: string;
  coachId: string;
  startDate: string;
  expectedEndDate: string;
  status: JourneyStatus;
  stages: JourneyStage[];
}

export type CoachingType =
  | 'Stratégie'
  | 'Marketing'
  | 'Gestion financière'
  | 'Commercial'
  | 'Juridique'
  | 'Organisation'
  | 'Technique'
  | 'Financement';

export type CoachingStatus = 'Planifiée' | 'Réalisée' | 'Annulée';

export interface FollowUpAction {
  id: string;
  title: string;
  dueDate: string;
  done: boolean;
  linkedStageId?: string;
}

export interface CoachingSession {
  id: string;
  entrepreneurId: string;
  coachId: string;
  journeyId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes: number;
  type: CoachingType;
  subject: string;
  objectives: string;
  status: CoachingStatus;
  report?: string;
  followUpActions: FollowUpAction[];
  nextAppointmentDate?: string;
}

export type ObjectiveCategory =
  | 'Stratégie & Business Plan'
  | 'Commercial & Clients'
  | 'Formalisation'
  | 'Finance & Gestion'
  | 'Emploi & Impact'
  | 'Distribution & Opérations';

export type ObjectiveStatus = 'Non démarré' | 'En cours' | 'En retard' | 'Atteint';

export interface MeasurementEntry {
  id: string;
  date: string;
  value: number;
  note: string;
  recordedBy: string;
}

export interface Objective {
  id: string;
  title: string;
  description: string;
  entrepreneurId: string;
  journeyId: string;
  category: ObjectiveCategory;
  initialValue: number;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline: string;
  measurements: MeasurementEntry[];
}

export type EvaluationMoment =
  | 'Évaluation initiale'
  | 'Évaluation intermédiaire'
  | 'Évaluation finale'
  | 'Évaluation post-incubation';

export interface ProgramEvaluationCriterion {
  label: string;
  score: number; // 1 à 5
  comment: string;
}

export interface ProgramEvaluation {
  id: string;
  entrepreneurId: string;
  programId: string;
  date: string;
  evaluatorId: string;
  moment: EvaluationMoment;
  criteria: ProgramEvaluationCriterion[];
  comments: string;
  strengths: string;
  difficulties: string;
  recommendations: string;
}

export type DocumentCategory =
  | 'Candidatures'
  | 'Business plans'
  | 'Documents administratifs'
  | 'Présentations'
  | 'Livrables'
  | 'Rapports'
  | 'Évaluations';

export interface DocumentItem {
  id: string;
  name: string;
  category: DocumentCategory;
  entrepreneurId?: string;
  programId?: string;
  addedAt: string;
  authorName: string;
  fileType: 'PDF' | 'DOCX' | 'XLSX' | 'PPTX' | 'CSV';
  sizeLabel: string;
  isLocalDemo?: boolean;
  summary?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actorName: string;
  action: string;
  targetLabel: string;
  targetPath: string;
  category: 'candidature' | 'entrepreneur' | 'coaching' | 'parcours' | 'evaluation' | 'programme';
}

export interface OrganizationSettings {
  organizationName: string;
  legalEntity: string;
  address: string;
  city: string;
  email: string;
  phone: string;
  defaultPeriod: 'T4 2026' | 'Année 2026' | 'Tous';
  compactTables: boolean;
  notifications: {
    overdueObjectives: boolean;
    pendingEvaluations: boolean;
    upcomingCoaching: boolean;
    endingJourneys: boolean;
  };
  defaultStageTemplates: StageTemplate[];
}

export interface AppDataState {
  programs: Program[];
  team: TeamMember[];
  applications: Application[];
  entrepreneurs: Entrepreneur[];
  journeys: Journey[];
  sessions: CoachingSession[];
  objectives: Objective[];
  evaluations: ProgramEvaluation[];
  documents: DocumentItem[];
  activities: ActivityLog[];
  settings: OrganizationSettings;
}
