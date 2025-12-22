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

/* ================================
   0. Trust proxy (REQUIRED on Render)
================================ */
app.set("trust proxy", 1);

/* ================================
   1. Middleware
================================ */
app.use(
  cors({
    origin: true,          // ✅ allow ALL origins dynamically
    credentials: true
  })
);

app.use(express.json());
app.use(cookieParser());

/* ================================
   2. HTTP Server
================================ */
const httpServer = createServer(app);

/* ================================
   3. Socket.IO (MATCH EXPRESS CORS)
================================ */
const io = new Server(httpServer, {
  cors: {
    origin: true,          // ✅ SAME as Express
    credentials: true,
    methods: ["GET", "POST"]
  }
});

/* ================================
   4. Make io available to routes
================================ */
app.set("io", io);

/* ================================
   5. Socket logic
================================ */
io.on("connection", (socket) => {
  console.log("🔌 User connected:", socket.id);

  socket.on("join", (userId) => {
    if (userId) {
      socket.join(userId);
      console.log(`👤 User ${userId} joined private room`);
    }
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
  });
});

/* ================================
   6. API Routes
================================ */
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/collab", collabRoute);
app.use("/api/tasks", taskRoutes);
app.use("/api/notifications", notificationRoutes);

/* ================================
   7. 404 Handler
================================ */
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
    path: req.originalUrl
  });
});

/* ================================
   8. Start server
================================ */
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
 