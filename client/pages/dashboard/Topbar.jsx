import { useEffect, useRef, useState } from "react";
import { FiMenu, FiTrash2, FiX } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { deleteAdminAccount } from "../../services/authService";
import ConfirmDialog from "../../components/common/ConfirmDialog";

const Topbar = ({ onMenuClick }) => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [isDeleting, setDeleting] = useState(false);
  const [isDeleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const profileRef = useRef(null);
  const title = pathname.startsWith("/leads") ? "Leads" : "Dashboard";
  const displayName = admin?.name || "Administrator";
  const subtitle =
    title === "Dashboard"
      ? `Welcome back, ${displayName}`
      : null;
  const initial = displayName.charAt(0).toUpperCase();

  const handleDeleteAdmin = async () => {
    setDeleteError("");
    setDeleting(true);

    try {
      await deleteAdminAccount();
      logout();
      navigate("/login", {
        replace: true,
        state: {
          message:
            "Administrator account deleted. A new admin can now sign up.",
          role: "admin",
        },
      });
    } catch (requestError) {
      setDeleteError(
        requestError.response?.data?.message ||
          "Unable to delete the administrator account. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  const openDeleteConfirm = () => {
    setDeleteError("");
    setProfileOpen(false);
    setDeleteConfirmOpen(true);
  };

  useEffect(() => {
    if (!isProfileOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!profileRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileOpen]);

  return (
    <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation menu"
          onClick={onMenuClick}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 md:hidden"
        >
          <FiMenu size={19} />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-xs text-slate-500 sm:text-sm">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div ref={profileRef} className="relative ml-3 shrink-0">
        <button
          type="button"
          aria-label={`Open administrative profile for ${displayName}`}
          aria-haspopup="dialog"
          aria-expanded={isProfileOpen}
          aria-controls="admin-profile-panel"
          onClick={() => setProfileOpen((previous) => !previous)}
          className="flex items-center gap-3 rounded-xl p-1.5 text-left transition hover:bg-slate-50 focus-visible:outline-blue-500"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 ring-4 ring-blue-50">
            {initial}
          </span>
          <span className="hidden min-w-0 sm:block">
            <span className="block max-w-40 truncate text-sm font-semibold text-slate-800">
              {displayName}
            </span>
            <span className="block text-xs text-slate-500">Administrator</span>
          </span>
        </button>

        <section
          id="admin-profile-panel"
          role="dialog"
          aria-label="Administrative profile"
          hidden={!isProfileOpen}
          className="absolute right-0 top-full z-50 mt-3 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10"
        >
          <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                Account
              </p>
              <h2 className="mt-1 text-base font-bold text-slate-900">
                Administrative profile
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close administrative profile"
              onClick={() => setProfileOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <FiX size={18} />
            </button>
          </div>

          <dl className="space-y-4 px-5 py-4">
            <div>
              <dt className="text-xs font-medium text-slate-500">Name</dt>
              <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
                {admin?.name || "Not provided"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Email</dt>
              <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
                {admin?.email || "Not provided"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Role</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">
                {admin?.role === "admin"
                  ? "Administrator"
                  : admin?.role || "Not assigned"}
              </dd>
            </div>
          </dl>

          <div className="border-t border-slate-100 px-5 py-4">
            {deleteError && (
              <p
                role="alert"
                className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {deleteError}
              </p>
            )}
            <button
              type="button"
              onClick={openDeleteConfirm}
              disabled={isDeleting}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiTrash2 aria-hidden="true" />
              {isDeleting ? "Deleting account..." : "Delete administrator"}
            </button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        title="Are you sure you want to delete the administrator?"
        description="This action cannot be undone. After deletion, another administrator can sign up using the configured invite code."
        confirmLabel="Delete administrator"
        processing={isDeleting}
        processingLabel="Deleting..."
        error={deleteError}
        onCancel={() => setDeleteConfirmOpen(false)}
        onConfirm={() => void handleDeleteAdmin()}
      />
    </header>
  );
};

export default Topbar;
