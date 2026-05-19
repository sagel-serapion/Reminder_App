import { useState, useEffect } from "react";
import { getUpcomingEventsRequest } from "../api/user";
import { useAuth } from "../hooks/useAuth";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const COLORS = [
  "bg-blue-500",
  "bg-red-500",
  "bg-green-500",
  "bg-yellow-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-indigo-500",
  "bg-cyan-500",
];

export default function YearlyEventsGrid() {
  const { user } = useAuth();
  const [events, setEvents] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState('grid'); // 'grid', 'calendar', or 'dayDetail'
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    if (!user?.role) return;

    setLoading(true);
    setError("");

    getUpcomingEventsRequest(user.role, 12)
      .then(data => {
        const normalized = Array.isArray(data)
          ? { [user.email]: data }
          : data;
        setEvents(normalized);
      })
      .catch(err => setError(err.response?.data?.message || "Failed to load events."))
      .finally(() => setLoading(false));
  }, [user?.role, user?.email]);

  // Extract empId from EmployeeKey format
  const extractEmpId = (keyString) => {
    if (!keyString) return "N/A";
    const empIdMatch = keyString.match(/empId=([^,\]]+)/);
    return empIdMatch ? empIdMatch[1] : "N/A";
  };

  // Extract email from EmployeeKey format
  const extractEmail = (keyString) => {
    if (!keyString) return "N/A";
    const emailMatch = keyString.match(/email=([^,\]]+)/);
    return emailMatch ? emailMatch[1].trim() : keyString;
  };

  // Extract name from EmployeeKey format
  const extractName = (keyString) => {
    if (!keyString) return "Unknown";
    const nameMatch = keyString.match(/name=([^,\]]+)/);
    return nameMatch ? nameMatch[1] : keyString;
  };

  // Get events for a specific month (ignore year)
  const getEventsForMonth = (monthIndex) => {
    const allEvents = [];
    Object.entries(events).forEach(([keyString, userEvents]) => {
      const name = extractName(keyString);
      userEvents.forEach(event => {
        if (event.eventDate) {
          const eventDate = new Date(event.eventDate);
          if (eventDate.getMonth() === monthIndex) {
            allEvents.push({ ...event, name });
          }
        }
      });
    });
    return allEvents;
  };

  // Get events for a specific day (ignore year)
  const getEventsForDay = (monthIndex, day) => {
    const month = String(monthIndex + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const targetDateStr = `${month}-${dayStr}`;

    const allEvents = [];
    Object.entries(events).forEach(([keyString, userEvents]) => {
      const name = extractName(keyString);
      const empId = extractEmpId(keyString);
      userEvents.forEach(event => {
        if (event.eventDate) {
          const eventDateStr = event.eventDate.split('T')[0];
          const eventMonthDay = eventDateStr.substring(5);
          if (eventMonthDay === targetDateStr) {
            allEvents.push({ ...event, name, empId, employeeKey: keyString });
          }
        }
      });
    });
    return allEvents;
  };

  const getDaysInMonth = (monthIndex) => {
    const currentYear = new Date().getFullYear();
    return new Date(currentYear, monthIndex + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (monthIndex) => {
    const currentYear = new Date().getFullYear();
    return new Date(currentYear, monthIndex, 1).getDay();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <svg className="animate-spin w-5 h-5 text-blue-500" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
        </svg>
      </div>
    );
  }

  const totalEvents = Object.values(events).flat().length;

  const handleMonthClick = (monthIndex) => {
    setSelectedMonth(monthIndex);
    setViewMode('calendar');
  };

  const handleDayClick = (day) => {
    setSelectedDay(day);
    setViewMode('dayDetail');
  };

  const handleBackToCalendar = () => {
    setViewMode('calendar');
    setSelectedDay(null);
  };

  const handleBackToGrid = () => {
    setViewMode('grid');
    setSelectedMonth(null);
    setSelectedDay(null);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-100 p-6">
      {/* Header */}
      {viewMode === 'grid' ? (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Events this year</h2>
          <p className="text-sm text-gray-500">
            {totalEvents} event{totalEvents !== 1 ? "s" : ""} scheduled in the year
          </p>
        </div>
      ) : viewMode === 'calendar' ? (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">{MONTHS[selectedMonth]} - Calendar</h2>
          <p className="text-sm text-gray-500">
            {getEventsForMonth(selectedMonth).length} event{getEventsForMonth(selectedMonth).length !== 1 ? "s" : ""} in this month
          </p>
        </div>
      ) : null}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 mb-6 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <svg className="w-4 h-4 text-red-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Empty State */}
      {totalEvents === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <svg className="w-12 h-12 text-gray-200 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <p className="text-sm text-gray-400">No upcoming events found for the next year.</p>
        </div>

      ) : viewMode === 'grid' ? (
        /* ── GRID VIEW ── */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {MONTHS.map((month, monthIndex) => {
            const monthEvents = getEventsForMonth(monthIndex);
            const eventCount = monthEvents.length;
            const currentMonth = new Date().getMonth();
            const isCurrentMonth = monthIndex === currentMonth;

            return (
              <div
                key={monthIndex}
                onClick={() => handleMonthClick(monthIndex)}
                className={`p-4 border rounded-lg hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer ${
                  isCurrentMonth ? 'bg-blue-50 border-blue-300' : 'border-gray-200'
                }`}
              >
                <div className="mb-3">
                  <p className="font-semibold text-gray-900 text-sm">{month}</p>
                </div>

                {eventCount === 0 ? (
                  <div className="text-xs text-gray-300">No events</div>
                ) : (
                  <div className="relative h-auto">
                    {eventCount > 3 && (
                      <>
                        <div className="absolute top-0 left-0 right-0 h-10 bg-gray-100 rounded border border-gray-300 z-0 transform translate-y-1 scale-95" />
                        <div className="absolute top-0 left-0 right-0 h-10 bg-gray-50 rounded border border-gray-200 z-0 transform translate-y-2 scale-90" />
                      </>
                    )}
                    <div className="space-y-2 relative z-10">
                      {monthEvents.slice(0, 3).map((event, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 bg-white p-2 rounded border border-gray-100"
                          title={event.name}
                        >
                          <div className={`w-2 h-2 rounded-full ${COLORS[idx % COLORS.length]} flex-shrink-0 mt-0.5`} />
                          <div className="flex-1 min-w-0">
                            <span className="text-xs text-gray-700 truncate block">{event.eventName}</span>
                            <span className="text-xs text-gray-400 truncate block">{event.name}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {eventCount > 0 && (
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    {eventCount > 3 ? (
                      <span className="inline-block text-xs font-semibold bg-blue-50 text-blue-600 px-2 py-1 rounded">
                        {eventCount} total • +{eventCount - 3} more
                      </span>
                    ) : (
                      <span className="inline-block text-xs font-semibold bg-blue-50 text-blue-600 px-2 py-1 rounded">
                        {eventCount} event{eventCount !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      ) : viewMode === 'calendar' ? (
        /* ── CALENDAR VIEW ── */
        <div>
          <div className="mb-6 flex items-center gap-4">
            <button
              onClick={handleBackToGrid}
              className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span className="font-medium">Back</span>
            </button>
            <h2 className="text-2xl font-bold text-gray-900">{MONTHS[selectedMonth]} {new Date().getFullYear()}</h2>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: getFirstDayOfMonth(selectedMonth) }).map((_, idx) => (
              <div key={`empty-${idx}`} className="aspect-square" />
            ))}

            {Array.from({ length: getDaysInMonth(selectedMonth) }).map((_, dayIndex) => {
              const day = dayIndex + 1;
              const dayEvents = getEventsForDay(selectedMonth, day);
              const eventCount = dayEvents.length;

              return (
                <div
                  key={day}
                  onClick={() => handleDayClick(day)}
                  className="aspect-square border border-gray-200 rounded-lg p-2 hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer"
                >
                  <div className="flex flex-col h-full">
                    <p className="text-sm font-semibold text-gray-900 mb-1">{day}</p>

                    <div className="flex-1 relative min-h-0 overflow-hidden">
                      {eventCount > 3 && (
                        <>
                          <div className="absolute top-0 left-0 right-0 h-6 bg-gray-100 rounded border border-gray-300 z-0 transform translate-y-0.5 scale-95" />
                          <div className="absolute top-0 left-0 right-0 h-6 bg-gray-50 rounded border border-gray-200 z-0 transform translate-y-1 scale-90" />
                        </>
                      )}
                      <div className="space-y-1 relative z-10">
                        {dayEvents.slice(0, 3).map((event, idx) => (
                          <div
                            key={idx}
                            className="text-xs bg-blue-50 border border-blue-200 rounded px-1.5 py-0.5 text-blue-700 hover:bg-blue-100 transition-colors"
                            title={`${event.eventName} - ${event.name}`}
                          >
                            <div className="truncate font-semibold">{event.eventName}</div>
                            <div className="truncate text-blue-600 text-xs">{event.name}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {eventCount > 3 && (
                      <p className="text-xs text-blue-600 font-semibold mt-1">+{eventCount - 3} more</p>
                    )}
                    {eventCount === 0 && (
                      <p className="text-xs text-gray-300">-</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      ) : (
        /* ── DAY DETAIL VIEW ── */
        <div>
          <div className="mb-6 flex items-center gap-4">
            <button
              onClick={handleBackToCalendar}
              className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span className="font-medium">Back</span>
            </button>
          </div>

          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              {MONTHS[selectedMonth]} {selectedDay}, {new Date().getFullYear()} - Day Details
            </h2>
            <p className="text-sm text-gray-500">
              {getEventsForDay(selectedMonth, selectedDay).length} event{getEventsForDay(selectedMonth, selectedDay).length !== 1 ? "s" : ""} on this day
            </p>
          </div>

          <div className="space-y-4">
            {getEventsForDay(selectedMonth, selectedDay).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <svg className="w-12 h-12 text-gray-200 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <p className="text-sm text-gray-400">No events for this day.</p>
              </div>
            ) : (
              getEventsForDay(selectedMonth, selectedDay).map((event, idx) => (
                <div
                  key={idx}
                  className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Event Name</p>
                      <p className="text-sm font-semibold text-gray-900">{event.eventName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Event Date</p>
                      <p className="text-sm text-gray-700">{event.eventDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Employee ID</p>
                      <p className="text-sm text-gray-700">{event.empId}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Email</p>
                      <p className="text-sm text-gray-700">{extractEmail(event.employeeKey)}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Person Name</p>
                      <p className="text-sm text-gray-700">{event.name}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}