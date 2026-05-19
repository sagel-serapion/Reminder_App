import { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { getProfileRequest, updateProfileRequest } from "../../api/user";

function ProfileIllustration() {
  return (
    <svg width="110" height="110" viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="55" cy="55" r="54" fill="#f3f4f6" stroke="#e5e7eb" strokeWidth="1.5" />
      <ellipse cx="55" cy="88" rx="28" ry="18" fill="#3b82f6" />
      <path d="M43 76 Q55 84 55 84 Q55 84 43 76Z" fill="#2563eb" />
      <path d="M67 76 Q55 84 55 84 Q55 84 67 76Z" fill="#2563eb" />
      <rect x="49" y="62" width="12" height="16" rx="6" fill="#fcd5b0" />
      <circle cx="55" cy="48" r="20" fill="#fde8c8" />
      <path d="M35 46 Q36 26 55 25 Q74 26 75 46 Q72 32 55 31 Q38 32 35 46Z" fill="#92400e" />
      <ellipse cx="47" cy="48" rx="2.5" ry="2.8" fill="#1e293b" />
      <ellipse cx="63" cy="48" rx="2.5" ry="2.8" fill="#1e293b" />
      <circle cx="48.2" cy="46.8" r="0.9" fill="white" />
      <circle cx="64.2" cy="46.8" r="0.9" fill="white" />
      <path d="M44 44 Q47 42 50 44" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d="M60 44 Q63 42 66 44" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d="M55 50 Q53 56 55 57 Q57 56 55 50Z" fill="#f4a46a" />
      <path d="M48 60 Q55 66 62 60" stroke="#e07040" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <ellipse cx="35" cy="49" rx="3.5" ry="5" fill="#fde8c8" />
      <ellipse cx="75" cy="49" rx="3.5" ry="5" fill="#fde8c8" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

// Fields that can be edited
const EDITABLE_FIELDS = ["name", "email", "age"];

// Field config: label, key, type, readOnly
const FIELD_CONFIG = [
  { label: "Email",       key: "email",       type: "email" },
  { label: "Employee ID", key: "empID",        type: "text", readOnly: true },
  { label: "Age",         key: "age",          type: "number" },
  { label: "Role",        key: "role",         type: "text", readOnly: true },
  { label: "Designation", key: "designation",  type: "text", readOnly: true },
];

export default function ProfilePage() {
  const { user } = useAuth();

  const [profile,    setProfile]    = useState(null);
  const [draft,      setDraft]      = useState(null);   // editable copy
  const [isEditing,  setIsEditing]  = useState(false);
  const [saving,     setSaving]     = useState(false);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [saveError,  setSaveError]  = useState("");

  // ── Fetch profile ──────────────────────────────────────────
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfileRequest(user?.role);
        setProfile(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user?.role]);

  // ── Enter edit mode ────────────────────────────────────────
  const handleEdit = () => {
    setSaveError("");
    setDraft({
      name:        profile?.name        ?? "",
      email:       profile?.email       ?? "",
      age:         profile?.age         ?? "",
      designation: profile?.designation ?? "",
    });
    setIsEditing(true);
  };

  // ── Cancel edit ────────────────────────────────────────────
  const handleCancel = () => {
    setDraft(null);
    setSaveError("");
    setIsEditing(false);
  };

  // ── Save changes ───────────────────────────────────────────
  const handleSave = async () => {
    setSaveError("");
    setSaving(true);
    try {
      const updated = await updateProfileRequest(draft, user?.role);
      setProfile((prev) => ({ ...prev, ...updated }));
      setIsEditing(false);
      setDraft(null);
    } catch (err) {
      setSaveError(err.response?.data?.message || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  // ── Input change handler ───────────────────────────────────
  const handleChange = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: key === "age" ? (value === "" ? "" : Number(value)) : value }));
  };

  // ── Loading state ──────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <svg className="animate-spin w-6 h-6 text-blue-500" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
        </svg>
      </div>
    );
  }

  // ── Fetch error ────────────────────────────────────────────
  if (error) {
    return (
      <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-2xl px-5 py-4 max-w-lg mx-auto">
        <svg className="w-5 h-5 text-red-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────
  return (
    <div className="flex flex-col items-center w-full">

      {/* Page header */}
      <div className="mb-6 flex flex-col items-center">
        <ProfileIllustration />
        <h1 className="text-2xl font-bold text-gray-900 mt-3">Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Your personal account details.</p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 w-full max-w-lg">

        {/* Avatar + name + edit button */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-2xl font-bold text-white uppercase shrink-0">
            {(isEditing ? draft?.name : profile?.name)?.charAt(0) || "U"}
          </div>

          {/* Name: inline input in edit mode */}
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <input
                type="text"
                value={draft.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Full name"
                className="text-lg font-semibold text-gray-900 w-full border-b-2 border-blue-400 focus:outline-none focus:border-blue-600 bg-transparent pb-0.5"
              />
            ) : (
              <p className="text-lg font-semibold text-gray-900 truncate">{profile?.name}</p>
            )}
          </div>

          {/* Edit / Cancel-Save buttons */}
          <div className="shrink-0">
            {!isEditing ? (
              <button
                onClick={handleEdit}
                className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                title="Edit profile"
              >
                <PencilIcon />
                Edit
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="text-sm text-gray-500 hover:text-gray-700 font-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 py-1.5 rounded-lg transition-colors disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
                      </svg>
                      Saving…
                    </>
                  ) : (
                    "Save"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Save error */}
        {saveError && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
            <svg className="w-4 h-4 text-red-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className="text-xs text-red-600">{saveError}</p>
          </div>
        )}

        {/* Fields */}
        <div className="space-y-1">
          {FIELD_CONFIG.map(({ label, key, type, readOnly }) => {
            const isReadOnly = readOnly || !EDITABLE_FIELDS.includes(key);
            const displayValue = profile?.[key] ?? "—";
            const draftValue   = draft?.[key]    ?? "";

            return (
              <div
                key={key}
                className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0"
              >
                <p className="text-sm text-gray-400 shrink-0 w-28">{label}</p>

                {isEditing && !isReadOnly ? (
                  <input
                    type={type}
                    value={draftValue}
                    onChange={(e) => handleChange(key, e.target.value)}
                    className="text-sm font-medium text-gray-800 text-right flex-1 border-b border-blue-300 focus:border-blue-500 focus:outline-none bg-transparent pb-0.5"
                  />
                ) : (
                  <p className={`text-sm font-medium text-right flex-1 ${isReadOnly && isEditing ? "text-gray-400" : "text-gray-800"}`}>
                    {isEditing && isReadOnly ? (draft?.[key] ?? displayValue) : displayValue}
                    {isReadOnly && isEditing && (
                      <span className="ml-1.5 text-xs text-gray-300 font-normal">(locked)</span>
                    )}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}