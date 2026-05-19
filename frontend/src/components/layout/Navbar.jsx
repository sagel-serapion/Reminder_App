import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate, useLocation } from "react-router-dom";
import AddEventModal from "../Addeventmodel";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showModal, setShowModal] = useState(false);
  const isMyEventsPage = location.pathname.endsWith('/events');
  const isDashboardPage = location.pathname === '/dashboard' || location.pathname === '/dashboard/admin';

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {/* 1. Add the Animation Styles */}
      {/* 1. 3D Animation Styles */}
      
<style>
  {`
    @keyframes bell-3d-swing {
      0% { 
        transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); 
      }
      25% { 
        transform: rotateX(10deg) rotateY(35deg) rotateZ(15deg); 
      }
      50% { 
        transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); 
      }
      75% { 
        transform: rotateX(-10deg) rotateY(-35deg) rotateZ(-15deg); 
      }
      100% { 
        transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); 
      }
    }

    .bell-3d-container {
      /* Gives the 3D space depth */
      perspective: 1000px;
    }

    .bell-3d-icon {
      transform-origin: top center;
      display: inline-block;
      transition: transform 0.3s ease-out;
      transform-style: preserve-3d;
    }

    .group:hover .bell-3d-icon {
      animation: bell-3d-swing 0.8s ease-in-out infinite;
    }
  `}
</style>

      <header className="h-16 bg-white border-b border-black  flex items-center justify-between px-6 shrink-0 z-10">
        
        {/* Left — logo */}
      <div className="group flex items-center gap-3 cursor-pointer bell-3d-container">
  <svg 
    xmlns="http://www.w3.org/2000/svg"
    className="w-10 h-10 text-blue-500 bell-3d-icon" 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    stroke="currentColor" 
    strokeWidth="1" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    {/* Shadow effect for extra 3D depth */}
    <path 
      d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" 
      className="drop-shadow-md"
    />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
  <span className="font-bold text-gray-900 text-xl tracking-tight">𝙍𝙀𝙈𝙄𝙉𝘿𝙀𝙍-𝙓𝙐𝙈𝙊</span>
</div>
        {/* Right */}
        <div className="flex items-center gap-3">
          
          {/* Add Event button - Hidden on MyEventsPage and Dashboard */}
          {!isMyEventsPage && !isDashboardPage && (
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
          )}

          {/* Role badge */}
          <span className={`hidden sm:inline-flex text-xs font-semibold px-2.5 py-1 rounded-full transition-all duration-200 transform hover:scale-110 active:scale-95 cursor-default
            ${user?.role === "ADMIN"
              ? "bg-indigo-50 text-indigo-600 shadow-sm shadow-indigo-100"
              : "bg-emerald-50 text-emerald-600 shadow-sm shadow-emerald-100"}`}>
            {user?.role}
          </span>

          {/* User name */}
          <span className="hidden sm:block text-sm text-gray-500">{user?.name}</span>

          {/* Divider */}
          <div className="h-5 w-px bg-gray-200" />

          {/* Logout */}
          <button
            onClick={handleLogout}
            title="Logout"
            className="group relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-200 text-gray-400 hover:text-red-500 transition-all duration-200 text-sm font-medium overflow-hidden"
          >
            <span className="absolute inset-0 bg-red-50 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 rounded-xl" />
            <svg
              width="15" height="15" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round"
              className="relative z-10 transition-transform duration-300 group-hover:translate-x-0.5"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span className="relative z-10 hidden sm:block">Logout</span>
          </button>
        </div>
      </header>

      {/* Modal */}
      {showModal && (
        <AddEventModal
          onClose={() => setShowModal(false)}
          onSuccess={() => {}}
        />
      )}
    </>
  );
}