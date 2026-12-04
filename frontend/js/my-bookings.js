// my-bookings.js - lists bookings and lets the user cancel one.

async function renderBookings() {
  const container = document.getElementById("bookings-list");
  try {
    const [bookings, rooms] = await Promise.all([getBookings(), getRooms()]);
    if (bookings.length === 0) {
      container.innerHTML = '<p>No bookings yet. <a href="booking.html">Book a room</a>.</p>';
      return;
    }

    const roomNames = new Map(rooms.map((room) => [room.id, room.name]));
    const sortKey = (b) => `${b.date} ${b.startTime}`;
    bookings.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

    container.innerHTML = bookings
      .map((b) => bookingToHtml(b, roomNames.get(b.roomId) || b.roomId))
      .join("");

    container.querySelectorAll("button[data-id]").forEach((button) => {
      button.addEventListener("click", () => handleCancelClick(button.dataset.id));
    });
  } catch (error) {
    showError(container, error);
  }
}

function bookingToHtml(booking, roomName) {
  const bookedBy = booking.bookedBy ? ` &middot; booked by ${escapeHtml(booking.bookedBy)}` : "";
  return `
    <div class="booking-item">
      <div>
        <strong>${escapeHtml(roomName)}</strong>: ${escapeHtml(booking.clubName)}${bookedBy}<br />
        ${escapeHtml(booking.date)}, ${escapeHtml(booking.startTime)} to ${escapeHtml(booking.endTime)}<br />
        ${escapeHtml(booking.purpose)}
      </div>
      <button type="button" data-id="${escapeHtml(booking.id)}">Cancel</button>
    </div>
  `;
}

function showError(container, error) {
  container.innerHTML = `<p class="status-message error">${escapeHtml(error.message)}</p>`;
}

async function handleCancelClick(bookingId) {
  try {
    await deleteBooking(bookingId);
    await renderBookings();
  } catch (error) {
    showError(document.getElementById("bookings-list"), error);
  }
}

document.addEventListener("DOMContentLoaded", renderBookings);
