import { useState } from "react";
import { triggerSchedulerRequest, triggerNowRequest } from "../../api/user";

const DAYS = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
];

const PRESETS = [
  { label: "Every day",    days: [0, 1, 2, 3, 4, 5, 6] },
  { label: "Weekdays",     days: [1, 2, 3, 4, 5] },
  { label: "Weekends",     days: [0, 6] },
];

function timeToCron(time, selectedDays) {
  const [hours, minutes] = (time || "09:00").split(":").map(Number);
  const daysPart =
    selectedDays.length === 0 || selectedDays.length === 7
      ? "*"
      : [...selectedDays].sort((a, b) => a - b).join(",");
  return `0 ${minutes} ${hours} * * ${daysPart}`;
}

function describeCron(cron) {
  const parts = cron.trim().split(/\s+/);
  if (parts.length !== 6) return cron;
  const [second, minute, hour, dom, month, dow] = parts;

  // Time
  let timeStr = "";
  if (minute === "*" || hour === "*") {
    timeStr = "every minute";
  } else {
    const h = parseInt(hour, 10);
    const m = parseInt(minute, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    timeStr = `At ${h12}:${String(m).padStart(2, "0")} ${ampm}`;
  }

  // Days of week
  const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  let dowStr = "";
  if (dow === "*") {
    dowStr = "every day";
  } else {
    const indices = dow.split(",").map(Number);
    if (indices.length === 7) {
      dowStr = "every day";
    } else if (indices.length === 1) {
      dowStr = `on ${DAY_NAMES[indices[0]]}s`;
    } else {
      const names = indices.map((i) => DAY_NAMES[i]);
      const last = names.pop();
      dowStr = `on ${names.join(", ")} and ${last}`;
    }
  }

  // Month
  const MONTH_NAMES = ["", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  let monthStr = "";
  if (month !== "*") {
    const months = month.split(",").map(Number).map((m) => MONTH_NAMES[m]);
    monthStr = `, in ${months.join(", ")}`;
  }

  // Day of month
  let domStr = "";
  if (dom !== "*") {
    const ordinal = (n) => {
      const s = ["th", "st", "nd", "rd"], v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };
    domStr = `, on the ${dom.split(",").map(Number).map(ordinal).join(", ")}`;
  }

  return `${timeStr}, ${dowStr}${domStr}${monthStr}`;
}

function formatDaysSummary(selectedDays) {
  if (selectedDays.length === 0) return "No days selected";
  if (selectedDays.length === 7) return "Every day";
  const sorted = [...selectedDays].sort((a, b) => a - b);
  if (JSON.stringify(sorted) === JSON.stringify([1, 2, 3, 4, 5])) return "Weekdays (Mon–Fri)";
  if (JSON.stringify(sorted) === JSON.stringify([0, 6])) return "Weekends (Sat & Sun)";
  return sorted.map((d) => DAYS[d].label).join(", ");
}

function SchedulerIllustration() {
  return (
    <svg width="120" height="110" viewBox="0 0 120 110" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="106" rx="32" ry="4" fill="#00000010" />
      <rect x="10" y="22" width="80" height="76" rx="8" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1.5" />
      <rect x="10" y="22" width="80" height="24" rx="8" fill="#6366f1" />
      <rect x="10" y="38" width="80" height="8" fill="#6366f1" />
      <rect x="30" y="30" width="40" height="5" rx="2.5" fill="#ffffff60" />
      <rect x="30" y="14" width="7" height="18" rx="3.5" fill="#4f46e5" />
      <rect x="63" y="14" width="7" height="18" rx="3.5" fill="#4f46e5" />
      <rect x="18" y="56" width="10" height="8" rx="2" fill="#e0e7ff" />
      <rect x="32" y="56" width="10" height="8" rx="2" fill="#e0e7ff" />
      <rect x="46" y="56" width="10" height="8" rx="2" fill="#6366f1" />
      <rect x="60" y="56" width="10" height="8" rx="2" fill="#e0e7ff" />
      <rect x="74" y="56" width="10" height="8" rx="2" fill="#e0e7ff" />
      <rect x="18" y="68" width="10" height="8" rx="2" fill="#e0e7ff" />
      <rect x="32" y="68" width="10" height="8" rx="2" fill="#fef3c7" />
      <rect x="46" y="68" width="10" height="8" rx="2" fill="#e0e7ff" />
      <rect x="60" y="68" width="10" height="8" rx="2" fill="#e0e7ff" />
      <rect x="74" y="68" width="10" height="8" rx="2" fill="#fef3c7" />
      <rect x="18" y="80" width="10" height="8" rx="2" fill="#e0e7ff" />
      <rect x="32" y="80" width="10" height="8" rx="2" fill="#e0e7ff" />
      <rect x="46" y="80" width="10" height="8" rx="2" fill="#e0e7ff" />
      <rect x="60" y="80" width="10" height="8" rx="2" fill="#6366f1" />
      <rect x="74" y="80" width="10" height="8" rx="2" fill="#e0e7ff" />
      <circle cx="92" cy="82" r="16" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1.5" />
      <circle cx="92" cy="82" r="13" fill="#fef9c3" />
      <circle cx="92" cy="82" r="10" fill="#fbbf24" />
      <circle cx="92" cy="82" r="8" fill="#fef3c7" />
      <line x1="92" y1="82" x2="92" y2="76" stroke="#92400e" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="92" y1="82" x2="96" y2="85" stroke="#92400e" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="92" cy="82" r="1.2" fill="#92400e" />
      <path d="M100 18 L101.5 22 L105.5 22 L102.5 24.5 L103.5 28.5 L100 26 L96.5 28.5 L97.5 24.5 L94.5 22 L98.5 22Z" fill="#fbbf24" />
      <circle cx="14" cy="50" r="2" fill="#a5b4fc" />
      <circle cx="106" cy="50" r="2" fill="#a5b4fc" />
    </svg>
  );
}

function StatusBanner({ type, message, onClose }) {
  if (!message) return null;
  const styles = type === "success"
    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
    : "bg-red-50 border-red-200 text-red-600";
  return (
    <div className={`flex items-center justify-between gap-3 border rounded-xl px-4 py-3 mb-5 ${styles}`}>
      <div className="flex items-center gap-2.5">
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {type === "success"
            ? <polyline points="20 6 9 17 4 12" />
            : <><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></>}
        </svg>
        <p className="text-sm font-medium">{message}</p>
      </div>
      <button onClick={onClose} className="opacity-50 hover:opacity-100 transition-opacity">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
  );
}

export default function SchedulerPage() {
  const [time, setTime]               = useState("09:00");
  const [selectedDays, setSelectedDays] = useState([1, 2, 3, 4, 5]); // Weekdays default
  const [cronStatus, setCronStatus]   = useState({ type: "", message: "" });
  const [nowStatus, setNowStatus]     = useState({ type: "", message: "" });
  const [cronLoading, setCronLoading] = useState(false);
  const [nowLoading, setNowLoading]   = useState(false);

  const cronExpression = timeToCron(time, selectedDays);
  const [hours, minutes] = time.split(":").map(Number);
  const ampm   = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  const readableTime = `${hour12}:${String(minutes).padStart(2, "0")} ${ampm}`;

  const toggleDay = (val) => {
    setSelectedDays((prev) =>
      prev.includes(val) ? prev.filter((d) => d !== val) : [...prev, val]
    );
  };

  const applyPreset = (days) => {
    setSelectedDays(days);
  };

  const activePreset = PRESETS.find(
    (p) => JSON.stringify([...p.days].sort()) === JSON.stringify([...selectedDays].sort())
  )?.label;

  const handleSchedule = async () => {
    if (!time || selectedDays.length === 0) return;
    setCronLoading(true);
    setCronStatus({ type: "", message: "" });
    try {
      const msg = await triggerSchedulerRequest(cronExpression);
      setCronStatus({ type: "success", message: msg });
    } catch (err) {
      setCronStatus({ type: "error", message: err.response?.data?.message || "Failed to update schedule." });
    } finally {
      setCronLoading(false);
    }
  };

  const handleTriggerNow = async () => {
    setNowLoading(true);
    setNowStatus({ type: "", message: "" });
    try {
      const msg = await triggerNowRequest();
      setNowStatus({ type: "success", message: msg });
    } catch (err) {
      setNowStatus({ type: "error", message: err.response?.data?.message || "Failed to trigger." });
    } finally {
      setNowLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-full">

      {/* Page header */}
      <div className="mb-6 flex flex-col items-center">
        <SchedulerIllustration />
        <h1 className="text-2xl font-bold text-gray-900 mt-3">Scheduler</h1>
        <p className="text-sm text-gray-500 mt-1">Configure when reminder emails are sent automatically.</p>
      </div>

      <div className="flex flex-col gap-5 w-full max-w-lg">

        {/* ── Change Schedule Card ── */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            <h2 className="text-sm font-semibold text-gray-900">Daily Send Time</h2>
          </div>
          <p className="text-xs text-gray-400 mb-5">Reminders will be sent on the chosen days at the chosen time.</p>

          <StatusBanner {...cronStatus} onClose={() => setCronStatus({ type: "", message: "" })} />

          {/* Time picker */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">Pick a time</label>
            <input
              type="time" value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-4 py-3 text-base border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white text-gray-800 font-medium"
            />
          </div>

          {/* Day selector */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">Pick days</label>
              {/* Preset chips */}
              <div className="flex gap-1.5">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => applyPreset(preset.days)}
                    className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      activePreset === preset.label
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Day toggle buttons */}
            <div className="grid grid-cols-7 gap-1.5">
              {DAYS.map((day) => {
                const isSelected = selectedDays.includes(day.value);
                return (
                  <button
                    key={day.value}
                    onClick={() => toggleDay(day.value)}
                    className={`flex flex-col items-center justify-center py-2 rounded-xl text-xs font-semibold transition-all border ${
                      isSelected
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300 hover:text-indigo-500"
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>

            {selectedDays.length === 0 && (
              <p className="text-xs text-red-400 mt-2">Please select at least one day.</p>
            )}
          </div>

          {/* Cron preview */}
          <div className="bg-indigo-50 rounded-xl px-4 py-3 mb-5 flex flex-col gap-1">
            {/* Human-readable description */}
            <div className="mb-2 pb-2 border-b border-indigo-100">
              <p className="text-xs text-indigo-400 mb-0.5">Description</p>
              <p className="text-sm font-semibold text-indigo-800 leading-snug">
                {selectedDays.length === 0 ? "No days selected" : describeCron(cronExpression)}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-indigo-400">Sends at</span>
              <span className="text-sm font-bold text-indigo-700">{readableTime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-indigo-400">On</span>
              <span className="text-sm font-semibold text-indigo-700">{formatDaysSummary(selectedDays)}</span>
            </div>
            <div className="flex items-center justify-between mt-0.5 pt-1.5 border-t border-indigo-100">
              <span className="text-xs text-indigo-400">Cron expression</span>
              <code className="text-xs font-mono font-semibold text-indigo-600">{cronExpression}</code>
            </div>
          </div>

          <button
            onClick={handleSchedule}
            disabled={cronLoading || !time || selectedDays.length === 0}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors"
          >
            {cronLoading ? (
              <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"/></svg>Updating…</>
            ) : (
              <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Apply Schedule</>
            )}
          </button>
        </div>

        {/* ── Trigger Now Card ── */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
            <h2 className="text-sm font-semibold text-gray-900">Trigger Now</h2>
          </div>
          <p className="text-xs text-gray-400 mb-5">Immediately send all pending reminder emails, ignoring the schedule.</p>

          <StatusBanner {...nowStatus} onClose={() => setNowStatus({ type: "", message: "" })} />

          <button onClick={handleTriggerNow} disabled={nowLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors">
            {nowLoading ? (
              <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"/></svg>Sending…</>
            ) : (
              <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>Send Reminders Now</>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}