import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">

      {/* Navbar — full width top bar */}
      <Navbar />

      {/* Content area below navbar */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* Sidebar — fixed left */}
        <Sidebar />

        {/* Page content — scrollable right panel */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <Outlet />
        </main>

      </div>
    </div>
  );
}