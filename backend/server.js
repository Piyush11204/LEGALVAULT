// Load environment variables FIRST
require('dotenv').config();

const express = require("express");
const mongoose = require("mongoose");
const authRoutes = require("./routes/authRoutes");
const cors = require("cors");

// const evidenceRoutes = require("./routes/evidenceRoutes");
// const custodyRoutes = require("./routes/custodyRoutes");
// const enhancementRoutes = require("./routes/enhancementRoutes");
const kycRoutes = require("./routes/kycRoutes");
const errorMiddleware = require("./middlewares/errorMiddleware");

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
// Routes
app.use("/api/auth", authRoutes);
// app.use("/api/evidence", evidenceRoutes);
// app.use("/api/custody", custodyRoutes);
// app.use("/api/enhancement", enhancementRoutes);
app.use("/api/kyc", kycRoutes);

// Error Handling
app.use(errorMiddleware);

// Database Connection
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
