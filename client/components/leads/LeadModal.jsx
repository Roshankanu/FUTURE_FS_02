import { useEffect } from "react";
import { FiX } from "react-icons/fi";

import LeadForm from "./LeadForm";
import LeadNotes from "./LeadNotes";

const LeadModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  submitting,
  onNotesChanged,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-modal-title"
        className="my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
      >

        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
              Lead details
            </p>
            <h2 id="lead-modal-title" className="mt-1 text-xl font-bold text-slate-900">
            {initialData ? "Edit Lead" : "Add New Lead"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close lead form"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <FiX size={20} />
          </button>
        </div>

        <LeadForm
          initialData={initialData}
          onSubmit={onSubmit}
          onCancel={onClose}
          submitting={submitting}
        />

        {initialData?._id && (
          <LeadNotes lead={initialData} onChanged={onNotesChanged} />
        )}

      </div>
    </div>
  );
};

export default LeadModal;