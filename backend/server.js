require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');

// Import models and routes
const User = require('./user');
const iotRoutes = require('./Routes/iotRoutes');

const app = express();

// ✅ Middleware
app.use(cors());
app.use(bodyParser.json());

// ✅ IoT Routes
app.use('/api/iot', iotRoutes);

// ---------------------------
// ✅ ESP32 Ultrasonic Integration
// Temporary storage for latest distance (React frontend)
let latestTankDistance = null;

// Endpoint to receive distance from ESP32
app.post('/api/iot/tank-distance', (req, res) => {
  const { distance } = req.body;

  if (distance === undefined || typeof distance !== 'number' || distance < 0) {
    return res.status(400).json({ success: false, message: 'Invalid distance value' });
  }

  latestTankDistance = distance;
  console.log('📡 Received distance from ESP32:', distance);

  res.json({ success: true, distance });
});

// Endpoint for frontend to get latest distance
  app.get('/api/iot/latest-distance', (req, res) => {
  if (latestTankDistance === null) {
    return res.status(204).json({ success: false });
  }
  res.json({ success: true, distance: latestTankDistance });
  });

// ---------------------------

// ✅ Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// 🧭 Dashboard route (static data example)
app.get('/api/dashboard/data', (req, res) => {
  const activeOrders = 2;
  const bookingHistory = [
    { id: 1, date: '2025-10-17', status: 'Delivered' },
    { id: 2, date: '2025-10-18', status: 'Pending' }
  ];
  res.json({ activeOrders, bookingHistory });
});

// ✅ Signup route
app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const user = new User({ name, email, password });
    await user.save();

    res.status(201).json({ message: 'Account created successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ Login route (returns token + email + name)
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({ 
      message: 'Login successful',
      token,
      email: user.email,
      name: user.name
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

let tankerLocation = { lat: 33.6844, lng: 73.0479 };
const destination = { lat: 33.6900, lng: 73.0600 };

app.get('/api/tanker-location', (req, res) => {
  const step = 0.0007; // bigger step for visible movement
  if (Math.abs(destination.lat - tankerLocation.lat) > step) {
    tankerLocation.lat += step * Math.sign(destination.lat - tankerLocation.lat);
  }
  if (Math.abs(destination.lng - tankerLocation.lng) > step) {
    tankerLocation.lng += step * Math.sign(destination.lng - tankerLocation.lng);
  }

  res.json({ location: tankerLocation });
});

// 🏡 Root route
app.get('/', (req, res) => res.send('🚀 SmartTanker Backend is running!'));

// 🚀 Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
