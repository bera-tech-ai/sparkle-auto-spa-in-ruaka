const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
const bookingsFile = path.join(dataDir, 'books.json');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

if (!fs.existsSync(bookingsFile)) {
  fs.writeFileSync(bookingsFile, '[]');
}

// Helper: read bookings from file
function readBookings() {
  try {
    const data = fs.readFileSync(bookingsFile, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading bookings:', err);
    return [];
  }
}

// Helper: write bookings to file
function writeBookings(bookings) {
  fs.writeFileSync(bookingsFile, JSON.stringify(bookings, null, 2));
}

// GET /bookings - return all bookings
app.get('/bookings', (req, res) => {
  const bookings = readBookings();
  res.json(bookings);
});

// POST /bookings - save a new booking
app.post('/bookings', (req, res) => {
  const { name, phone, carPlate, service, date, time } = req.body;

  // Validate required fields
  if (!name || !phone || !carPlate || !service || !date || !time) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  // Create booking object with epoch timestamp
  const booking = {
    id: Date.now().toString(),
    name: String(name).trim(),
    phone: String(phone).trim(),
    carPlate: String(carPlate).trim().toUpperCase(),
    service: String(service).trim(),
    date: String(date).trim(),
    time: String(time).trim(),
    createdAt: Date.now(),
  };

  const bookings = readBookings();
  bookings.push(booking);
  writeBookings(bookings);

  res.status(201).json({ message: 'Booking saved successfully', booking });
});

// Fallback for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Start server (for local, BeraHost may supply PORT)
app.listen(PORT, () => {
  console.log(`Sparkle Auto Spa server running on port ${PORT}`);
});