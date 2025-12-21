const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const cookieParser = require("cookie-parser");
const cors = require("cors");
require("dotenv").config();

// Routes
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const collabRoute = require("./routes/collab");
const taskRoutes = require("./routes/task");
const notificationRoutes = require("./routes/notification");

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Setup Middleware
app.use(cors({ 
  origin: [
    "http://localhost:5173", 
    "https://taskyflowmanagement.netlify.app",
    "https://task-management-theta-eight.vercel.app"
  ],
  credentials: true 
}));
app.use(express.json());
app.use(cookieParser());

// 2. Create the HTTP Server explicitly
const httpServer = createServer(app);

// 3. Initialize Socket.io with the HTTP Server
const io = new Server(httpServer, {
  cors: {
    // Wrap origins in an array []
    origin: [
      "http://localhost:5173", 
      "https://taskyflowmanagement.netlify.app"
    ], 
    methods: ["GET", "POST"],
    credentials: true
  }
});

// 4. Attach io to app context so routes can use req.app.get("io")
app.set("io", io);

// 5. Socket Connection Logic
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Users join a room named after their ID to receive private notifications
  socket.on("join", (userId) => {
    if (userId) {
      socket.join(userId);
      console.log(`User ${userId} joined their private notification room`);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

// 6. Define API Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/collab", collabRoute);
app.use("/api/tasks", taskRoutes);
app.use("/api/notifications", notificationRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
    path: req.originalUrl
  });
});

// 7. Start the HTTP server (NOT app.listen)
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});