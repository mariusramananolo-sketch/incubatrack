import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Plus, UserCheck } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { TeamRole } from '../../types';
import { Avatar } from '../../components/feedback/Avatar';
import { Modal } from '../../components/feedback/Modal';

const ROLES: TeamRole[] = [
  'Responsable de programme',
  'Coach',
  'Évaluateur',
  'Administrateur',
];

export const TeamPage: React.FC = () => {
  const { data, addTeamMember, assignCoachToEntrepreneur } = useAppStore();

  const [roleFilter, setRoleFilter] = useState<string>('Tous');
  const [modalOpen, setModalOpen] = useState(false);

  // Quick assignment state
  const [assignEntId, setAssignEntId] = useState(data.entrepreneurs[0]?.id ?? 'ent-01');
  const [assignCoachId, setAssignCoachId] = useState('member-2');

  // New team member form
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<TeamRole>('Coach');
  const [title, setTitle] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+261 34 ');
  const [city, setCity] = useState('Antananarivo');

  const coaches = useMemo(
    () => data.team.filter((m) => m.role === 'Coach'),
    [data.team]
  );

  const visibleMembers = useMemo(
    () =>
      data.team.filter((m) => roleFilter === 'Tous' || m.role === roleFilter),
    [data.team, roleFilter]
  );

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    assignCoachToEntrepreneur(assignEntId, assignCoachId);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    addTeamMember({
      fullName: fullName.trim(),
      role,
      title: title.trim() || role,
      specialty: specialty.trim() || 'Accompagnement entrepreneurial',
      email: email.trim() || 'membre@incubatrack.mg',
      phone: phone.trim(),
      city: city.trim(),
      active: true,
    });
    setFullName('');
    setTitle('');
    setSpecialty('');
    setEmail('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">Équipe</h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            Responsables de programme, coachs, évaluateurs et administrateurs de la plateforme.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un membre</span>
        </button>
      </div>

      {/* Notice illustrative */}
      <div className="panel-surface px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
        <Info className="w-4 h-4 text-[#426B78] dark:text-[#6F929C] shrink-0 mt-0.5" />
        <span>
          Gestion illustrative des rôles pour la démonstration : aucune authentification serveur ni contrôle d&apos;accès cryptographique n&apos;est appliqué.
        </span>
      </div>

      {/* Affectation rapide Coach <-> Entrepreneur */}
      <section className="panel-surface p-4 sm:p-5">
        <h2 className="text-sm font-semibold font-display mb-3">
          Affecter un coach à un entrepreneur
        </h2>
        <form onSubmit={handleAssign} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <select
            aria-label="Entrepreneur à affecter"
            value={assignEntId}
            onChange={(e) => setAssignEntId(e.target.value)}
            className="text-xs sm:text-sm px-3 py-2 rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/75 dark:bg-[#17191D]"
          >
            {data.entrepreneurs.map((e) => (
              <option key={e.id} value={e.id}>
                {e.fullName} ({e.companyName})
              </option>
            ))}
          </select>
          <select
            aria-label="Coach sélectionné"
            value={assignCoachId}
            onChange={(e) => setAssignCoachId(e.target.value)}
            className="text-xs sm:text-sm px-3 py-2 rounded-md border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/75 dark:bg-[#17191D]"
          >
            {coaches.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors shadow-xs"
          >
            <UserCheck className="w-4 h-4" />
            <span>Mettre à jour l&apos;affectation</span>
          </button>
        </form>
      </section>

      {/* Filtre par rôle */}
      <div className="flex flex-wrap gap-1 panel-surface p-1 self-start w-fit">
        {['Tous', ...ROLES].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRoleFilter(r)}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              roleFilter === r
                ? 'bg-[#426B78] text-white shadow-xs'
                : 'text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#181C22] dark:hover:text-[#F1F4F8]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Liste structurée des membres */}
      <div className="panel-surface overflow-hidden divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
        {visibleMembers.map((m) => {
          const managedPrograms = data.programs.filter((p) => p.managerId === m.id);
          const coachedEnts = data.entrepreneurs.filter((e) => e.coachId === m.id);
          const evaluatedApps = data.applications.filter((a) =>
            a.evaluations.some((ev) => ev.evaluatorId === m.id)
          );

          return (
            <div
              key={m.id}
              className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F0F1F3]/40 dark:hover:bg-[#17191D]/30 transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <Avatar name={m.fullName} src={m.avatarUrl} size="md" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold font-display">
                      {m.fullName}
                    </span>
                    <span className="text-xs text-[#426B78] dark:text-[#6F929C] font-medium">
                      · {m.role}
                    </span>
                  </div>
                  <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                    {m.title} — {m.specialty}
                  </div>
                  <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-1 tabular-nums">
                    {m.email} · {m.phone} · {m.city}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs shrink-0">
                {managedPrograms.length > 0 && (
                  <div className="text-right">
                    <div className="text-[#4B5563] dark:text-[#A5B4C5]">Programmes</div>
                    <div className="font-semibold tabular-nums">
                      {managedPrograms.length} programme(s)
                    </div>
                  </div>
                )}
                {coachedEnts.length > 0 && (
                  <div className="text-right">
                    <div className="text-[#4B5563] dark:text-[#A5B4C5]">
                      Portefeuille suivi
                    </div>
                    <div className="font-semibold tabular-nums">
                      {coachedEnts.slice(0, 2).map((e, idx) => (
                        <React.Fragment key={e.id}>
                          {idx > 0 && ', '}
                          <Link
                            to={`/entrepreneurs/${e.id}`}
                            className="text-[#426B78] dark:text-[#6F929C] hover:underline"
                          >
                            {e.companyName}
                          </Link>
                        </React.Fragment>
                      ))}
                      {coachedEnts.length > 2 && ` +${coachedEnts.length - 2}`}
                    </div>
                  </div>
                )}
                {evaluatedApps.length > 0 && (
                  <div className="text-right">
                    <div className="text-[#4B5563] dark:text-[#A5B4C5]">Évaluations</div>
                    <div className="font-semibold tabular-nums">
                      {evaluatedApps.length} dossier(s)
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Ajouter un membre à l'équipe"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded border border-[#E2E5E9] dark:border-[#363C44]"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="add-member-form"
              className="px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white"
            >
              Ajouter
            </button>
          </>
        }
      >
        <form id="add-member-form" onSubmit={handleAddMember} className="space-y-3">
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
              <label className="block text-xs font-medium mb-1">Rôle</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as TeamRole)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Fonction</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. : Coach marketing digital"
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
          <div>
            <label className="block text-xs font-medium mb-1">Spécialité</label>
            <input
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
