import { useState, useRef, useEffect, useCallback } from "react";
import { sendAnnouncementRequest, searchByEmail } from "../../api/user";

function MegaphoneIllustration() {
  return (
    <svg width="120" height="100" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="52" cy="96" rx="28" ry="4" fill="#00000010" />
      <rect x="28" y="68" width="10" height="22" rx="5" fill="#2a2a2a" />
      <rect x="29.5" y="69" width="4" height="8" rx="2" fill="#444" />
      <path d="M38 42 L78 18 L78 76 L38 62 Z" fill="#e0e0e0" />
      <path d="M38 42 L78 18 L78 46 L38 52 Z" fill="#ececec" />
      <ellipse cx="78" cy="47" rx="14" ry="29" fill="#e02020" />
      <ellipse cx="78" cy="47" rx="10" ry="23" fill="#c01010" />
      <ellipse cx="78" cy="47" rx="6" ry="17" fill="#a00000" />
      <ellipse cx="78" cy="18" rx="14" ry="4.5" fill="#f03030" />
      <ellipse cx="38" cy="52" rx="6" ry="11" fill="#cc0000" />
      <ellipse cx="38" cy="52" rx="4" ry="8" fill="#b00000" />
      <line x1="46" y1="40" x2="46" y2="60" stroke="#c8c8c8" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="54" y1="34" x2="54" y2="64" stroke="#c8c8c8" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="62" y1="27" x2="62" y2="69" stroke="#c8c8c8" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M94 12 L89 24 L94 24 L89 36" stroke="#f5c800" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M104 30 L99 42 L104 42 L99 54" stroke="#f5c800" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M96 55 L91 65 L96 65 L91 75" stroke="#f5c800" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

function Avatar({ email, size = 22 }) {
  const colors = [
    "#4f46e5","#0891b2","#059669","#d97706","#dc2626",
    "#7c3aed","#db2777","#0284c7","#65a30d","#ea580c",
  ];
  const idx   = email.charCodeAt(0) % colors.length;
  const label = email[0].toUpperCase();
  return (
    <span style={{
      display:        "inline-flex",
      alignItems:     "center",
      justifyContent: "center",
      width:          size,
      height:         size,
      borderRadius:   "50%",
      background:     colors[idx],
      color:          "#fff",
      fontSize:       size * 0.45,
      fontWeight:     600,
      flexShrink:     0,
    }}>{label}</span>
  );
}

function Chip({ email, onRemove }) {
  return (
    <span style={{
      display:      "inline-flex",
      alignItems:   "center",
      gap:          5,
      padding:      "2px 8px 2px 4px",
      borderRadius: 20,
      background:   "#f3f4f6",
      fontSize:     12,
      fontWeight:   600,
      color:        "#374151",
      maxWidth:     200,
      whiteSpace:   "nowrap",
    }}>
      <Avatar email={email} size={18} />
      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{email}</span>
      <button
        type="button"
        onClick={() => onRemove(email)}
        style={{
          border:     "none",
          background: "transparent",
          cursor:     "pointer",
          padding:    0,
          lineHeight: 1,
          color:      "#9ca3af",
          fontSize:   14,
          marginLeft: 2,
        }}
        aria-label={`Remove ${email}`}
      >×</button>
    </span>
  );
}

function DropdownRow({ user, selected, onToggle }) {
  return (
    <div
      onClick={() => onToggle(user.email)}
      style={{
        display:     "flex",
        alignItems:  "center",
        gap:         10,
        padding:     "8px 14px",
        cursor:      "pointer",
        background:  selected ? "#f0f9ff" : "transparent",
        transition:  "background 0.12s",
      }}
      onMouseEnter={e => { if (!selected) e.currentTarget.style.background = "#f9fafb"; }}
      onMouseLeave={e => { if (!selected) e.currentTarget.style.background = "transparent"; }}
    >
      <Avatar email={user.email} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name || user.email}</p>
        {user.name && <p style={{ margin: 0, fontSize: 11, color: "#6b7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</p>}
      </div>
      {selected && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </div>
  );
}

export default function AnnouncementPage() {
  const [subject,        setSubject]        = useState("");
  const [status,         setStatus]         = useState(null);
  const [errorMsg,       setErrorMsg]       = useState("");
  const [sendToAll,      setSendToAll]      = useState(true);
  const [selectedEmails, setSelectedEmails] = useState([]);
  const [searchQuery,    setSearchQuery]    = useState("");
  const [dropdownOpen,   setDropdownOpen]   = useState(false);
  const [searchResults,  setSearchResults]  = useState([]);
  const [loadingUsers,   setLoadingUsers]   = useState(false);
  const [searchError,    setSearchError]    = useState(null);
  const [sentToAll,  setSentToAll]  = useState(true);
const [sentCount,  setSentCount]  = useState(0);

  const editorRef    = useRef(null);
  const dropdownRef  = useRef(null);
  const searchRef    = useRef(null);
  const debounceRef  = useRef(null);
  // Track latest request to discard stale responses
  const requestIdRef = useRef(0);

  // ── Live search: fires on every keystroke, debounced 250ms ────────────────
  useEffect(() => {
    if (sendToAll || !dropdownOpen) return;

    clearTimeout(debounceRef.current);
    setSearchError(null);

    // Empty query → clear results without hitting the API
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setLoadingUsers(false);
      return;
    }

    setLoadingUsers(true);
    const thisRequest = ++requestIdRef.current;

    debounceRef.current = setTimeout(async () => {
      try {
        
        const results = await searchByEmail(searchQuery.trim());

        // Discard if a newer request has already fired
        if (thisRequest !== requestIdRef.current) return;

        setSearchResults(results ?? []);
      } catch (err) {
        if (thisRequest !== requestIdRef.current) return;
        setSearchError("Failed to load users.");
        setSearchResults([]);
      } finally {
        if (thisRequest === requestIdRef.current) {
          setLoadingUsers(false);
        }
      }
    }, 250);

    return () => clearTimeout(debounceRef.current);
  }, [searchQuery, dropdownOpen, sendToAll]);

  // ── Close dropdown on outside click ───────────────────────────────────────
  useEffect(() => {
    const handle = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
        setSearchQuery("");
        setSearchResults([]);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  useEffect(() => { editorRef.current?.focus(); }, []);

  useEffect(() => {
    if (dropdownOpen) setTimeout(() => searchRef.current?.focus(), 50);
  }, [dropdownOpen]);

  const toggleEmail = useCallback((email) => {
    setSelectedEmails(prev =>
      prev.includes(email) ? prev.filter(e => e !== email) : [...prev, email]
    );
  }, []);

  const removeEmail = useCallback((email) => {
    setSelectedEmails(prev => prev.filter(e => e !== email));
  }, []);

  const selectAll = () => {
    setSendToAll(true);
    setSelectedEmails([]);
    setDropdownOpen(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const switchToSpecific = () => {
    setSendToAll(false);
    setDropdownOpen(true);
  };

  const closeDropdown = () => {
    setDropdownOpen(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  // ── Send ──────────────────────────────────────────────────────────────────
  const handleSend = async () => {
    const bodyHTML = editorRef.current?.innerHTML?.trim();
    const bodyText = editorRef.current?.innerText?.trim();

    if (!subject.trim()) { setStatus("error"); setErrorMsg("Subject must not be empty."); return; }
    if (!bodyText)        { setStatus("error"); setErrorMsg("Body must not be empty.");    return; }
    if (!sendToAll && selectedEmails.length === 0) {
      setStatus("error"); setErrorMsg("Select at least one recipient."); return;
    }

    setStatus("sending");
    setErrorMsg("");

    try {
            const wasSendToAll   = sendToAll;
            const recipientCount = selectedEmails.length;

            await sendAnnouncementRequest(subject.trim(), bodyHTML, selectedEmails, sendToAll);

            setSentToAll(wasSendToAll);       // ← capture BEFORE reset
            setSentCount(recipientCount);     // ← capture BEFORE reset
            setStatus("success");
            setSubject("");
            setSelectedEmails([]);
            setSendToAll(true);
            if (editorRef.current) editorRef.current.innerHTML = "";
    } catch (err) {
      setStatus("error");
      setErrorMsg(err?.response?.data || err.message || "Something went wrong.");
    }
  };

  const handleDiscard = () => {
    setSubject("");
    setSelectedEmails([]);
    setSendToAll(true);
    setStatus(null);
    setErrorMsg("");
    setSearchResults([]);
    if (editorRef.current) editorRef.current.innerHTML = "";
  };

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-gray-50 p-8">

      {/* Page header */}
      <div className="mb-6 flex flex-col items-center">
        <MegaphoneIllustration />
        <h1 className="text-xl font-bold text-black tracking-tight mt-2">Announcement</h1>
        <p className="text-sm text-gray-400 mt-0.5">Compose and send an announcement to employees.</p>
      </div>

      {/* Compose card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm w-full max-w-3xl overflow-visible">

        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <span className="text-sm font-bold text-black">New Announcement</span>
          <button type="button" onClick={handleDiscard} title="Discard"
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
            </svg>
          </button>
        </div>

        {/* ── TO ROW ── */}
        <div ref={dropdownRef} className="px-6 py-3 border-b border-gray-100" style={{ position: "relative" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <span className="text-xs font-bold text-gray-400 shrink-0" style={{ paddingTop: 6, width: 56 }}>To</span>

            <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", minHeight: 32 }}>
              {sendToAll ? (
                <span style={{
                  display:      "inline-flex",
                  alignItems:   "center",
                  gap:          6,
                  padding:      "3px 10px 3px 6px",
                  borderRadius: 20,
                  background:   "#f3f4f6",
                  fontSize:     12,
                  fontWeight:   600,
                  color:        "#374151",
                }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  All Employees
                  <button
                    type="button"
                    onClick={switchToSpecific}
                    style={{ border: "none", background: "transparent", cursor: "pointer", padding: 0, color: "#9ca3af", fontSize: 14, lineHeight: 1, marginLeft: 2 }}
                    aria-label="Change recipients"
                  >×</button>
                </span>
              ) : (
                <>
                  {selectedEmails.map(email => (
                    <Chip key={email} email={email} onRemove={removeEmail} />
                  ))}
                </>
              )}

              {!sendToAll && (
                <input
                  type="text"
                  placeholder={selectedEmails.length === 0 ? "Search employees…" : "Add more…"}
                  value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); setDropdownOpen(true); }}
                  onFocus={() => setDropdownOpen(true)}
                  style={{
                    border:     "none",
                    outline:    "none",
                    background: "transparent",
                    fontSize:   13,
                    color:      "#111827",
                    minWidth:   120,
                    flex:       1,
                    padding:    "4px 0",
                  }}
                />
              )}
            </div>

            {/* Toggle button */}
            <button
              type="button"
              onClick={sendToAll ? switchToSpecific : selectAll}
              style={{
                flexShrink:   0,
                fontSize:     11,
                fontWeight:   600,
                color:        "#6b7280",
                background:   "#f3f4f6",
                border:       "none",
                borderRadius: 8,
                padding:      "4px 10px",
                cursor:       "pointer",
                whiteSpace:   "nowrap",
                marginTop:    4,
              }}
            >
              {sendToAll ? "Select specific" : "Select all"}
            </button>
          </div>

          {/* ── Dropdown ── */}
          {dropdownOpen && !sendToAll && (
            <div style={{
              position:     "absolute",
              top:          "calc(100% + 4px)",
              left:         72,
              right:        0,
              background:   "#fff",
              border:       "1px solid #e5e7eb",
              borderRadius: 12,
              boxShadow:    "0 8px 24px rgba(0,0,0,0.08)",
              zIndex:       50,
              overflow:     "hidden",
              maxHeight:    280,
              overflowY:    "auto",
            }}>
              {/* Search inside dropdown */}
              <div style={{ padding: "8px 14px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 8 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  ref={searchRef}
                  type="text"
                  placeholder="Search by name or email…"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{ border: "none", outline: "none", background: "transparent", fontSize: 13, flex: 1, color: "#111827" }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => { setSearchQuery(""); setSearchResults([]); }}
                    style={{ border: "none", background: "transparent", cursor: "pointer", color: "#9ca3af", fontSize: 14, padding: 0 }}
                  >×</button>
                )}
              </div>

              {/* Select all row */}
              <div
                onClick={selectAll}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", cursor: "pointer", borderBottom: "1px solid #f3f4f6" }}
                onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <span style={{
                  width: 22, height: 22, borderRadius: "50%",
                  background: "#111827",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>All employees</span>
              </div>

              {/* Results area */}
              {loadingUsers ? (
                <div style={{ padding: "20px 14px", textAlign: "center", fontSize: 13, color: "#9ca3af" }}>Searching…</div>
              ) : searchError ? (
                <div style={{ padding: "20px 14px", textAlign: "center", fontSize: 13, color: "#ef4444" }}>{searchError}</div>
              ) : !searchQuery.trim() ? (
                <div style={{ padding: "20px 14px", textAlign: "center", fontSize: 13, color: "#9ca3af" }}>Start typing to search employees…</div>
              ) : searchResults.length === 0 ? (
                <div style={{ padding: "20px 14px", textAlign: "center", fontSize: 13, color: "#9ca3af" }}>No results for "{searchQuery}"</div>
              ) : (
                searchResults.map(user => (
                  <DropdownRow
                    key={user.email}
                    user={user}
                    selected={selectedEmails.includes(user.email)}
                    onToggle={toggleEmail}
                  />
                ))
              )}

              {/* Done button */}
              {selectedEmails.length > 0 && (
                <div style={{ padding: "8px 14px", borderTop: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>{selectedEmails.length} selected</span>
                  <button
                    type="button"
                    onClick={closeDropdown}
                    style={{ fontSize: 12, fontWeight: 700, color: "#fff", background: "#111827", border: "none", borderRadius: 8, padding: "5px 14px", cursor: "pointer" }}
                  >Done</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Subject */}
        <div className="px-6 py-3.5 border-b border-gray-100 flex items-center gap-3">
          <label htmlFor="subject" className="text-xs font-bold text-gray-400 w-14 shrink-0">Subject</label>
          <input
            id="subject" type="text" placeholder="Announcement subject…"
            value={subject}
            onChange={(e) => { setSubject(e.target.value); setStatus(null); }}
            className="flex-1 text-sm font-semibold text-black placeholder-gray-300 outline-none bg-transparent"
          />
        </div>

        {/* Body */}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={() => setStatus(null)}
          data-placeholder="Write your announcement here…"
          className="min-h-[260px] px-6 py-5 text-sm text-gray-800 outline-none leading-relaxed announcement-body"
        />

        {/* Status banners */}
        {status === "success" && (
          <div className="mx-6 mb-4 px-4 py-3 rounded-xl bg-green-50 border border-green-100 flex items-center gap-2">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
            <span className="text-xs font-bold text-green-700">
              {sentToAll
                ? `Announcement sent to all employees.`
                : `Announcement sent to ${sentCount} recipient${sentCount !== 1 ? "s" : ""}.`}

            </span>
          </div>
        )}
        {status === "error" && (
          <div className="mx-6 mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-100 flex items-center gap-2">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
            <span className="text-xs font-bold text-red-600">{errorMsg}</span>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button type="button" onClick={handleSend} disabled={status === "sending"}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-black text-white text-sm font-bold hover:bg-gray-800 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              {status === "sending" ? (
                <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>Sending…</>
              ) : (
                <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                  Send{!sendToAll && selectedEmails.length > 0 ? ` (${selectedEmails.length})` : ""}
                </>
              )}
            </button>

            {!sendToAll && selectedEmails.length > 0 && (
              <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>
                {selectedEmails.length} selected
              </span>
            )}
          </div>

          <button type="button" onClick={handleDiscard}
            className="text-xs font-bold text-gray-400 hover:text-gray-700 transition-colors px-3 py-2 rounded-lg hover:bg-gray-50">
            Discard
          </button>
        </div>
      </div>

      <style>{`
        .announcement-body:empty:before { content: attr(data-placeholder); color: #d1d5db; pointer-events: none; }
        .announcement-body ul { list-style: disc; padding-left: 1.5rem; }
        .announcement-body ol { list-style: decimal; padding-left: 1.5rem; }
      `}</style>
    </div>
  );
}