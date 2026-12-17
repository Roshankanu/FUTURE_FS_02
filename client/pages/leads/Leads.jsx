import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiEdit2,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";

import {
  createLead,
  deleteLead,
  getLeads,
} from "../../services/leadService";
import LeadModal from "../../components/leads/LeadModal";
import StatusBadge from "../../components/leads/StatusBadge";
import ConfirmDialog from "../../components/common/ConfirmDialog";

const PAGE_SIZE = 10;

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

const isOverdue = (lead) => {
  if (!lead.followUpDate || lead.status === "converted") return false;

  const due = new Date(lead.followUpDate);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  return !Number.isNaN(due.getTime()) && due < startOfToday;
};

const Leads = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isCreateLeadRoute = location.pathname === "/leads/new";
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState(null);
  const [deletingLead, setDeletingLead] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    source: "",
  });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  const requestLeads = useCallback(async () => {
    const response = await getLeads({
      ...filters,
      page,
      limit: PAGE_SIZE,
      sortBy: "createdAt",
      order: "desc",
    });

    if (!Array.isArray(response.data) || !response.pagination) {
      throw new Error("The server returned an unexpected leads response.");
    }

    return response;
  }, [filters, page]);

  const applyLeadsResponse = useCallback((response) => {
    const pages = Math.max(1, Number(response.pagination.totalPages) || 1);
    setPagination({
      total: Number(response.pagination.totalLeads) || 0,
      pages,
    });

    if (page > pages) {
      setPage(pages);
      setLeads([]);
      return;
    }

    setLeads(response.data);
  }, [page]);

  const fetchLeads = useCallback(async () => {
    try {
      const response = await requestLeads();
      applyLeadsResponse(response);
      setLoadError("");
    } catch (requestError) {
      setLoadError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to load leads. Please try again."
      );
      setLeads([]);
    } finally {
      setLoading(false);
    }
  }, [applyLeadsResponse, requestLeads]);

  useEffect(() => {
    let active = true;

    const loadLeads = async () => {
      try {
        const response = await requestLeads();
        if (!active) return;
        applyLeadsResponse(response);
        setLoadError("");
      } catch (requestError) {
        if (!active) return;
        setLoadError(
          requestError.response?.data?.message ||
            requestError.message ||
            "Unable to load leads. Please try again."
        );
        setLeads([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadLeads();
    return () => {
      active = false;
    };
  }, [applyLeadsResponse, requestLeads]);

  const handleFilterSubmit = (event) => {
    event.preventDefault();
    setLoading(true);
    setLoadError("");
    setPage(1);
    setFilters((previous) => ({
      ...previous,
      search: searchInput.trim(),
    }));
  };

  const handleFilterChange = (event) => {
    setLoading(true);
    setLoadError("");
    setPage(1);
    setFilters((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleResetFilters = () => {
    setLoading(true);
    setLoadError("");
    setSearchInput("");
    setPage(1);
    setFilters({ search: "", status: "", source: "" });
  };

  const openCreateModal = () => {
    setIsModalOpen(true);
  };

  const openLeadDetails = (lead) => {
    navigate(`/leads/${lead._id}`);
  };

  const closeModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    if (isCreateLeadRoute) {
      navigate("/leads", { replace: true });
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    setLoadError("");
    void fetchLeads();
  };

  const handleSaveLead = async (formData) => {
    try {
      setSubmitting(true);
      setActionError("");

      await createLead(formData);

      setIsModalOpen(false);
      if (isCreateLeadRoute) {
        navigate("/leads", { replace: true });
      }
      setLoading(true);
      setLoadError("");
      await fetchLeads();
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.message ||
          "Unable to save the lead. Please check the form and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteLead = async () => {
    if (!leadToDelete) return;

    try {
      setActionError("");
      setDeletingLead(true);
      await deleteLead(leadToDelete._id);
      setLeadToDelete(null);
      setLoading(true);
      setLoadError("");
      await fetchLeads();
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.message ||
          "Unable to delete the lead. Please try again."
      );
    } finally {
      setDeletingLead(false);
    }
  };

  const hasFilters = Boolean(filters.search || filters.status || filters.source);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Lead Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track all client inquiries.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <FiPlus size={18} aria-hidden="true" />
          Add lead
        </button>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center"
        >
          <p>{actionError}</p>
          <button
            type="button"
            onClick={() => setActionError("")}
            className="shrink-0 font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <section
        aria-label="Search and filter leads"
        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-200/40 sm:p-5"
      >
        <form
          onSubmit={handleFilterSubmit}
          className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1.5fr)_minmax(150px,1fr)_minmax(170px,1fr)_auto]"
        >
          <div>
            <label
              htmlFor="lead-search"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Search
            </label>
            <div className="relative">
              <FiSearch
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="lead-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Name, email, or phone"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="lead-status-filter"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Status
            </label>
            <select
              id="lead-status-filter"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            >
              <option value="">All statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="converted">Converted</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="lead-source-filter"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Source
            </label>
            <select
              id="lead-source-filter"
              name="source"
              value={filters.source}
              onChange={handleFilterChange}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            >
              <option value="">All sources</option>
              <option value="Website">Website</option>
              <option value="Social Media">Social media</option>
              <option value="Referral">Referral</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="flex gap-2 sm:col-span-2 xl:col-span-1">
            <button
              type="submit"
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 xl:flex-none"
            >
              <FiSearch size={16} aria-hidden="true" />
              Search
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!searchInput && !hasFilters}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiRefreshCw size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </form>
      </section>

      {loadError && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center"
        >
          <p>{loadError}</p>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex shrink-0 items-center gap-2 font-semibold underline disabled:opacity-60"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
            Try again
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/40">
        <div className="flex flex-col justify-between gap-1 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <div>
            <h3 className="font-bold text-slate-900">All leads</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {pagination.total} {pagination.total === 1 ? "record" : "records"}
            </p>
          </div>
          {loading && (
            <p className="text-xs font-medium text-blue-600" aria-live="polite">
              Updating list…
            </p>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <caption className="sr-only">Customer leads and their status</caption>
            <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-semibold">Customer</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Phone</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Source</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Created</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Follow-up</th>
                <th scope="col" className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-slate-500">
                    <span className="inline-flex items-center gap-2">
                      <FiRefreshCw className="animate-spin" aria-hidden="true" />
                      Loading leads…
                    </span>
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-slate-500">
                    Lead records could not be loaded.
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <p className="font-semibold text-slate-700">
                      {hasFilters ? "No matching leads" : "No leads yet"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {hasFilters
                        ? "Try changing the search or filters."
                        : "Add a lead to start building your pipeline."}
                    </p>
                    {hasFilters && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead._id} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{lead.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{lead.email}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {lead.phone || "—"}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {lead.source || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={lead.status} />
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {formatDate(lead.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <p
                        className={
                          isOverdue(lead)
                            ? "font-semibold text-red-600"
                            : "text-slate-600"
                        }
                      >
                        {formatDate(lead.followUpDate)}
                        {isOverdue(lead) && " (overdue)"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {(lead.notes?.length ?? 0)}{" "}
                        {lead.notes?.length === 1 ? "note" : "notes"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openLeadDetails(lead)}
                          aria-label={`View and edit ${lead.name}`}
                          title="View and edit lead"
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <FiEdit2 aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setLeadToDelete(lead)}
                          aria-label={`Delete ${lead.name}`}
                          title="Delete lead"
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <FiTrash2 aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:px-5">
          <p className="text-sm text-slate-500" aria-live="polite">
            Page {page} of {pagination.pages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => {
                setLoading(true);
                setLoadError("");
                setPage((previous) => previous - 1);
              }}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.pages || loading}
              onClick={() => {
                setLoading(true);
                setLoadError("");
                setPage((previous) => previous + 1);
              }}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      <LeadModal
        isOpen={isModalOpen || isCreateLeadRoute}
        onClose={closeModal}
        onSubmit={handleSaveLead}
        submitting={submitting}
        onNotesChanged={fetchLeads}
      />

      <ConfirmDialog
        isOpen={Boolean(leadToDelete)}
        title="Are you sure you want to delete the lead?"
        description={
          leadToDelete
            ? `The lead for ${leadToDelete.name} will be permanently deleted.`
            : "This lead will be permanently deleted."
        }
        confirmLabel="Delete lead"
        processing={deletingLead}
        processingLabel="Deleting..."
        error={actionError}
        onCancel={() => {
          if (!deletingLead) {
            setActionError("");
            setLeadToDelete(null);
          }
        }}
        onConfirm={() => void handleDeleteLead()}
      />
    </div>
  );
};

export default Leads;