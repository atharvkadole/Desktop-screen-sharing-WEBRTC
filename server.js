// server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

const devices = {}; // { pin: socketId }

function generatePin() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

io.on("connection", (socket) => {
  // assign a unique 4-digit pin
  const pin = generatePin();
  devices[pin] = socket.id;

  // send pin to the client
  socket.emit("yourPin", pin);

  console.log(`Device connected with PIN ${pin}`);

  socket.on("disconnect", () => {
    delete devices[pin];
    console.log(`Device ${pin} disconnected`);
  });

  // forward signaling messages (offer, answer, candidate)
  socket.on("signal", ({ targetPin, data }) => {
    const targetSocketId = devices[targetPin];
    if (targetSocketId) {
      io.to(targetSocketId).emit("signal", { from: pin, data });
    } else {
      console.log(`PIN ${targetPin} not found`);
    }
  });
});

const PORT = 8080;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
