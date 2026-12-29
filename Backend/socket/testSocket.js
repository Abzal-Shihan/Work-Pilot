const { io } = require("socket.io-client");

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMjBlYjdhOTNlM2JmNjQzZmQ4ZmU3MCIsInJvbGUiOiJlbXBsb3llZSIsImlhdCI6MTc5NzQ4NzQxOCwiZXhwIjoxNzk3NTczODE4fQ.55aBIg6Z6odKcNxeYAJZ09Su0M85FLfjRKbqwiJ2Lx8";

const socket = io("http://localhost:5000", {
    auth: {
        token
    }
});

socket.on("connect", () => {
    console.log("Connected to WorkPilot Socket.IO!");
    console.log("Socket ID:", socket.id);
});

socket.on("notification:new", (notification) => {
    console.log("\nNEW REAL-TIME NOTIFICATION!");
    console.log(notification);
});

socket.on("connect_error", (error) => {
    console.log("Connection error:", error.message);
});

socket.on("disconnect", () => {
    console.log("Disconnected from server");
});