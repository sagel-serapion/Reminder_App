import { useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { addEventRequest } from "../api/user.js";

export default function AddEventModal({ onClose, onSuccess }) {


  const { user } = useAuth();
  const [form, setForm]       = useState({ eventName: "", eventDate: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.eventName || !form.eventDate) {
      setError("Event name and date are required.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const newEvent = await addEventRequest(user?.role, form);
      setSuccess(true);
      setForm({ eventName: "", eventDate: "" });

      // Pass the new event back to the parent for instant optimistic update.
      // If the API doesn't return the created event, we fall back to building
      // a minimal object from the form values so the list still updates instantly.
      const eventToAdd = newEvent ?? {
        publicId: crypto.randomUUID(),   // temporary id; replaced on next full fetch
        eventName: form.eventName,
        eventDate: form.eventDate,
      };
      onSuccess?.(eventToAdd);

      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add event.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4"
      onClick={onClose}
    >
      {/* Success Toast */}
      {success && (
        <div className="fixed top-6 right-6 z-[60] animate-in slide-in-from-right-5 fade-in-0 duration-300">
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 shadow-lg">
            <svg className="w-5 h-5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-semibold text-emerald-900">Event Added!</p>
              <p className="text-xs text-emerald-700">Your event has been saved successfully.</p>
            </div>
          </div>
        </div>
      )}

      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-gray-900">Add New Event</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>

          {/* Event Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Event Name</label>
            <input
              name="eventName"
              value={form.eventName}
              onChange={handleChange}
              placeholder="e.g. Team Standup"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Event Date */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Event Date</label>
            <input
              type="date"
              name="eventDate"
              value={form.eventDate}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 mb-4">
              <svg className="w-4 h-4 text-red-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
                  </svg>
                  Saving…
                </span>
              ) : "Add Event"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium rounded-xl transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}