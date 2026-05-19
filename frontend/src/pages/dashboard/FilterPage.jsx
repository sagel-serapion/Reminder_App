import { useState } from "react";

export default function FilterPage() {
  const [role, setRole]     = useState("All");
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");

  const roles    = ["All", "Admin", "User"];
  const statuses = ["All", "Active", "Inactive"];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Filter</h1>
        <p className="text-sm text-gray-500 mt-1">Search and filter reminders or users.</p>
      </div>

      {/* Filter controls */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-4">
        <div className="flex flex-wrap gap-4">

          {/* Search */}
          <div className="flex-1 min-w-48 relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Role filter */}
          <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-1">
            {roles.map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all
                  ${role === r ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-1">
            {statuses.map(s => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all
                  ${status === s ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results placeholder */}
      <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
        <svg className="mx-auto mb-3" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
        <p className="text-sm text-gray-500">Apply filters to see results</p>
      </div>
    </div>
  );
}