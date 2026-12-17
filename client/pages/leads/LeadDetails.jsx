import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiSave } from "react-icons/fi";

import LeadNotes from "../../components/leads/LeadNotes";
import StatusBadge from "../../components/leads/StatusBadge";
import { getLeadById, updateLead } from "../../services/leadService";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60";
const redirectDelay = 4000;

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

const LeadDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [formData, setFormData] = useState({
    status: "new",
    followUpDate: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    let active = true;

    const loadLead = async () => {
      try {
        const response = await getLeadById(id);
        if (!active) return;

        const loadedLead = response.data;
        setLead(loadedLead);
        setFormData({
          status: loadedLead.status ?? "new",
          followUpDate: loadedLead.followUpDate
            ? String(loadedLead.followUpDate).slice(0, 10)
            : "",
        });
        setError("");
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load this lead. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadLead();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!saveMessage) return undefined;

    const timeoutId = window.setTimeout(() => {
      navigate("/leads", { replace: true });
    }, redirectDelay);

    return () => window.clearTimeout(timeoutId);
  }, [navigate, saveMessage]);

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
    setSaveMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      await updateLead(id, {
        status: formData.status,
        followUpDate: formData.followUpDate || null,
      });
      setSaveMessage("Lead request reviewed successfully");
    } catch (requestError) {
      setError(
        requestError.response?.data?.errors?.[0]?.message ||
          requestError.response?.data?.message ||
          "Unable to update this lead. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
            Lead management
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Lead details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review the request and update its status or follow-up date.
          </p>
        </div>
        <Link
          to="/leads"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <FiArrowLeft aria-hidden="true" />
          Back to leads
        </Link>
      </div>

      {loading ? (
        <p role="status" className="text-sm text-slate-500">
          Loading lead details...
        </p>
      ) : error && !lead ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : (
        <>
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-5">
            <section
              aria-labelledby="lead-contact-heading"
              className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-3"
            >
              <div>
                <h3
                  id="lead-contact-heading"
                  className="text-lg font-bold text-slate-900"
                >
                  Submitted details
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Lead information is read-only.
                </p>
              </div>

              <dl className="grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Full name
                  </dt>
                  <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {lead.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Email</dt>
                  <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {lead.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Phone</dt>
                  <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {lead.phone || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Source</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-800">
                    {lead.source || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Submitted
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-800">
                    {formatDate(lead.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Current status
                  </dt>
                  <dd className="mt-1">
                    <StatusBadge status={lead.status} />
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-slate-500">
                    Request message
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-800">
                    {lead.message}
                  </dd>
                </div>
              </dl>
            </section>

            <section
              aria-labelledby="lead-followup-heading"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2"
            >
              <h3
                id="lead-followup-heading"
                className="text-lg font-bold text-slate-900"
              >
                Update lead
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Only status and follow-up date can be changed here.
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {saveMessage && (
                  <p
                    role="status"
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
                  >
                    {saveMessage}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="lead-detail-status"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    Lead status
                  </label>
                  <select
                    id="lead-detail-status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    disabled={saving || Boolean(saveMessage)}
                    className={inputClass}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="converted">Converted</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lead-detail-followup"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    Follow-up date
                  </label>
                  <input
                    type="date"
                    id="lead-detail-followup"
                    name="followUpDate"
                    value={formData.followUpDate}
                    onChange={handleChange}
                    disabled={saving || Boolean(saveMessage)}
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving || Boolean(saveMessage)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FiSave aria-hidden="true" />
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </form>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5">
              <LeadNotes lead={lead} />
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default LeadDetails;
