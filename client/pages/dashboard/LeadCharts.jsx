
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const COLORS = ["#3B82F6", "#F59E0B", "#10B981"];

const LeadCharts = ({ statusData = [], sourceData = [] }) => {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

      {/* Leads by Status */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/40">

        <h3 className="mb-4 text-base font-semibold text-slate-800">
          Leads by Status
        </h3>

        <div className="h-72">
          {statusData.length === 0 ||
          statusData.every((item) => item.value === 0) ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              No lead data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Leads by Source */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/40">

        <h3 className="mb-4 text-base font-semibold text-slate-800">
          Leads by Source
        </h3>

        <div className="h-72">
          {sourceData.length === 0 ||
          sourceData.every((item) => item.leads === 0) ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              No lead data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />

                <Bar
                  dataKey="leads"
                  fill="#3B82F6"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

    </div>
  );
};

export default LeadCharts;
