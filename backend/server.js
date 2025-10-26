// require('dotenv').config(); // Must be the first line
// const connectDB = require('./config/db'); // Import the database connection function
// const express = require('express');
// const cors = require('cors');
// const path = require('path');

// const app = express();
// const PORT = process.env.PORT || 5000;

// // --- Database Connection ---
// connectDB(); // Execute the connection function

// // --- Middleware ---
// app.use(cors());
// app.use(express.json());
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// // --- API Routes ---
// app.use('/api/users', require('./routes/userRoutes'));
// app.use('/api/projects', require('./routes/projectRoutes'));
// app.use('/api/wallet', require('./routes/walletRoutes'));
// app.use('/api/bids', require('./routes/bidRoutes'));

// // --- Basic Route for testing server ---
// app.get('/', (req, res) => {
//   res.send('GigFlow Backend API is running!');
// });

// // --- Start Server ---
// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));









require('dotenv').config();
const connectDB = require('./config/db');
const express = require('express');
const cors = require('cors');
const path = require('path');
const { startAuctionProcessorJob } = require('./jobs/auctionProcessor'); // 1. Import the job starter

const app = express();
const PORT = process.env.PORT || 5000;

// Database Connection
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/wallet', require('./routes/walletRoutes'));
app.use('/api/bids', require('./routes/bidRoutes'));

// Basic Route
app.get('/', (req, res) => {
  res.send('GigFlow Backend API is running!');
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  startAuctionProcessorJob(); // 2. Start the cron job when the server starts
});