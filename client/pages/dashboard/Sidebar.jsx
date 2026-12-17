import { NavLink, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiLayers,
  FiLogOut,
  FiPlus,
  FiUsers,
} from "react-icons/fi";

import { useAuth } from "../../hooks/useAuth";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: FiGrid },
  { name: "Leads", path: "/leads", icon: FiUsers },
];

const Sidebar = ({ isOpen, onNavigate }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onNavigate();
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex h-screen w-72 shrink-0 flex-col bg-slate-950 text-white shadow-2xl transition-transform duration-300 md:sticky md:top-0 md:translate-x-0 md:shadow-none ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-950/40">
          <FiLayers size={21} />
        </span>
        <span>
          <span className="block text-lg font-bold tracking-tight">LeadNest</span>
          <span className="block text-xs text-slate-400">CRM workspace</span>
        </span>
      </div>

      <nav aria-label="Main navigation" className="flex-1 px-4 py-7">
        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
          Workspace
        </p>
        <div className="space-y-1.5">
          {menuItems.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              {name}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="px-4 pb-4">
        <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
          Quick action
        </p>
        <button
          type="button"
          onClick={() => {
            onNavigate();
            navigate("/leads/new");
          }}
          className="flex w-full items-center gap-3 rounded-xl border border-blue-400/20 bg-blue-500/10 px-3.5 py-3 text-sm font-semibold text-blue-200 transition hover:bg-blue-500/20 hover:text-white"
        >
          <FiPlus size={18} aria-hidden="true" />
          Add Lead
        </button>
      </div>

      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <FiLogOut size={18} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
