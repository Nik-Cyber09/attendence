const mongoose = require("mongoose");
const dns = require("dns");

// Use Google Public DNS to resolve MongoDB Atlas SRV records
// (fixes ECONNREFUSED on networks where local DNS can't resolve SRV)
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);

    process.exit(1);
  }
};

module.exports = connectDB;