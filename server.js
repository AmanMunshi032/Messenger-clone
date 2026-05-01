const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const rooms = {};

app.use(express.static('.'));

io.on('connection', (socket) => {
  socket.on('joinRoom', ({ name, room }) => {
    socket.join(room);
    socket.data.name = name;
    socket.data.room = room;
    if (!rooms[room]) rooms[room] = [];
    rooms[room].push(name);
    io.to(room).emit('userJoined', { name, count: rooms[room].length });
  });

  socket.on('message', ({ room, text }) => {
    io.to(room).emit('message', {
      name: socket.data.name,
      text,
      time: new Date().toLocaleTimeString('bn-BD', {hour:'2-digit', minute:'2-digit'})
    });
  });

  socket.on('disconnect', () => {
    const { name, room } = socket.data;
    if (room && rooms[room]) {
      rooms[room] = rooms[room].filter(n => n !== name);
      io.to(room).emit('userLeft', { name });
    }
  });
});

server.listen(3001, () => console.log('Server চলছে: http://localhost:3001'));