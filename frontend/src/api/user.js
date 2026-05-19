import api from "./auth.js";

// GET /api/users  → USER role
// GET /api/admin  → ADMIN role
// The correct endpoint is picked based on the role stored in the token
export async function getProfileRequest(role) {
  const endpoint = role === "ADMIN" ? "/api/admin" : "/api/users";
  const { data } = await api.get(endpoint);
  return data; // UserResponse
};

export async function getUserCountRequest() {
  const { data } = await api.get("/api/admin/user/count");
  return data; // { "Total Users": 5 }
};
export async function deleteUserRequest(empID) {
  const { data } = await api.delete("/api/admin/delete", { params: { empID } });
  return data;
}

// Assuming you have a base instance, if not, use axios directly // Adjust to your backend URL
export async function addEventRequest(role, eventData) {
  const endpoint = role === "ADMIN" ? "/api/admin/event" : "/api/users/event";
  const { data } = await api.post(endpoint, eventData);
  return data; // EventResponse
}

export async function getAllUsersRequest(page = 0, size=5 ) {
  const { data } = await api.get("/api/admin/users", {
    params: { page, size },
  });
  return data;
}

export async function triggerSchedulerRequest(cron) {
  const { data } = await api.post(`/api/admin/schedule?cron=${encodeURIComponent(cron)}`);
  return data; // "cron changed to ..."
}
 
// POST /api/admin/schedule/now → trigger immediately
export async function triggerNowRequest() {
  const { data } = await api.post("/api/admin/schedule/now");
  return data; 
}

export async function sendAnnouncementRequest(subject, body,emails,all) {
  const { data } = await api.post("/api/admin/schedule/announce", { subject, body,emails,all  });
  return data;
}



export async function deleteEventRequest(publicId, role) {
  const endpoint = role === "ADMIN" ? `/api/admin/event/${publicId}` : `/api/users/event/${publicId}`;
  await api.delete(endpoint);
  return true;
}

export async function promoteUserRequest(empID) {
  const { data } = await api.post("/api/admin/promote", null, { params: { empID } });
  return data;
}

export async function demoteUserRequest(empID) {
  const { data } = await api.post("/api/admin/demote", null, { params: { empID } });
  return data;
}

export async function getUpcomingEventsRequest(role) {
  const endpoint = role === "ADMIN" ? "/api/admin/event/upcoming" : "/api/users/event/upcoming";
  const { data } = await api.get(endpoint);
  return data;
}

export async function updateProfileRequest(draft, role) {
  const endpoint = role === "ADMIN" ? "/api/admin" : "/api/users";
  const { data } = await api.put(`${endpoint}`, draft);
  return data;
}

export async function searchByEmail(email) {
  
  const { data } = await api.get("/api/admin/user/search/email", {
    params: { email },   
  });
    
  return data;
}

export async function getAllSelfEvents(empID, role) {
  const endpoint = role === "ADMIN" ? "/api/admin/events" : "/api/users/events";
  const { data } = await api.get(`${endpoint}`, {
    params: { empID },
  });
  return data;
}

export async function updateEventRequest(publicId, role, eventData) {
  const endpoint = role === "ADMIN" ? `/api/admin/event/${publicId}` : `/api/users/event/${publicId}`;
  const { data } = await api.put(endpoint, eventData);
  return data; // EventResponse
}

export async function searchEventsByDateRequest(date, role) {
   const endpoint = role === "ADMIN" ? "/api/admin/events/search/date" : "/api/users/events/search/date";
  const { data } = await api.get(`${endpoint}`, { params: { date } });
  return data; // Map<String, List<SearchEventResponse>>
}