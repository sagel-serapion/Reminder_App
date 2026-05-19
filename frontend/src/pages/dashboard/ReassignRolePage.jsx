import { useState, useEffect } from "react";
import { getAllUsersRequest } from "../../api/user";
import { promoteUserRequest, demoteUserRequest, deleteUserRequest } from "../../api/user";

// ─── Role Badge ────────────────────────────────────────────────────────────────
function RoleBadge({ role }) {
  const isAdmin = role?.toLowerCase() === "admin";
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide border
        ${isAdmin
          ? "bg-violet-50 text-violet-700 border-violet-200"
          : "bg-slate-100 text-slate-500 border-slate-200"
        }`}
    >
      {isAdmin ? (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z" />
        </svg>
      ) : (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
        </svg>
      )}
      {isAdmin ? "Admin" : "User"}
    </span>
  );
}

// ─── Avatar ────────────────────────────────────────────────────────────────────
function Avatar({ name }) {
  const initials = name
    ? name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "?";
  const colors = [
    "from-violet-400 to-purple-500",
    "from-sky-400 to-blue-500",
    "from-emerald-400 to-teal-500",
    "from-rose-400 to-pink-500",
    "from-amber-400 to-orange-500",
    "from-indigo-400 to-blue-600",
  ];
  const idx = name ? name.charCodeAt(0) % colors.length : 0;
  return (
    <div
      className={`w-9 h-9 rounded-xl bg-gradient-to-br ${colors[idx]} flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0`}
    >
      {initials}
    </div>
  );
}

// ─── Skeleton Row ──────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="border-b border-gray-100">
      {[40, 160, 180, 80, 140].map((w, i) => (
        <td key={i} className="px-5 py-4">
          <div
            className="h-4 bg-gray-100 rounded-lg animate-pulse"
            style={{ width: w }}
          />
        </td>
      ))}
    </tr>
  );
}

// ─── Action Buttons ────────────────────────────────────────────────────────────
function RoleActions({ user, onAction, onDelete, loadingId }) {
  const isAdmin = user.role?.toUpperCase() === "ADMIN";
  const isBusy = loadingId === user.empID;

  return (
    <div className="flex items-center gap-2">
      {/* Promote */}
      <button
        onClick={() => onAction(user.empID, "promote")}
        disabled={isAdmin || isBusy}
        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors
          bg-violet-50 text-violet-700 border-violet-200
          hover:bg-violet-100
          disabled:opacity-35 disabled:cursor-not-allowed"
      >
        {isBusy && !isAdmin ? (
          <svg className="animate-spin" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
        ) : (
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z" />
          </svg>
        )}
        Promote
      </button>

      {/* Demote */}
      <button
        onClick={() => onAction(user.empID, "demote")}
        disabled={!isAdmin || isBusy}
        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors
          bg-slate-100 text-slate-600 border-slate-200
          hover:bg-slate-200
          disabled:opacity-35 disabled:cursor-not-allowed"
      >
        {isBusy && isAdmin ? (
          <svg className="animate-spin" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
        ) : (
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
          </svg>
        )}
        Demote
      </button>

      {/* Delete */}
      <button
        onClick={() => onDelete(user)}
        disabled={isBusy}
        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors
          bg-red-50 text-red-700 border-red-200
          hover:bg-red-100
          disabled:opacity-35 disabled:cursor-not-allowed"
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14H6L5 6" />
          <path d="M10 11v6M14 11v6" />
          <path d="M9 6V4h6v2" />
        </svg>
        Delete
      </button>
    </div>
  );
}

// ─── Delete Confirm Modal ──────────────────────────────────────────────────────
function DeleteModal({ user, onConfirm, onCancel }) {
  if (!user) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6 w-80">
        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center mb-4">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#991b1b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
        </div>
        <p className="font-semibold text-gray-900 mb-1">Delete {user.name}?</p>
        <p className="text-sm text-gray-400 mb-5">
          Employee ID{" "}
          <span className="font-medium text-gray-600">{user.empID}</span> will
          be permanently removed. This cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ message, type }) {
  if (!message) return null;
  return (
    <div
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium shadow-lg border transition-all
        ${
          type === "success"
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : "bg-red-50 text-red-600 border-red-200"
        }`}
    >
      {type === "success" ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      )}
      {message}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function ReAssignRolePage() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadingId, setLoadingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const PAGE_SIZE = 10;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getAllUsersRequest(page, PAGE_SIZE);
        if (!cancelled) {
          setUsers(data.content ?? []);
          setTotalPages(data.page?.totalPages ?? 1);
          setTotalElements(data.page?.totalElements ?? 0);
        }
      } catch (err) {
        if (!cancelled)
          setError("Failed to load users. " + (err.response?.status ?? ""));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [page]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "success" }), 3000);
  };

  // ── Promote / Demote ──
  const handleAction = async (empID, action) => {
    setLoadingId(empID);
    try {
      if (action === "promote") {
        await promoteUserRequest(empID);
      } else {
        await demoteUserRequest(empID);
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.empID === empID
            ? { ...u, role: action === "promote" ? "ADMIN" : "USER" }
            : u
        )
      );
      showToast(
        action === "promote"
          ? `User ${empID} promoted to Admin.`
          : `User ${empID} demoted to User.`,
        "success"
      );
    } catch (err) {
      showToast(err.response?.data ?? `Failed to ${action} user.`, "error");
    } finally {
      setLoadingId(null);
    }
  };

  // ── Delete ──
  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { empID, name } = deleteTarget;
    setDeleteTarget(null);
    setLoadingId(empID);
    try {
      await deleteUserRequest(empID);
      setUsers((prev) => prev.filter((u) => u.empID !== empID));
      setTotalElements((n) => n - 1);
      showToast(`${name} has been deleted.`, "success");
    } catch (err) {
      showToast(err.response?.data ?? "Failed to delete user.", "error");
    } finally {
      setLoadingId(null);
    }
  };

  const start = page * PAGE_SIZE + 1;
  const end = Math.min(start + PAGE_SIZE - 1, totalElements);

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .page-in { animation: fadeUp 0.35s ease forwards; }
      `}</style>

      <div className="flex flex-col w-full max-w-5xl mx-auto py-6 px-2 page-in">

        {/* Header */}
        <div className="flex items-end justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              User Management
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">
              All registered users in your organisation.
            </p>
          </div>
          {totalElements > 0 && (
            <span className="text-xs text-gray-400 font-medium bg-gray-100 px-3 py-1.5 rounded-xl">
              {totalElements} users
            </span>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </div>
        )}

        {/* Table Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70">
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider w-12">
                    #
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: PAGE_SIZE }).map((_, i) => (
                    <SkeletonRow key={i} />
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-gray-300">
                        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <circle cx="12" cy="8" r="4" />
                          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                        </svg>
                        <span className="text-sm font-medium">No users found</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  users.map((user, i) => {
                    const id = user.empID ?? i;
                    return (
                      <tr
                        key={`user-${id}`}
                        className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                      >
                        <td className="px-5 py-4 text-xs text-gray-300 font-medium">
                          {start + i}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar name={user.name} />
                            <div>
                              <p className="font-semibold text-gray-800 leading-tight">
                                {user.name}
                              </p>
                              <p className="text-xs text-gray-400">ID: {id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-gray-500">{user.email}</td>
                        <td className="px-5 py-4">
                          <RoleBadge role={user.role} />
                        </td>
                        <td className="px-5 py-4">
                          <RoleActions
                            user={user}
                            onAction={handleAction}
                            onDelete={setDeleteTarget}
                            loadingId={loadingId}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && totalPages > 0 && (
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-gray-100 bg-gray-50/50">
              <span className="text-xs text-gray-400">
                {totalElements > 0 ? `Showing ${start}–${end} of ${totalElements}` : ""}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>

                {Array.from({ length: totalPages }).map((_, i) => {
                  const delta = Math.abs(i - page);
                  if (
                    totalPages <= 7 ||
                    delta <= 1 ||
                    i === 0 ||
                    i === totalPages - 1
                  ) {
                    return (
                      <button
                        key={i}
                        onClick={() => setPage(i)}
                        className={`w-8 h-8 flex items-center justify-center rounded-xl text-xs font-semibold transition-all
                          ${
                            page === i
                              ? "bg-gray-900 text-white shadow-sm"
                              : "text-gray-500 hover:bg-gray-100 border border-gray-200"
                          }`}
                      >
                        {i + 1}
                      </button>
                    );
                  }
                  if (delta === 2)
                    return (
                      <span
                        key={`ellipsis-${i}`}
                        className="text-gray-300 text-xs px-0.5"
                      >
                        …
                      </span>
                    );
                  return null;
                })}

                <button
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteModal
        user={deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Toast Notification */}
      <Toast message={toast.message} type={toast.type} />
    </>
  );
}