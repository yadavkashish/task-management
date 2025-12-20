import express from "express";
import { createServer } from "http"; // Required for Socket.io
import { Server } from "socket.io"; // Required for Socket.io
import cookieParser from "cookie-parser";
import cors from "cors";
import "dotenv/config";

// Routes
import authRoutes from "./routes/auth";
import userRoutes from "./routes/user";
import collabRoute from "./routes/collab";
import taskRoutes from "./routes/task";
import notificationRoutes from "./routes/notification"; // New

const app = express();
const PORT = 5000;

// 1. Setup Middleware
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

// 2. Create the HTTP Server explicitly
const httpServer = createServer(app);

// 3. Initialize Socket.io with the HTTP Server
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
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
  socket.on("join", (userId: string) => {
    socket.join(userId);
    console.log(`User ${userId} joined their private notification room`);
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