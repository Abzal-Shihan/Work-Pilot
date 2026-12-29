require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");

const connectDB = require("./config/db");
const { initializeSocket } = require("./socket/socket");
const { startTaskReminderScheduler } = require("./services/taskReminderService");

const app = express();

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
initializeSocket(server);

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(
    "/uploads/employees",
    express.static(path.join(__dirname, "uploads", "employees"), {
        dotfiles: "deny",
        index: false,
        setHeaders: (response) => {
            response.setHeader("X-Content-Type-Options", "nosniff");
        }
    })
);

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/employees", require("./routes/employeeRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/help", require("./routes/helpRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));

// Home route
app.get("/", (req, res) => {
    res.send("WorkPilot API is running");
});

// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        server.listen(PORT, () => {
            console.log(`WorkPilot server running on port ${PORT}`);
            startTaskReminderScheduler();
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();