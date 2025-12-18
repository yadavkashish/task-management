import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoutes from "./routes/auth";
import userRoutes from "./routes/user";
import collabRoute from "./routes/collab"
import "dotenv/config";

// ...

import taskRoutes from "./routes/task";


const app = express();
app.use(cookieParser()); // Must be before your routes

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/tasks", taskRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/collab", collabRoute)
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
    path: req.originalUrl
  });
});


app.listen(5000, () => console.log("Server running on :5000"));
