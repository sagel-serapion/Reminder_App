import { useState, useEffect } from "react";
import { searchEventsByDateRequest } from "../api/user";

const DOT_COLORS = ["#E24B4A", "#378ADD", "#639922", "#EF9F27", "#D4537E", "#1D9E75", "#7F77DD", "#D85A30"];

function parseNameFromKey(key) {
  const match = key.match(/name=([^\]]+)/);
  return match ? match[1].trim() : key;
}

function formatEventDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  if (isToday) return "";
  return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export default function TodayEvents({ role }) {
  const [events, setEvents]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(false);

  useEffect(() => {
    if (!role) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(false);

    const now   = new Date();
    const year  = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day   = String(now.getDate()).padStart(2, "0");
    const today = `${year}-${month}-${day}`;

    searchEventsByDateRequest(today, role)
      .then((data) => {
        const flat = Object.entries(data).flatMap(([key, list]) => {
          const employeeName = parseNameFromKey(key);
          return list.map((e) => ({ ...e, employeeName }));
        });
        setEvents(flat);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [role]);

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "short", month: "short", day: "numeric",
  });

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-gray-800">Today's events</h2>
        <span className="text-xs text-gray-400">{todayLabel}</span>
      </div>

      {loading && (
        <div className="space-y-3 pl-7">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {!loading && error && (
        <p className="text-xs text-red-400 text-center py-8">Failed to load events.</p>
      )}

      {!loading && !error && events.length === 0 && (
        <p className="text-xs text-gray-400 text-center py-8">No events today.</p>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="relative pl-7">
          <div className="absolute left-[6px] top-2 bottom-2 w-px bg-gray-200" />
          <ul className="space-y-2.5">
            {events.map((event, idx) => (
              <li key={event.eventId ?? idx} className="relative">
                <span
                  className="absolute -left-7 top-3 w-2.5 h-2.5 rounded-full ring-2 ring-white"
                  style={{ backgroundColor: DOT_COLORS[idx % DOT_COLORS.length] }}
                />
                <div className="border border-gray-100 rounded-xl px-3.5 py-2.5">
                  <p className="text-sm font-medium text-gray-800 leading-snug">
                    {event.eventName ?? "Untitled"}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {event.employeeName} · {formatEventDate(event.eventDate)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}