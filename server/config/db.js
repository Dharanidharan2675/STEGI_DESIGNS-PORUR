const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/stegi_db';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500
    });
    isConnected = true;
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    isConnected = false;
    console.warn(`[MongoDB Warning] Could not connect to MongoDB (${error.message}).`);
    console.log(`[Database Notice] Running with memory fallback so the MERN backend continues working out-of-the-box.`);
  }
};

const getStatus = () => ({
  connected: isConnected,
  mode: isConnected ? 'MongoDB' : 'In-Memory Fallback'
});

module.exports = { connectDB, getStatus };
