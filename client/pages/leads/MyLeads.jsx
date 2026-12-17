import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiLayers, FiLogOut, FiSend } from "react-icons/fi";

import { useAuth } from "../../hooks/useAuth";
import { createLead, getMyLeads } from "../../services/leadService";
import StatusBadge from "../../components/leads/StatusBadge";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60";

const statusHint = {
  new: "Admin received your request.",
  contacted: "Our team has contacted you.",
  converted: "You are now a client. Thank you!",
};

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

const MyLeads = () => {
  const navigate = useNavigate();
  const { account, logout } = useAuth();

  const [formData, setFormData] = useState({
    name: account?.name ?? "",
    email: account?.email ?? "",
    phone: "",
    message: "",
    source: "Website",
  });
  const [leads, setLeads] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadLeads = async () => {
      try {
        const response = await getMyLeads();
        if (active) setLeads(response.data ?? []);
      } catch {
        if (active) {
          setError("Unable to load your leads. Please refresh the page.");
        }
      } finally {
        if (active) setLoadingLeads(false);
      }
    };

    loadLeads();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await createLead({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
        source: formData.source,
      });

      setSuccess("Admin received your request. We will get back to you soon.");
      setFormData((previous) => ({
        ...previous,
        phone: "",
        message: "",
        source: "Website",
      }));
      setRefreshKey((previous) => previous + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.errors?.[0]?.message ||
          requestError.response?.data?.message ||
          "Unable to submit your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <FiLayers size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">
                LeadNest
              </p>
              <p className="text-xs text-slate-500">
                Signed in as {account?.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <FiLogOut aria-hidden="true" />
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-5">
        <section
          aria-labelledby="submit-lead-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2"
        >
          <h1
            id="submit-lead-heading"
            className="text-lg font-bold text-slate-900"
          >
            Submit a new request
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tell us what you need and our team will follow up.
          </p>

          {success && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700"
            >
              {success}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="lead-name"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Name
              </label>
              <input
                id="lead-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                maxLength={100}
                required
                disabled={submitting}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="lead-email"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Email
              </label>
              <input
                id="lead-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={submitting}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="lead-phone"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Phone (optional)
              </label>
              <input
                id="lead-phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                maxLength={30}
                disabled={submitting}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="lead-source"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Source
              </label>
              <select
                id="lead-source"
                name="source"
                value={formData.source}
                onChange={handleChange}
                disabled={submitting}
                className={inputClass}
              >
                <option value="Website">Website</option>
                <option value="Social Media">Social Media</option>
                <option value="Referral">Referral</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="lead-message"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Message
              </label>
              <textarea
                id="lead-message"
                name="message"
                rows={4}
                value={formData.message}
                onChange={handleChange}
                maxLength={2000}
                required
                disabled={submitting}
                placeholder="Describe what you are looking for"
                className={`${inputClass} resize-y`}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiSend aria-hidden="true" />
              {submitting ? "Submitting..." : "Submit request"}
            </button>
          </form>
        </section>

        <section
          aria-labelledby="my-leads-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-3"
        >
          <h2 id="my-leads-heading" className="text-lg font-bold text-slate-900">
            My requests ({leads.length})
          </h2>

          {loadingLeads ? (
            <p className="mt-4 text-sm text-slate-500">Loading...</p>
          ) : leads.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              You haven&apos;t submitted any requests yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {leads.map((lead) => (
                <li
                  key={lead._id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-400">
                      Submitted {formatDate(lead.createdAt)}
                    </p>
                    <StatusBadge status={lead.status} />
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700">
                    {lead.message}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Source: {lead.source || "Website"}
                  </p>
                  <p className="mt-2 text-xs font-medium text-slate-500">
                    {statusHint[lead.status]}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
};

export default MyLeads;