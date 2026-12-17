import { useState } from "react";
import { Link } from "react-router-dom";
import { FiCheckCircle, FiLayers, FiSend } from "react-icons/fi";

import { createPublicLead } from "../../services/leadService";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-100";

const PublicLead = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    source: "Website",
    message: "",
  });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await createPublicLead({
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
      });

      setSubmitted(true);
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

  const handleAddAnother = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      source: "Website",
      message: "",
    });
    setError("");
    setSubmitted(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
              <FiLayers size={22} aria-hidden="true" />
            </span>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">
                LeadNest
              </p>
              <p className="text-xs text-slate-500">Public lead form</p>
            </div>
          </div>
          <Link
            to="/login"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Admin sign in
          </Link>
        </div>

        {submitted ? (
          <div role="status" className="py-6 text-center">
            <FiCheckCircle
              size={48}
              aria-hidden="true"
              className="mx-auto text-emerald-600"
            />
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Lead Submitted Successfully
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Admin will review your request.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddAnother}
                className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Add another Lead
              </button>
              <Link
                to="/signup"
                className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Move back to signup page
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Create Public Lead
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Share your request and our admin team will follow up.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="public-lead-name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Full name
                </label>
                <input
                  id="public-lead-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                  disabled={submitting}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="public-lead-email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email address
                </label>
                <input
                  id="public-lead-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  maxLength={254}
                  required
                  disabled={submitting}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="public-lead-phone"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Phone (optional)
                </label>
                <input
                  id="public-lead-phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                  maxLength={30}
                  disabled={submitting}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="public-lead-source"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Source
                </label>
                <select
                  id="public-lead-source"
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
                  htmlFor="public-lead-message"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Message
                </label>
                <textarea
                  id="public-lead-message"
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
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FiSend aria-hidden="true" />
                {submitting ? "Submitting..." : "Submit public lead"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
};

export default PublicLead;
