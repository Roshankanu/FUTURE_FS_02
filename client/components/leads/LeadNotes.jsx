import { useState } from "react";
import { FiTrash2 } from "react-icons/fi";

import { addLeadNote, deleteLeadNote } from "../../services/leadService";
import ConfirmDialog from "../common/ConfirmDialog";

const formatDateTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

const LeadNotes = ({ lead, onChanged }) => {
  const [notes, setNotes] = useState(lead.notes ?? []);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [deletingNote, setDeletingNote] = useState(false);
  const [error, setError] = useState("");

  const handleAdd = async (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    try {
      setSaving(true);
      setError("");
      const response = await addLeadNote(lead._id, trimmed);
      setNotes(response.data.notes ?? []);
      setText("");
      onChanged?.();
    } catch (requestError) {
      setError(
        requestError.response?.data?.errors?.[0]?.message ||
          requestError.response?.data?.message ||
          "Unable to add the note. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!noteToDelete) return;

    try {
      setError("");
      setDeletingNote(true);
      const response = await deleteLeadNote(lead._id, noteToDelete._id);
      setNotes(response.data.notes ?? []);
      setNoteToDelete(null);
      onChanged?.();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to delete the note. Please try again."
      );
    } finally {
      setDeletingNote(false);
    }
  };

  return (
    <section
      aria-label="Follow-up notes"
      className="mt-6 border-t border-slate-100 pt-5"
    >
      <h3 className="text-sm font-bold text-slate-900">
        Follow-up notes ({notes.length})
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        Record calls, emails, and next steps. Each note stays with this lead and
        includes its author and timestamp.
      </p>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <form onSubmit={handleAdd} className="mt-3 space-y-2">
        <label htmlFor="lead-note" className="sr-only">
          New note
        </label>
        <textarea
          id="lead-note"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="e.g. Called on Monday, asked to call back Friday"
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || !text.trim()}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Adding..." : "Add note"}
          </button>
        </div>
      </form>

      {notes.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No notes yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {[...notes].reverse().map((note) => (
            <li
              key={note._id}
              className="rounded-xl border border-slate-100 bg-slate-50 p-3"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="whitespace-pre-wrap break-words text-sm text-slate-700">
                  {note.text}
                </p>
                <button
                  type="button"
                  onClick={() => setNoteToDelete(note)}
                  aria-label="Delete note"
                  title="Delete note"
                  className="shrink-0 rounded-lg p-1.5 text-red-600 transition hover:bg-red-50"
                >
                  <FiTrash2 aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                {note.createdBy} · {formatDateTime(note.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        isOpen={Boolean(noteToDelete)}
        title="Are you sure you want to delete this note?"
        description="This note will be permanently removed from the lead."
        confirmLabel="Delete note"
        processing={deletingNote}
        processingLabel="Deleting..."
        error={error}
        onCancel={() => {
          if (!deletingNote) {
            setError("");
            setNoteToDelete(null);
          }
        }}
        onConfirm={() => void handleDelete()}
      />
    </section>
  );
};

export default LeadNotes;