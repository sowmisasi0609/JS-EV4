// Ticket prices
const ticketPrices = {
  Regular: 500,
  VIP: 1000,
  Student: 300
};

// Elements
const bookingForm = document.getElementById('bookingForm');
const ticketCountInput = document.getElementById('ticketCount');
const increaseBtn = document.getElementById('increase');
const decreaseBtn = document.getElementById('decrease');
const totalPriceDiv = document.getElementById('totalPrice');
const bookingHistory = document.getElementById('bookingHistory');

// Load session storage for current booking
if (sessionStorage.getItem('currentBooking')) {
  const booking = JSON.parse(sessionStorage.getItem('currentBooking'));
  document.getElementById('name').value = booking.name;
  document.getElementById('email').value = booking.email;
  document.getElementById('phone').value = booking.phone;
  document.getElementById('eventDate').value = booking.eventDate;
  document.querySelector(`input[name="ticketType"][value="${booking.ticketType}"]`).checked = true;
  ticketCountInput.value = booking.ticketCount;
  updateTotal();
}

// Load booking history from localStorage
let history = JSON.parse(localStorage.getItem('bookingHistory')) || [];
renderHistory();

// Update total price
function updateTotal() {
  const type = document.querySelector('input[name="ticketType"]:checked').value;
  const count = parseInt(ticketCountInput.value);
  const total = ticketPrices[type] * count;
  totalPriceDiv.textContent = `Total Price: ₹${total}`;
  saveCurrentBooking();
}

// Save current booking in sessionStorage
function saveCurrentBooking() {
  const currentBooking = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    eventDate: document.getElementById('eventDate').value,
    ticketType: document.querySelector('input[name="ticketType"]:checked').value,
    ticketCount: parseInt(ticketCountInput.value)
  };
  sessionStorage.setItem('currentBooking', JSON.stringify(currentBooking));
}

// Adjust ticket count
increaseBtn.addEventListener('click', () => {
  ticketCountInput.value = parseInt(ticketCountInput.value) + 1;
  updateTotal();
});

decreaseBtn.addEventListener('click', () => {
  if (parseInt(ticketCountInput.value) > 1) {
    ticketCountInput.value = parseInt(ticketCountInput.value) - 1;
    updateTotal();
  }
});

// Update total on ticket type change
document.querySelectorAll('input[name="ticketType"]').forEach(radio => {
  radio.addEventListener('change', updateTotal);
});

// Highlight & validate fields
['name','email','phone','eventDate'].forEach(id => {
  const field = document.getElementById(id);
  field.addEventListener('focus', () => field.classList.remove('invalid'));
  field.addEventListener('blur', () => {
    if (!field.value) field.classList.add('invalid');
  });
});

// Form submit
bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  let valid = true;
  ['name','email','phone','eventDate'].forEach(id => {
    const field = document.getElementById(id);
    if (!field.value) {
      field.classList.add('invalid');
      valid = false;
    }
  });
  if (!valid) return alert("Please fill all fields correctly.");

  const booking = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    eventDate: document.getElementById('eventDate').value,
    ticketType: document.querySelector('input[name="ticketType"]:checked').value,
    ticketCount: parseInt(ticketCountInput.value),
    totalPrice: totalPriceDiv.textContent
  };

  history.push(booking);
  localStorage.setItem('bookingHistory', JSON.stringify(history));
  sessionStorage.removeItem('currentBooking');
  renderHistory();
  bookingForm.reset();
  ticketCountInput.value = 1;
  updateTotal();
  alert("Booking confirmed!");
});

// Render booking history
function renderHistory() {
  bookingHistory.innerHTML = '';
  history.forEach((b, index) => {
    const li = document.createElement('li');
    li.innerHTML = `${b.name} | ${b.ticketType} x${b.ticketCount} | ${b.totalPrice} 
      <span class="booking-actions">
        <button data-action="edit" data-index="${index}">Edit</button>
        <button data-action="remove" data-index="${index}">Remove</button>
      </span>`;
    bookingHistory.appendChild(li);
  });
}

// Event delegation for edit/remove
bookingHistory.addEventListener('click', (e) => {
  const action = e.target.dataset.action;
  const index = e.target.dataset.index;
  if (action === 'remove') {
    history.splice(index,1);
    localStorage.setItem('bookingHistory', JSON.stringify(history));
    renderHistory();
  } else if (action === 'edit') {
    const b = history[index];
    document.getElementById('name').value = b.name;
    document.getElementById('email').value = b.email;
    document.getElementById('phone').value = b.phone;
    document.getElementById('eventDate').value = b.eventDate;
    document.querySelector(`input[name="ticketType"][value="${b.ticketType}"]`).checked = true;
    ticketCountInput.value = b.ticketCount;
    updateTotal();
    history.splice(index,1);
    localStorage.setItem('bookingHistory', JSON.stringify(history));
    renderHistory();
  }
});

