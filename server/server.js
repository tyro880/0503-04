const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const Game = require('./game');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

const game = new Game();
let playerCount = 0;
const MAX_PLAYERS = 2;

io.on('connection', (socket) => {
  console.log('A player connected:', socket.id);

  if (playerCount >= MAX_PLAYERS) {
    socket.emit('game_full');
    socket.disconnect();
    return;
  }

  playerCount++;
  const playerNumber = playerCount;
  const player = game.addPlayer(socket.id, playerNumber);

  socket.emit('player_join', {
    playerNumber,
    player: {
      id: player.id,
      number: player.number,
      x: player.x,
      y: player.y,
    },
  });

  io.emit('game_state', game.getGameState());

  socket.on('player_move', (direction) => {
    game.setPlayerDirection(socket.id, direction);
  });

  socket.on('place_bomb', () => {
    game.placeBomb(socket.id);
  });

  socket.on('disconnect', () => {
    console.log('A player disconnected:', socket.id);
    game.removePlayer(socket.id);
    playerCount--;
    io.emit('game_state', game.getGameState());
  });
});

setInterval(() => {
  if (playerCount > 0) {
    io.emit('game_state', game.getGameState());
  }
}, 1000 / 60);

game.startGameLoop();

const PORT = 3002;
server.listen(PORT, () => {
  console.log(`Bomberman server running on http://localhost:${PORT}`);
  console.log(`Waiting for ${MAX_PLAYERS} players...`);
});
