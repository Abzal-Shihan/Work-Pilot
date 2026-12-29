const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

let io;

const initializeSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || "http://localhost:5173",
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    // Authenticate socket connections
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            const user = await User.findById(decoded.id).select("-password");

            if (!user || !user.isActive) {
                return next(new Error("Invalid or inactive user"));
            }

            socket.user = user;

            next();

        } catch (error) {
            next(new Error("Socket authentication failed"));
        }
    });

    // Handle authenticated connections
    io.on("connection", (socket) => {
        const userId = socket.user._id.toString();

        // Each user joins their personal notification room
        socket.join(`user:${userId}`);

        console.log(`${socket.user.name} connected to WorkPilot notifications`);

        socket.on("disconnect", () => {
            console.log(`${socket.user.name} disconnected`);
        });
    });

    console.log("WorkPilot Socket.IO initialized");

    return io;
};


// Access Socket.IO from controllers
const getIO = () => {
    if (!io) {
        throw new Error("Socket.IO has not been initialized");
    }

    return io;
};

module.exports = {
    initializeSocket,
    getIO
};