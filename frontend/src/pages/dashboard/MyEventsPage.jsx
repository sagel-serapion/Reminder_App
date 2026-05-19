import { useState, useEffect, useCallback } from "react"; // 👈 added useCallback
import { getAllSelfEvents, deleteEventRequest } from "../../api/user";
import { useAuth } from "../../hooks/useAuth";
import AddEventModal from "../../components/Addeventmodel";
import UpdateEventModal from "../../components/UpdateEventModal";

function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel, isLoading }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-sm shadow-2xl">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-600">
              <path d="M12 9v2m0 4v2m-8.485-5.586a2 2 0 0 1 2.83-2.83l10.828 10.828a2 2 0 0 1-2.83 2.83L5.515 9.414Z" />
              <circle cx="12" cy="12" r="10" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{title}</h3>
            <p className="text-gray-600 text-sm mt-1">{message}</p>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 font-medium transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 font-medium transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {isLoading && (
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="10" strokeOpacity="0.25" strokeWidth="4" />
                <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            )}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function SuccessDialog({ isOpen, eventName, onClose }) {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(onClose, 2000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-sm shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-green-600">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Deleted Successfully</h3>
          <p className="text-gray-600 text-sm">"{eventName}" has been removed from your events</p>
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4">
      <div className="w-24 h-24 mb-6 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-blue-400">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">No Events Scheduled</h3>
      <p className="text-gray-500 text-center max-w-sm">Your calendar is empty. Events will appear here once they're created.</p>
    </div>
  );
}

function EventCard({ event, index, onDelete, onUpdate }) {
  const eventDate = new Date(event.eventDate);
  const today = new Date();
  const isToday = eventDate.toDateString() === today.toDateString();
  
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const day = eventDate.getDate();
  const month = months[eventDate.getMonth()];

  const formatDate = () => {
    return eventDate.toLocaleString("en-US", { 
      month: "long", 
      day: "numeric"
    });
  };

  const handleDelete = () => {
    onDelete(event.publicId, event.eventName);
  };

  const handleUpdate = () => {
    onUpdate(event);
  };

  return (
    <div className="group bg-white border border-gray-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-lg transition-all duration-300 ease-out">
      <div className="flex gap-5">
        <div className={`flex flex-col items-center justify-center w-20 h-20 rounded-2xl flex-shrink-0 font-semibold ${
          isToday
            ? "bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200"
            : "bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200"
        }`}>
          <div className={`text-2xl font-bold ${isToday ? "text-red-600" : "text-blue-600"}`}>
            {day}
          </div>
          <div className={`text-xs font-semibold ${isToday ? "text-red-500" : "text-blue-500"}`}>
            {month}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
              {event.eventName}
            </h3>
            {isToday && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 flex-shrink-0">
                TODAY
              </span>
            )}
          </div>

          <p className="text-sm text-gray-600 mb-3">
            {formatDate()}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handleUpdate}
            className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all opacity-0 group-hover:opacity-100"
            title="Edit event"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          
          <button
            onClick={handleDelete}
            className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
            title="Delete event"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
          
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600 text-xs font-bold group-hover:bg-blue-100 group-hover:text-blue-600 transition-all">
            {index + 1}
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingCard() {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 animate-pulse">
      <div className="flex gap-5">
        <div className="w-20 h-20 rounded-2xl bg-gray-200"></div>
        <div className="flex-1">
          <div className="h-5 bg-gray-200 rounded w-3/4 mb-3"></div>
          <div className="h-4 bg-gray-100 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-100 rounded w-2/3"></div>
        </div>
        <div className="w-8 h-8 rounded-full bg-gray-200"></div>
      </div>
    </div>
  );
}

export default function MyEventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // ✅ useCallback keeps fetchEvents stable — no stale closure in onSuccess
  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAllSelfEvents(user?.empID,user?.role);
      if (Array.isArray(data)) {
        const sorted = [...data].sort((a, b) =>
          new Date(a.eventDate) - new Date(b.eventDate)
        );
        setEvents(sorted);
      } else {
        setEvents([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load events");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [user?.empID,user?.role]);

  useEffect(() => {
    if (user?.email) {
      fetchEvents();
    }
  }, [user?.email, fetchEvents]);

  const handleDeleteEvent = async (publicId, eventName) => {
    try {
      setDeleting(publicId);
      setError("");
      await deleteEventRequest(publicId, user?.role);
      setEvents(events.filter(e => e.publicId !== publicId));
      setSuccess(`"${eventName}" has been deleted successfully`);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete event");
      setDeleting(null);
    }
  };

  const handleUpdateEvent = (event) => {
    setSelectedEvent(event);
    setShowUpdateModal(true);
  };

  const handleUpdateSuccess = (updatedEvent) => {
    setEvents(events.map(e => e.publicId === updatedEvent.publicId ? updatedEvent : e));
    setShowUpdateModal(false);
    setSuccess(`"${updatedEvent.eventName}" has been updated successfully`);
    setTimeout(() => setSuccess(""), 3000);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="max-w-4xl mx-auto p-8">
        {/* Header Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-600">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <h1 className="text-4xl font-bold text-gray-900">My Events</h1>
            </div>
            {/* Add Event button */}
            <button
              onClick={() => setShowAddModal(true)}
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

          <p className="text-gray-600 text-lg ml-11">Stay organized with your scheduled reminders</p>
          
          <div className="mt-6 inline-flex items-center gap-4 px-4 py-3 bg-white border border-gray-200 rounded-full">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Total Events</span>
              <span className="text-xl font-bold text-gray-900">{events.length}</span>
            </div>
            <div className="w-px h-5 bg-gray-200"></div>
            <div className="text-sm text-gray-600">
              {new Date().toLocaleString("en-US", { month: "long", year: "numeric" })}
            </div>
          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div className="p-4 mb-8 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-green-600 flex-shrink-0 mt-0.5">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <p className="text-green-700 font-medium">{success}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-4 mb-8 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-600 flex-shrink-0 mt-0.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <LoadingCard key={i} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && events.length === 0 && !error && <EmptyState />}

        {/* Events List */}
        {!loading && events.length > 0 && (
          <div className="space-y-4">
            {events.map((event, idx) => (
              <EventCard
                key={event.publicId || idx}
                event={event}
                index={idx}
                onDelete={handleDeleteEvent}
                onUpdate={handleUpdateEvent}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <AddEventModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            fetchEvents(); // ✅ stable reference thanks to useCallback
            setShowAddModal(false);
          }}
        />
      )}

      {/* Update Event Modal */}
      {showUpdateModal && selectedEvent && (
        <UpdateEventModal
          event={selectedEvent}
          onClose={() => {
            setShowUpdateModal(false);
            setSelectedEvent(null);
          }}
          onSuccess={handleUpdateSuccess}
        />
      )}
    </div>
  );
}