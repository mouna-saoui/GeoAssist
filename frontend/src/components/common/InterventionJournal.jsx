import { useState } from 'react';
import { getStatusLabel } from './statusConfig';

const STATUS_DOT_CLASS = {
  a_prendre_en_charge: 'bg-warning',
  affectee: 'bg-secondary',
  en_cours: 'bg-progress',
  terminee: 'bg-success',
};

const STATUS_TEXT_CLASS = {
  a_prendre_en_charge: 'text-warning',
  affectee: 'text-secondary',
  en_cours: 'text-progress',
  terminee: 'text-success',
};

const STATUS_ACTION_LABEL = {
  a_prendre_en_charge: 'Création',
  affectee: 'Prise en charge',
  en_cours: 'Démarrage',
  terminee: 'Clôture',
};

function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function InterventionJournal({ intervention, onAddNote }) {
  const [noteText, setNoteText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [noteError, setNoteError] = useState('');

  const isClosed = intervention.status === 'terminee';

  // Combine statusHistory and notes chronologically
  const events = [
    ...(intervention.statusHistory || []).map((entry, idx) => ({
      type: 'status',
      id: `status-${entry._id || idx}`,
      date: entry.date || entry.createdAt,
      status: entry.status,
      actor: entry.actor,
    })),
    ...(intervention.notes || []).map((note, idx) => ({
      type: 'note',
      id: `note-${note._id || idx}`,
      date: note.createdAt,
      text: note.text,
      author: note.author,
    })),
  ].sort((a, b) => new Date(a.date) - new Date(b.date));

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed || trimmed.length > 1000) {
      setNoteError('La note doit contenir entre 1 et 1000 caractères.');
      return;
    }

    setNoteError('');
    setSubmitting(true);
    try {
      await onAddNote(trimmed);
      setNoteText('');
    } catch (err) {
      setNoteError(err.message || "Impossible d'ajouter la note.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5">
      <div className="flex items-center justify-between border-b border-outline-variant pb-3">
        <h2 className="font-title text-title-lg text-on-surface">Journal d&apos;intervention</h2>
        <span className="font-body text-body-sm text-on-surface-variant">
          {events.length} événement{events.length > 1 ? 's' : ''}
        </span>
      </div>

      {events.length === 0 ? (
        <p className="font-body text-body-md text-on-surface-variant">
          Aucun événement enregistré pour le moment.
        </p>
      ) : (
        <ol className="relative border-l-2 border-outline-variant ml-3 flex flex-col gap-6 pl-6">
          {events.map((ev) => {
            if (ev.type === 'status') {
              const dotClass = STATUS_DOT_CLASS[ev.status] || 'bg-primary';
              const textClass = STATUS_TEXT_CLASS[ev.status] || 'text-on-surface';
              const actionLabel = STATUS_ACTION_LABEL[ev.status] || 'Mise à jour';
              const actorName = ev.actor?.name || 'Utilisateur';
              const actorRole = ev.actor?.role === 'technicien' ? 'Technicien' : 'Client';

              return (
                <li key={ev.id} className="relative">
                  <span
                    className={`absolute -left-[33px] top-1 w-4 h-4 rounded-full ${dotClass} border-2 border-surface`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-title text-title-sm text-on-surface">
                      {actionLabel} — <span className={textClass}>{getStatusLabel(ev.status)}</span>
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {formatDateTime(ev.date)}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                    Par {actorName} ({actorRole})
                  </p>
                </li>
              );
            }

            const authorName = ev.author?.name || 'Utilisateur';
            const authorRole = ev.author?.role === 'technicien' ? 'Technicien' : 'Client';
            return (
              <li key={ev.id} className="relative">
                <span className="absolute -left-[33px] top-1 w-4 h-4 rounded-full bg-primary border-2 border-surface" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-title text-title-sm text-on-surface">
                    Note {authorRole.toLowerCase()}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {formatDateTime(ev.date)}
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface mt-1 bg-surface-container-low border border-outline-variant rounded p-3 whitespace-pre-wrap">
                  {ev.text}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">
                  Par {authorName} ({authorRole})
                </p>
              </li>
            );
          })}
        </ol>
      )}

      {/* Formulaire d'ajout de note */}
      {isClosed ? (
        <div className="pt-4 border-t border-outline-variant flex items-center gap-2 text-on-surface-variant font-body text-body-sm">
          <span className="material-symbols-outlined text-[18px]">lock</span>
          <span>L&apos;intervention est clôturée. Le journal reste consultable en lecture seule.</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="pt-4 border-t border-outline-variant flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label htmlFor="note-textarea" className="font-label text-label-md text-on-surface">
              Ajouter une note au journal
            </label>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {noteText.length} / 1000
            </span>
          </div>
          <textarea
            id="note-textarea"
            rows={3}
            maxLength={1000}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Précisez une consigne d'accès ou un complément d'information..."
            className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none"
          />
          {noteError && <p className="font-body text-body-sm text-danger">{noteError}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || noteText.trim().length === 0 || noteText.length > 1000}
              className="px-4 py-2 rounded bg-secondary text-on-secondary hover:bg-primary font-label text-label-lg disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Publication...' : 'Publier la note'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
