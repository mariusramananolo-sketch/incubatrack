import React, { useState } from 'react';
import { Monitor, Moon, RotateCcw, Sun } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { useTheme } from '../../hooks/useTheme';
import { ThemeMode } from '../../types';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';

export const SettingsPage: React.FC = () => {
  const { data, updateSettings, resetDemoData } = useAppStore();
  const { themeMode, setThemeMode } = useTheme();

  const [orgName, setOrgName] = useState(data.settings.organizationName);
  const [legalEntity, setLegalEntity] = useState(data.settings.legalEntity);
  const [address, setAddress] = useState(data.settings.address);
  const [city, setCity] = useState(data.settings.city);
  const [email, setEmail] = useState(data.settings.email);
  const [phone, setPhone] = useState(data.settings.phone);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSaveOrg = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      organizationName: orgName,
      legalEntity,
      address,
      city,
      email,
      phone,
    });
  };

  const themes: {
    mode: ThemeMode;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { mode: 'light', label: 'Clair', desc: 'Fond neutre #F0F1F3 et surfaces blanches', icon: Sun },
    { mode: 'dark', label: 'Sombre', desc: 'Ardoise #17191D et panneaux #292D33', icon: Moon },
    { mode: 'system', label: 'Système', desc: 'Suit la préférence de votre appareil', icon: Monitor },
  ];

  return (
    <div className="space-y-4 max-w-5xl">
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">Paramètres</h1>
        <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
          Configurez l&apos;organisation de démonstration, l&apos;affichage, le thème et les étapes types.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Informations de l'organisation */}
        <form
          onSubmit={handleSaveOrg}
          className="lg:col-span-7 panel-surface p-5 space-y-4"
        >
          <h2 className="text-sm sm:text-base font-semibold font-display">
            Informations de l&apos;organisation
          </h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">Nom de la structure</label>
              <input
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Statut institutionnel</label>
              <input
                value={legalEntity}
                onChange={(e) => setLegalEntity(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Adresse</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Ville / Pays</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email de contact</label>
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
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-medium rounded bg-[#426B78] text-white hover:bg-[#365863]"
          >
            Enregistrer les informations
          </button>
        </form>

        {/* Thème & Préférences */}
        <div className="lg:col-span-5 space-y-4">
          <section className="panel-surface p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-semibold font-display">Thème de l&apos;interface</h2>
            <div className="space-y-2">
              {themes.map((t) => {
                const Icon = t.icon;
                const active = themeMode === t.mode;
                return (
                  <button
                    key={t.mode}
                    type="button"
                    onClick={() => setThemeMode(t.mode)}
                    className={`w-full text-left p-3 rounded-md border flex items-center gap-3 transition-colors ${
                      active
                        ? 'border-[#426B78] bg-[#426B78]/8 dark:bg-[#426B78]/20'
                        : 'border-[#E2E5E9] dark:border-[#363C44] hover:bg-[#F0F1F3]/50 dark:hover:bg-[#17191D]/40'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#426B78] dark:text-[#6F929C] shrink-0" />
                    <div>
                      <div className="text-sm font-medium">{t.label}</div>
                      <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                        {t.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="panel-surface p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-semibold font-display">
              Préférences d&apos;affichage et alertes
            </h2>
            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span>Tableaux compacts</span>
              <input
                type="checkbox"
                checked={data.settings.compactTables}
                onChange={(e) => updateSettings({ compactTables: e.target.checked })}
                className="accent-[#426B78]"
              />
            </label>
            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span>Alerter sur les objectifs en retard</span>
              <input
                type="checkbox"
                checked={data.settings.notifications.overdueObjectives}
                onChange={(e) =>
                  updateSettings({
                    notifications: {
                      ...data.settings.notifications,
                      overdueObjectives: e.target.checked,
                    },
                  })
                }
                className="accent-[#426B78]"
              />
            </label>
            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span>Alerter sur les évaluations en attente</span>
              <input
                type="checkbox"
                checked={data.settings.notifications.pendingEvaluations}
                onChange={(e) =>
                  updateSettings({
                    notifications: {
                      ...data.settings.notifications,
                      pendingEvaluations: e.target.checked,
                    },
                  })
                }
                className="accent-[#426B78]"
              />
            </label>
          </section>
        </div>
      </div>

      {/* Modèle par défaut des étapes d'incubation */}
      <section className="panel-surface p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-semibold font-display">
              Modèle standard des étapes d&apos;incubation
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
              Utilisé par défaut lors de la création de nouveaux programmes et dossiers entrepreneurs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[#B96868]/50 text-[#B96868] hover:bg-[#B96868]/10 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Réinitialiser les données de démonstration</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.settings.defaultStageTemplates.map((st, idx) => (
            <div
              key={st.order}
              className="p-3.5 rounded border border-[#E2E5E9] dark:border-[#363C44] space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#B78A68] tabular-nums">
                  0{st.order}
                </span>
                <input
                  type="text"
                  value={st.title}
                  onChange={(e) => {
                    const next = [...data.settings.defaultStageTemplates];
                    next[idx] = { ...st, title: e.target.value };
                    updateSettings({ defaultStageTemplates: next });
                  }}
                  className="flex-1 text-sm font-semibold bg-transparent focus:outline-none border-b border-transparent focus:border-[#426B78]"
                />
              </div>
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">{st.description}</p>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
        title="Réinitialiser les données de démonstration"
        message="Toutes vos modifications locales seront remplacées par le jeu de données fictives initial d'IncubaTrack."
        confirmLabel="Réinitialiser"
      />
    </div>
  );
};
