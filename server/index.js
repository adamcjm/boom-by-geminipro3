const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all for local dev
    methods: ["GET", "POST"]
  }
});

// Game State
let gameState = {
  endTime: null, // timestamp
  isExploded: false,
  isDefused: false,
  penaltySeconds: 0,
};

// Set target time to 6:00 PM today
function resetGame() {
  const now = new Date();
  const target = new Date();
  target.setHours(18, 0, 0, 0); // 18:00:00

  // If it's already past 6 PM, set for tomorrow (or keep it for testing)
  // For this game, we assume user plays before 6 PM.
  
  gameState = {
    endTime: target.getTime(),
    isExploded: false,
    isDefused: false,
    penaltySeconds: 0,
  };
}

resetGame();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Send initial state
  socket.emit('gameState', gameState);

  socket.on('requestSync', () => {
    socket.emit('gameState', gameState);
  });

  // Client reports a mistake (penalty)
  socket.on('mistake', (amount) => {
    gameState.penaltySeconds += amount || 60; // Default 1 min penalty
    io.emit('gameState', gameState);
  });

  // Client reports defuse success
  socket.on('defuse', () => {
    gameState.isDefused = true;
    io.emit('gameState', gameState);
  });
  
  // Client reports explosion
  socket.on('explode', () => {
    gameState.isExploded = true;
    io.emit('gameState', gameState);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 4006;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Target time set to: ${new Date(gameState.endTime).toLocaleTimeString()}`);
});
