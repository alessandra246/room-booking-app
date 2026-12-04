// api.js - the only file that talks to the backend.

// Shared fetch helper: returns parsed JSON, or throws with the server's message.
async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error((data && data.error) || `Request failed (${response.status})`);
  }
  return data;
}

// Escape text before putting it into innerHTML.
function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, (char) => entities[char]);
}

// ---------- Rooms ----------

function getRooms() {
  return request("/api/rooms");
}

function getRoomById(id) {
  return request(`/api/rooms/${encodeURIComponent(id)}`);
}

// ---------- Bookings ----------

function getBookings() {
  return request("/api/bookings");
}

function createBooking(bookingData) {
  return request("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookingData),
  });
}

function deleteBooking(id) {
  return request(`/api/bookings/${encodeURIComponent(id)}`, { method: "DELETE" });
}
