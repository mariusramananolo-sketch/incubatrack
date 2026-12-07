import { OrganizationSettings, Program, StageTemplate, TeamMember } from '../../types';

export const DEFAULT_STAGE_TEMPLATES: StageTemplate[] = [
  {
    order: 1,
    title: 'Diagnostic initial',
    description:
      'Analyse approfondie de la maturité du projet, des compétences du porteur et des besoins d’accompagnement prioritaires.',
    defaultDeliverables: ['Fiche de diagnostic 360°', 'Plan d’accompagnement personnalisé'],
    defaultObjectives: ['Valider la proposition de valeur', 'Identifier les risques critiques'],
  },
  {
    order: 2,
    title: 'Structuration du projet',
    description:
      'Organisation opérationnelle, gouvernance, feuille de route produit et formalisation juridique de base.',
    defaultDeliverables: ['Dossier de structuration', 'Statuts ou carte fiscale'],
    defaultObjectives: ['Clarifier les rôles clés', 'Définir la feuille de route trimestrielle'],
  },
  {
    order: 3,
    title: 'Validation du modèle économique',
    description:
      'Tests terrain auprès des segments cibles, ajustement de l’offre, tarification en Ariary et structure de coûts.',
    defaultDeliverables: ['Matrice Business Model validée', 'Synthèse des entretiens clients'],
    defaultObjectives: ['Atteindre les 10 premiers retours clients', 'Valider la marge unitaire'],
  },
  {
    order: 4,
    title: 'Développement commercial',
    description:
      'Mise en place du pipeline commercial, canaux de distribution locaux et stratégie d’acquisition B2B/B2C.',
    defaultDeliverables: ['Plan d’action commerciale', 'Catalogue et argumentaire de vente'],
    defaultObjectives: ['Signer les premiers contrats récurrents', 'Structurer le suivi client'],
  },
  {
    order: 5,
    title: 'Gestion financière',
    description:
      'Mise en place de la comptabilité simplifiée, suivi de trésorerie mensuel et prévisionnel sur 24 mois.',
    defaultDeliverables: ['Plan de trésorerie 12 mois', 'Compte de résultat prévisionnel'],
    defaultObjectives: ['Séparer trésorerie personnelle et professionnelle', 'Maîtriser le BFR'],
  },
  {
    order: 6,
    title: 'Préparation au financement',
    description:
      'Constitution du dossier bancaire, microfinance ou investisseurs d’impact, et entraînement au pitch.',
    defaultDeliverables: ['Business Plan complet', 'Support de présentation investisseurs'],
    defaultObjectives: ['Finaliser le dossier de financement', 'Réussir le comité de pitch blanc'],
  },
  {
    order: 7,
    title: 'Évaluation finale',
    description:
      'Mesure des résultats atteints par rapport aux objectifs initiaux et validation de la sortie d’incubation.',
    defaultDeliverables: ['Bilan de fin d’incubation', 'Grille d’évaluation finale'],
    defaultObjectives: ['Atteindre au moins 75 % des jalons fixés'],
  },
  {
    order: 8,
    title: 'Suivi post-incubation',
    description:
      'Accompagnement trimestriel léger à 6 et 12 mois pour suivre la pérennité, l’emploi et la croissance.',
    defaultDeliverables: ['Relevé trimestriel d’activité', 'Évaluation post-incubation'],
    defaultObjectives: ['Maintenir la croissance du chiffre d’affaires', 'Consolider les emplois'],
  },
];

export const MOCK_TEAM: TeamMember[] = [
  {
    id: 'member-1',
    fullName: 'Claire Razafindrakoto',
    role: 'Responsable de programme',
    title: 'Responsable de l’incubation',
    specialty: 'Pilotage stratégique & Gouvernance de cohortes',
    email: 'claire.razafindrakoto@incubatrack.mg',
    phone: '+261 34 11 402 18',
    city: 'Antananarivo',
    avatarUrl: '/src/assets/images/avatar_claire_director_1796418808578.jpg',
    active: true,
  },
  {
    id: 'member-2',
    fullName: 'Voahangy Rakotoarisoa',
    role: 'Coach',
    title: 'Coach senior — Finance & Structuration',
    specialty: 'Modélisation financière, accès au crédit et gouvernance',
    email: 'voahangy.rakotoarisoa@incubatrack.mg',
    phone: '+261 34 22 518 09',
    city: 'Antananarivo',
    avatarUrl: '/src/assets/images/avatar_coach_1_1796418808945.jpg',
    active: true,
  },
  {
    id: 'member-3',
    fullName: 'Tahina Randriamampionona',
    role: 'Coach',
    title: 'Coach — Développement commercial & Chaînes de valeur',
    specialty: 'Agri-business, distribution régionale et négociation B2B',
    email: 'tahina.randria@incubatrack.mg',
    phone: '+261 32 40 712 34',
    city: 'Antsirabe',
    active: true,
  },
  {
    id: 'member-4',
    fullName: 'Miora Rasoanaivo',
    role: 'Coach',
    title: 'Coach — Marketing, Digital & Opérations',
    specialty: 'Positionnement marque, commerce numérique et exportation',
    email: 'miora.rasoanaivo@incubatrack.mg',
    phone: '+261 33 14 890 42',
    city: 'Antananarivo',
    active: true,
  },
  {
    id: 'member-5',
    fullName: 'Andry Rabemananjara',
    role: 'Évaluateur',
    title: 'Évaluateur indépendant — Risque & Marché',
    specialty: 'Analyse sectorielle, faisabilité technique et conformité',
    email: 'andry.rabemananjara@incubatrack.mg',
    phone: '+261 34 09 331 50',
    city: 'Toamasina',
    active: true,
  },
  {
    id: 'member-6',
    fullName: 'Noro Andriambololona',
    role: 'Responsable de programme',
    title: 'Chargée de programme — Entrepreneuriat féminin & Régions',
    specialty: 'Accompagnement de proximité et micro-entreprises rurales',
    email: 'noro.andriambololona@incubatrack.mg',
    phone: '+261 34 65 204 71',
    city: 'Fianarantsoa',
    active: true,
  },
  {
    id: 'member-7',
    fullName: 'Hajatiana Raveloson',
    role: 'Administrateur',
    title: 'Administrateur plateforme & Suivi documentaire',
    specialty: 'Qualité des données, reporting institutionnel et conformité',
    email: 'hajatiana.raveloson@incubatrack.mg',
    phone: '+261 33 78 119 63',
    city: 'Antananarivo',
    active: true,
  },
];

