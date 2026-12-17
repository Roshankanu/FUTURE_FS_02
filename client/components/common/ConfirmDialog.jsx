import { useEffect } from "react";
import { createPortal } from "react-dom";
import { FiTrash2, FiX } from "react-icons/fi";

const ConfirmDialog = ({
  isOpen,
  title,
  description,
  confirmLabel = "Delete",
  processingLabel = "Deleting...",
  processing = false,
  error = "",
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !processing) onCancel();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onCancel, processing]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!processing) onConfirm();
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-description"
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <FiTrash2 size={20} aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={processing}
            aria-label="Close confirmation"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <FiX size={18} aria-hidden="true" />
          </button>
        </div>

        <h2
          id="confirm-delete-title"
          className="mt-5 text-lg font-bold text-slate-900"
        >
          {title}
        </h2>
        <p
          id="confirm-delete-description"
          className="mt-2 text-sm leading-6 text-slate-600"
        >
          {description}
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={processing}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={processing}
            className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {processing ? processingLabel : confirmLabel}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};

export default ConfirmDialog;
