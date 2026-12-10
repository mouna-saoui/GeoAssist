export default function ConfirmModal({
  isOpen,
  title,
  description,
  children,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  onConfirm,
  onCancel,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-primary/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-surface border border-outline-variant rounded-md shadow-lg p-6 w-full max-w-md text-on-surface">
        <header className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">{title}</h2>
            {description && (
              <p className="font-body text-body-sm text-on-surface-variant mt-1">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Fermer"
            className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        {children && <div className="mb-5">{children}</div>}

        <footer className="flex items-center justify-end gap-3 pt-3 border-t border-outline-variant">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 rounded bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 font-label text-label-lg"
          >
            {loading ? 'Traitement...' : confirmLabel}
          </button>
        </footer>
      </div>
    </div>
  );
}
