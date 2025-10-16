require('dotenv').config();
const express = require('express');

const eventRoutes = require('./routes/event');
const userRoutes = require('./routes/user'); // Import the new user routes
const errorHandler = require('./middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// API Routes
app.use('/api', eventRoutes);
app.use('/api', userRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
