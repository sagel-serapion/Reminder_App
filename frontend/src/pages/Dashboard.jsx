import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { getUserCountRequest, getUpcomingEventsRequest } from "../api/user";
import StatCard from "../components/StatCard";
import YearlyEventsGrid from "../components/YearlyEventsGrid";
import TodayEvents from "../components/TodayEvents";
import AddEventModal from "../components/Addeventmodel";

function computeEventCounts(eventsMap) {
  const now        = new Date();
  const todayMonth = now.getMonth() + 1; // 1-12
  const todayDay   = now.getDate();

  let completed = 0;
  let upcoming  = 0;

  Object.values(eventsMap).flat().forEach((event) => {
    if (!event.eventDate) return;
    const clean      = event.eventDate.split("T")[0];           // "YYYY-MM-DD"
    const eventMonth = parseInt(clean.substring(5, 7), 10);     // MM
    const eventDay   = parseInt(clean.substring(8, 10), 10);    // DD

    // Compare only month + day, ignore year
    const isPast =
      eventMonth < todayMonth ||
      (eventMonth === todayMonth && eventDay < todayDay);

    if (isPast) completed++;
    else        upcoming++;
  });

  return { completed, upcoming };
}

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [userCount, setUserCount]           = useState(null);
  const [countLoading, setCountLoading]     = useState(true);
  const [showModal, setShowModal]           = useState(false);
  const [refreshKey, setRefreshKey]         = useState(0);
  const [completedCount, setCompletedCount] = useState(null);
  const [upcomingCount, setUpcomingCount]   = useState(null);
  const [eventStatsLoading, setEventStatsLoading] = useState(true);

  // Fetch total user count (admin only)
  useEffect(() => {
    if (isAdmin) {
      getUserCountRequest()
        .then(data => setUserCount(data["Total Users"]))
        .catch(() => setUserCount(null))
        .finally(() => setCountLoading(false));
    } else {
      setCountLoading(false);
    }
  }, [isAdmin]);

  // Fetch all events and compute completed / upcoming by month+day
  useEffect(() => {
    if (!user?.role) return;
    setEventStatsLoading(true);
    getUpcomingEventsRequest(user.role)
      .then((data) => {
        const normalized = Array.isArray(data) ? { [user.email]: data } : data;
        const { completed, upcoming } = computeEventCounts(normalized);
        setCompletedCount(completed);
        setUpcomingCount(upcoming);
      })
      .catch(() => {
        setCompletedCount(null);
        setUpcomingCount(null);
      })
      .finally(() => setEventStatsLoading(false));
  }, [user?.role, user?.email, refreshKey]);

  return (
    <>
      {showModal && (
        <AddEventModal
          onClose={() => setShowModal(false)}
          onSuccess={() => setRefreshKey(prev => prev + 1)}
        />
      )}

      <div className="bg-gray-50 min-h-screen">
        <div className="w-full px-4 py-6">

          {/* Welcome Banner */}
          <div className="mb-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-4 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold mb-1">Welcome back, {user?.name}! 👋</h1>
                <p className="text-blue-100 text-sm">
                  {isAdmin ? "Manage events and users" : "Plan your events today"}
                </p>
              </div>
              <svg className="w-12 h-12 text-blue-200 opacity-50 flex-shrink-0 ml-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9" y2="9" />
                <line x1="15" y1="9" x2="15" y2="9" />
              </svg>
            </div>
          </div>

          {/* Add Event Button */}
          <div className="flex justify-end mb-6">
            <button
              onClick={() => setShowModal(true)}
              className="group flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-sm font-semibold rounded-xl transition-all duration-150 shadow-sm shadow-blue-200"
            >
              <svg
                className="transition-transform duration-150 group-hover:rotate-180"
                width="14" height="14" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span className="hidden sm:block">Add Event</span>
            </button>
          </div>

          {/* Stat Cards Row */}
          <div className="flex gap-4 mb-8">

            {/* Completed Events */}
            <StatCard
              label="Completed Events"
              value={completedCount}
              loading={eventStatsLoading}
              color={{ bg: "bg-green-50", text: "text-green-600" }}
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              }
            />

            {/* Upcoming Events */}
            <StatCard
              label="Upcoming Events"
              value={upcomingCount}
              loading={eventStatsLoading}
              color={{ bg: "bg-orange-50", text: "text-orange-500" }}
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              }
            />

            {/* Total Users — admin only */}
            {isAdmin && (
              <StatCard
                label="Total Users"
                value={userCount}
                loading={countLoading}
                color={{ bg: "bg-indigo-50", text: "text-indigo-600" }}
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                }
              />
            )}
          </div>

          {/* Main Content */}
          <div className="flex gap-6 w-full">
            <div className="flex-1 min-w-0">
              <YearlyEventsGrid key={refreshKey} />
            </div>
            <div className="w-80 flex-shrink-0">
              <TodayEvents key={refreshKey} role={user?.role} />
            </div>
          </div>

        </div>
      </div>
    </>
  );
}