export const MOCK_PROGRAMS: Program[] = [
  {
    id: 'prog-1',
    code: 'INC-2026',
    name: 'Incubation entrepreneuriale',
    description:
      'Programme socle de 9 mois destiné aux porteurs de projets en phase de structuration et de validation marché sur les Hautes Terres et le littoral.',
    objectives: [
      'Accompagner 10 porteurs de l’idée structurée aux premiers revenus récurrents',
      'Atteindre un taux de formalisation juridique supérieur à 80 %',
      'Préparer au moins 60 % des projets à un premier tour de financement',
    ],
    startDate: '2026-03-02',
    endDate: '2026-12-18',
    managerId: 'member-1',
    capacity: 12,
    status: 'Actif',
    stageTemplates: DEFAULT_STAGE_TEMPLATES,
  },
  {
    id: 'prog-2',
    code: 'ACC-2026',
    name: 'Accélération des entreprises',
    description:
      'Parcours intensif de 6 mois pour PME malgaches déjà immatriculées souhaitant changer d’échelle commerciale et sécuriser un financement bancaire ou d’impact.',
    objectives: [
      'Structurer les processus financiers et le contrôle de gestion',
      'Doubler la capacité de distribution inter-régionale',
      'Sécuriser des lignes de financement entre 30 M et 180 M MGA',
    ],
    startDate: '2026-06-01',
    endDate: '2026-12-30',
    managerId: 'member-1',
    capacity: 8,
    status: 'Actif',
    stageTemplates: DEFAULT_STAGE_TEMPLATES.slice(0, 7),
  },
  {
    id: 'prog-3',
    code: 'FEM-2026',
    name: 'Entrepreneuriat féminin',
    description:
      'Cohorte dédiée aux dirigeantes et fondatrices développant des activités dans l’agro-transformation, l’artisanat durable et les services de proximité.',
    objectives: [
      'Renforcer la maîtrise financière et la formalisation des entreprises dirigées par des femmes',
      'Faciliter l’accès aux marchés urbains et à l’exportation responsable',
      'Créer au minimum 25 emplois directs pérennes sur la cohorte',
    ],
    startDate: '2026-04-15',
    endDate: '2027-01-30',
    managerId: 'member-6',
    capacity: 10,
    status: 'Actif',
    stageTemplates: DEFAULT_STAGE_TEMPLATES,
  },
  {
    id: 'prog-4',
    code: 'IDL-2025',
    name: 'Innovation et développement local',
    description:
      'Programme territorial axé sur l’énergie propre, l’économie circulaire et la résilience climatique dans les régions Boeny, Haute Matsiatra et Atsinanana.',
    objectives: [
      'Déployer des solutions à fort impact local dans 4 régions pilotes',
      'Assurer un suivi post-incubation structuré à 6 et 12 mois',
    ],
    startDate: '2025-09-01',
    endDate: '2026-08-31',
    managerId: 'member-6',
    capacity: 8,
    status: 'Clôturé',
    stageTemplates: DEFAULT_STAGE_TEMPLATES,
  },
];

export const DEFAULT_SETTINGS: OrganizationSettings = {
  organizationName: 'Pôle d’Accompagnement Économique de Madagascar',
  legalEntity: 'Association reconnue d’utilité entrepreneuriale — Antananarivo',
  address: 'Lot II M 48 Ter, Antsakaviro',
  city: '101 Antananarivo, Madagascar',
  email: 'contact@incubatrack.mg',
  phone: '+261 20 22 418 90',
  defaultPeriod: 'T4 2026',
  compactTables: false,
  notifications: {
    overdueObjectives: true,
    pendingEvaluations: true,
    upcomingCoaching: true,
    endingJourneys: true,
  },
  defaultStageTemplates: DEFAULT_STAGE_TEMPLATES,
};
