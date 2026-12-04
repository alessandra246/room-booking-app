// rooms.js - renders and filters the room cards on index.html.

let allRooms = [];

async function renderRooms() {
  const container = document.getElementById("room-list");
  try {
    allRooms = await getRooms();
  } catch (error) {
    container.innerHTML = `<p class="status-message error">${escapeHtml(error.message)}</p>`;
    return;
  }
  showFilteredRooms();
}

function showFilteredRooms() {
  const container = document.getElementById("room-list");
  const minimum = Number(document.getElementById("min-capacity").value) || 0;
  const rooms = allRooms.filter((room) => room.capacity >= minimum);

  if (rooms.length === 0) {
    container.innerHTML = "<p>No rooms match.</p>";
    return;
  }
  container.innerHTML = rooms.map(roomToCardHtml).join("");
}

function roomToCardHtml(room) {
  const equipmentList = room.equipment
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  const foodBadge = room.foodAllowed
    ? `<span class="badge food-yes">Food Allowed</span>`
    : `<span class="badge food-no">No Food</span>`;

  return `
    <div class="room-card">
      <h3>${escapeHtml(room.name)}</h3>
      <p><strong>Capacity:</strong> ${escapeHtml(room.capacity)} people</p>
      <p><strong>Equipment:</strong></p>
      <ul>${equipmentList}</ul>
      ${foodBadge}
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("min-capacity").addEventListener("input", showFilteredRooms);
  renderRooms();
});
