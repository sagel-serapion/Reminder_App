import { useState } from "react";

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDay    = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const monthNames  = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const daysHeader  = ["Su","Mo","Tu","We","Th","Fr","Sa"]; // unique abbreviations — no duplicate keys

  const changeMonth = (offset) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm font-bold text-gray-800">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </span>
        <div className="flex gap-1">
          <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-gray-50 rounded text-gray-400 transition-colors">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button onClick={() => changeMonth(1)} className="p-1 hover:bg-gray-50 rounded text-gray-400 transition-colors">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
      </div>

      {/* Day headers — keyed by index to avoid duplicate key warning */}
      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {daysHeader.map((d, i) => (
          <div key={i} className="text-[10px] font-bold text-gray-300">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day     = i + 1;
          const isToday = day === new Date().getDate() &&
                          currentDate.getMonth() === new Date().getMonth() &&
                          currentDate.getFullYear() === new Date().getFullYear();
          return (
            <div
              key={day}
              className={`h-8 w-8 mx-auto flex items-center justify-center text-xs rounded-lg cursor-pointer transition-all
                ${isToday
                  ? "bg-indigo-600 text-white font-bold shadow-md"
                  : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"}`}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}