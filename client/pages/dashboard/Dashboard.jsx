import { useEffect, useState } from "react";

import {
  FiUsers,
  FiUserPlus,
  FiPhone,
  FiCheckCircle,
  FiRefreshCw,
  FiTrendingUp,
  FiClock,
} from "react-icons/fi";

import StatCard from "./StatCard";
import LeadCharts from "./LeadCharts";
import { getDashboardStats } from "../../services/dashboardService";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadStats = async () => {
      try {
        const data = await getDashboardStats();
        if (active) setStats(data);
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load dashboard statistics."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadStats();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const handleRefresh = () => {
    setError("");
    setLoading(true);
    setRefreshKey((previous) => previous + 1);
  };

  return (
    <div className="space-y-6">

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <FiRefreshCw />
          Refresh
        </button>

      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 font-semibold underline disabled:opacity-60"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
            Try again
          </button>
        </div>
      )}

      {/* Statistics cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

        <StatCard
          title="Total Leads"
          value={loading ? "..." : stats?.total ?? "—"}
          icon={<FiUsers size={24} />}
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="New Leads"
          value={loading ? "..." : stats?.new ?? "—"}
          icon={<FiUserPlus size={24} />}
          color="bg-purple-100 text-purple-600"
        />

        <StatCard
          title="Contacted Leads"
          value={loading ? "..." : stats?.contacted ?? "—"}
          icon={<FiPhone size={24} />}
          color="bg-amber-100 text-amber-600"
        />

        <StatCard
          title="Converted Leads"
          value={loading ? "..." : stats?.converted ?? "—"}
          icon={<FiCheckCircle size={24} />}
          color="bg-emerald-100 text-emerald-600"
        />

        <StatCard
          title="Conversion Rate"
          value={
            loading
              ? "..."
              : stats?.conversionRate != null
                ? `${stats.conversionRate}%`
                : "—"
          }
          icon={<FiTrendingUp size={24} />}
          color="bg-teal-100 text-teal-600"
        />

        <StatCard
          title="Overdue Follow-ups"
          value={loading ? "..." : stats?.overdueFollowUps ?? "—"}
          icon={<FiClock size={24} />}
          color="bg-red-100 text-red-600"
        />

      </div>

      {/* Charts */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Loading dashboard charts...
        </div>
      ) : stats ? (
        <LeadCharts
          statusData={stats.statusData || []}
          sourceData={stats.sourceData || []}
        />
      ) : null}

    </div>
  );
};

export default Dashboard;