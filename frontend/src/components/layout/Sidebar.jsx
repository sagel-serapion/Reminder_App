import { NavLink,useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { getProfileRequest } from "../../api/user";

function getLinks(base, isAdmin,email) {
  const links = [
    {
      label: "Dashboard",
      to: base,
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      label: "Profile",
      to: `${base}/profile`,
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
        </svg>
      ),
    },
    {
      label: "My Events",
      to: `${base}/events`,
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
  ];

  if (isAdmin) {
    links.push(
      {
        label: "Scheduler",
        to: `${base}/scheduler`,
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        ),
      },
      {
        label: "Announcement",
        to: `${base}/announcements`,
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3z" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        ),
      },
      
    );
  }
  if(isAdmin ){
    links.push(
      {
        label: "User Management",
        to: `${base}/reassign`,
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <polyline points="16 11 18 13 22 9" />
          </svg>
        ),
      }
    )
  }

  return links;
}

function SidebarLink({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-200 group
        ${isActive
          ? "bg-gray-100 text-black"
          : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"}`
      }
    >
      {({ isActive }) => (
        <>
          <span className={isActive ? "text-black" : "text-gray-300 group-hover:text-gray-500"}>
            {icon}
          </span>
          {label}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  const [empID, setEmpID]     = useState(null);
  const [name, setName]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail]     = useState(null);
  const [designation, setDesignation] = useState(null);
  const { user } = useAuth();
  
  const isAdmin = user?.role === "ADMIN";
  const base    = isAdmin ? "/dashboard/admin" : "/dashboard";
  const links   = getLinks(base, isAdmin,email);

  const navigate = useNavigate();

  

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfileRequest(user?.role);
        setEmpID(data?.empID);
        setName(data?.name);
        setEmail(data?.email);
        setDesignation(data?.designation);
      } catch {
        setEmpID(null);
      } finally {
        setLoading(false);
      }
    };
    if (user?.role) fetchProfile();
  }, [user?.role]);

  return (
    <aside className="w-64 bg-white border border-gray-400 border-t-0 flex flex-col shrink-0 min-h-0">

      {/* User card */}
      <div className="p-6" onClick={()=> navigate(`${base}/profile`)}>
        <div className="w-full px-5 py-5 border border-black rounded-[12px] bg-white shadow-sm flex flex-col justify-center min-h-[70px]">
          <p className="text-[15px] font-bold text-black truncate tracking-tight">
            {name || "Loading..."}
          </p>
          <p className="text-[15px]  text-black truncate tracking-tight">
            {designation || "Loading..."}
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 overflow-y-auto">
        <p className="text-[11px] font-bold text-gray-600 uppercase tracking-[0.1em] px-4 py-4">
          General
        </p>
        <div className="space-y-1">
          {links.map((link) => (
            <SidebarLink key={link.to} {...link} />
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-8 mt-auto">
        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">Employee ID</p>
        {loading ? (
          <div className="h-5 w-10 bg-gray-50 rounded animate-pulse mt-2" />
        ) : (
          <p className="text-lg font-bold text-black mt-1">{empID ?? "—"}</p>
        )}
      </div>
    </aside>
  );
}