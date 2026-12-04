// booking.js - handles the "Book a Room" form on booking.html.

async function populateRoomSelect() {
  const select = document.getElementById("room-select");
  try {
    const rooms = await getRooms();
    for (const room of rooms) {
      select.add(new Option(`${room.name} (${room.capacity} people)`, room.id));
    }
  } catch (error) {
    showStatus(`Could not load rooms: ${error.message}`, "error");
  }
}

function showStatus(message, type) {
  const statusEl = document.getElementById("form-status");
  statusEl.textContent = message;
  statusEl.className = `status-message ${type}`;
}

async function handleBookingSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const button = form.querySelector("button");
  const bookingData = Object.fromEntries(new FormData(form));

  if (bookingData.endTime <= bookingData.startTime) {
    showStatus("End time must be after start time.", "error");
    return;
  }

  button.disabled = true;
  try {
    await createBooking(bookingData);
    showStatus("Booking saved!", "success");
    form.reset();
  } catch (error) {
    showStatus(error.message, "error");
  } finally {
    button.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  populateRoomSelect();
  document
    .getElementById("booking-form")
    .addEventListener("submit", handleBookingSubmit);
});
