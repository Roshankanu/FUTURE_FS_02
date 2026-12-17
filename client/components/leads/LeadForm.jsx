import { useState } from "react";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  message: "",
  source: "Website",
  status: "new",
  followUpDate: "",
};

const formFromLead = (lead) => ({
  ...initialForm,
  name: lead?.name ?? initialForm.name,
  email: lead?.email ?? initialForm.email,
  phone: lead?.phone ?? initialForm.phone,
  message: lead?.message ?? initialForm.message,
  source: lead?.source ?? initialForm.source,
  status: lead?.status ?? initialForm.status,
  followUpDate: lead?.followUpDate
    ? String(lead.followUpDate).slice(0, 10)
    : "",
});

const LeadForm = ({
  initialData,
  onSubmit,
  onCancel,
  submitting,
}) => {
  const [formData, setFormData] = useState(() => formFromLead(initialData));
  const isEditing = Boolean(initialData?._id);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...formData, followUpDate: formData.followUpDate || null });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      <div>
        <label htmlFor="lead-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Full Name
        </label>

        <input
          type="text"
          id="lead-name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          placeholder="Enter customer name"
        />
      </div>

      <div>
        <label htmlFor="lead-email" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Email Address
        </label>

        <input
          type="email"
          id="lead-email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          autoComplete="email"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          placeholder="customer@example.com"
        />
      </div>

      <div>
        <label htmlFor="lead-phone" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Phone Number
        </label>

        <input
          type="tel"
          id="lead-phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          autoComplete="tel"
          maxLength={30}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          placeholder="Enter phone number"
        />
      </div>

      <div>
        <label htmlFor="lead-source" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Lead Source
        </label>

        <select
          name="source"
          id="lead-source"
          value={formData.source}
          onChange={handleChange}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
        >
          <option value="Website">Website</option>
          <option value="Social Media">Social Media</option>
          <option value="Referral">Referral</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {isEditing && (
        <div>
          <label htmlFor="lead-status" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Lead Status
          </label>

          <select
            name="status"
            id="lead-status"
            value={formData.status}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="converted">Converted</option>
          </select>
        </div>
      )}

      <div>
        <label htmlFor="lead-followup" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Follow-up Date
        </label>

        <input
          type="date"
          id="lead-followup"
          name="followUpDate"
          value={formData.followUpDate}
          onChange={handleChange}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
        />
      </div>

      <div>
        <label htmlFor="lead-message" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Message
        </label>

        <textarea
          name="message"
          id="lead-message"
          value={formData.message}
          onChange={handleChange}
          required
          rows={4}
          maxLength={2000}
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          placeholder="Enter customer message"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Saving..."
            : isEditing
              ? "Update Lead"
              : "Create Lead"}
        </button>
      </div>

    </form>
  );
};

export default LeadForm;