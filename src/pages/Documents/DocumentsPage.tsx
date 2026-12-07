import React, { useMemo, useState } from 'react';
import { FileText, Info, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { DocumentCategory, DocumentItem } from '../../types';
import { formatDateFr, REFERENCE_TODAY } from '../../utils/formatters';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Modal } from '../../components/feedback/Modal';
import { ColumnDef, DataTable } from '../../components/tables/DataTable';

const DOC_CATEGORIES: DocumentCategory[] = [
  'Candidatures',
  'Business plans',
  'Documents administratifs',
  'Présentations',
  'Livrables',
  'Rapports',
  'Évaluations',
];

export const DocumentsPage: React.FC = () => {
  const { data, addDocument, deleteDocument } = useAppStore();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tous');
  const [programFilter, setProgramFilter] = useState('Tous');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);

  // Form
  const [name, setName] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('Business plans');
  const [entrepreneurId, setEntrepreneurId] = useState('');
  const [programId, setProgramId] = useState(data.programs[0]?.id ?? 'prog-1');
  const [fileType, setFileType] = useState<'PDF' | 'DOCX' | 'XLSX' | 'PPTX' | 'CSV'>('PDF');
  const [sizeLabel, setSizeLabel] = useState('1,4 Mo');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.documents
      .filter((d) => {
        const ent = d.entrepreneurId
          ? data.entrepreneurs.find((e) => e.id === d.entrepreneurId)
          : undefined;
        const matchCat = categoryFilter === 'Tous' || d.category === categoryFilter;
        const matchProg = programFilter === 'Tous' || d.programId === programFilter;
        const matchSearch =
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.authorName.toLowerCase().includes(q) ||
          ent?.fullName.toLowerCase().includes(q) ||
          ent?.companyName.toLowerCase().includes(q);
        return matchCat && matchProg && matchSearch;
      })
      .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  }, [data.documents, data.entrepreneurs, search, categoryFilter, programFilter]);

  const handleLocalFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setName(file.name);
    const ext = file.name.split('.').pop()?.toUpperCase();
    if (ext === 'PDF' || ext === 'DOCX' || ext === 'XLSX' || ext === 'PPTX' || ext === 'CSV') {
      setFileType(ext);
    }
    const kb = Math.round(file.size / 1024);
    setSizeLabel(kb > 1024 ? `${(kb / 1024).toFixed(1).replace('.', ',')} Mo` : `${kb} Ko`);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addDocument({
      name: name.trim(),
      category,
      entrepreneurId: entrepreneurId || undefined,
      programId: programId || undefined,
      addedAt: REFERENCE_TODAY,
      authorName: 'Claire Razafindrakoto',
      fileType,
      sizeLabel,
      isLocalDemo: true,
    });
    setName('');
    setModalOpen(false);
  };

  const columns: ColumnDef<DocumentItem>[] = [
    {
      key: 'name',
      header: 'Document',
      sortValue: (d) => d.name,
      render: (d) => (
        <div className="flex items-center gap-2.5">
          <FileText className="w-4 h-4 text-[#426B78] dark:text-[#6F929C] shrink-0" />
          <div className="min-w-0">
            <div className="font-medium truncate max-w-xs">{d.name}</div>
            <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
              {d.sizeLabel}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Catégorie',
      sortValue: (d) => d.category,
      render: (d) => <span className="text-xs">{d.category}</span>,
    },
    {
      key: 'entrepreneur',
      header: 'Entrepreneur associé',
      sortValue: (d) =>
        data.entrepreneurs.find((e) => e.id === d.entrepreneurId)?.fullName ?? '',
      render: (d) => {
        const ent = d.entrepreneurId
          ? data.entrepreneurs.find((e) => e.id === d.entrepreneurId)
          : undefined;
        return (
          <span className="text-xs">
            {ent ? `${ent.fullName} · ${ent.companyName}` : '—'}
          </span>
        );
      },
    },
    {
      key: 'program',
      header: 'Programme',
      sortValue: (d) => data.programs.find((p) => p.id === d.programId)?.name ?? '',
      render: (d) => (
        <span className="text-xs">
          {data.programs.find((p) => p.id === d.programId)?.name ?? '—'}
        </span>
      ),
    },
    {
      key: 'date',
      header: 'Ajouté le',
      sortValue: (d) => d.addedAt,
      render: (d) => (
        <span className="text-xs tabular-nums whitespace-nowrap">
          {formatDateFr(d.addedAt)}
        </span>
      ),
    },
    {
      key: 'author',
      header: 'Auteur',
      sortValue: (d) => d.authorName,
      render: (d) => (
        <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
          {d.authorName}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      sortValue: (d) => d.fileType,
      render: (d) => <span className="font-mono text-xs">{d.fileType}</span>,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (d) => (
        <button
          type="button"
          onClick={() => setDeleteTarget(d)}
          aria-label={`Supprimer ${d.name}`}
          className="p-1.5 rounded text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#B96868]"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">Documents</h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            Référentiel des livrables, business plans, pièces administratives et évaluations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un document</span>
        </button>
      </div>

      {/* Mention transparente stockage local */}
      <div className="panel-surface px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
        <Info className="w-4 h-4 text-[#426B78] dark:text-[#6F929C] shrink-0 mt-0.5" />
        <span>
          Environnement de démonstration sans stockage cloud : seuls les métadonnées et fichiers de démonstration sont conservés dans le stockage local du navigateur (capacité limitée).
        </span>
      </div>

      {/* Filtres */}
      <div className="panel-surface p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="flex items-center bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5 focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#22252A] focus-within:border-[#426B78] transition-colors">
          <Search className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#A5B4C5] mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nom, auteur, entrepreneur..."
            className="w-full bg-transparent text-xs sm:text-sm focus:outline-none"
          />
        </div>
        <select
          aria-label="Filtrer par catégorie"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5"
        >
          <option value="Tous">Toutes catégories</option>
          {DOC_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrer par programme"
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5"
        >
          <option value="Tous">Tous programmes</option>
          {data.programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(d) => d.id}
        emptyView={
          <EmptyState
            title="Aucun document trouvé"
            description="Modifiez vos filtres ou ajoutez un document de démonstration."
            actionLabel="Ajouter un document"
            onAction={() => setModalOpen(true)}
          />
        }
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Ajouter un document"
        subtitle="Sélectionnez un fichier local (métadonnées uniquement) ou saisissez un fichier de démonstration."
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
              form="add-doc-form"
              className="px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white"
            >
              Enregistrer
            </button>
          </>
        }
      >
        <form id="add-doc-form" onSubmit={handleCreate} className="space-y-4">
          <label className="flex items-center justify-center gap-2 p-4 rounded border border-dashed border-[#426B78]/50 bg-[#F0F1F3]/50 dark:bg-[#17191D] cursor-pointer text-xs font-medium text-[#426B78] dark:text-[#6F929C]">
            <Upload className="w-4 h-4" />
            <span>Importer les métadonnées d&apos;un fichier depuis votre ordinateur</span>
            <input type="file" onChange={handleLocalFilePick} className="hidden" />
          </label>

          <div>
            <label className="block text-xs font-medium mb-1">Nom du document *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. : Plan_Tresorerie_2027.xlsx"
              className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Catégorie</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                {DOC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Type de fichier</label>
              <select
                value={fileType}
                onChange={(e) => setFileType(e.target.value as typeof fileType)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
                <option value="XLSX">XLSX</option>
                <option value="PPTX">PPTX</option>
                <option value="CSV">CSV</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Entrepreneur associé</label>
              <select
                value={entrepreneurId}
                onChange={(e) => setEntrepreneurId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/50 dark:bg-[#17191D]"
              >
                <option value="">Document transversal (aucun)</option>
                {data.entrepreneurs.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.fullName} ({e.companyName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Programme associé</label>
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
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteDocument(deleteTarget.id);
        }}
        title="Supprimer le document"
        message={`Confirmez-vous le retrait du document « ${deleteTarget?.name ?? ''} » ?`}
        confirmLabel="Supprimer"
      />
    </div>
  );
};
