import { createServer } from 'node:http';
import express from 'express';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors({
  origin:'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
const server = createServer(app);
const io = new Server(server,{
    cors:{
        origin:'*',
        methods:['GET','POST']
    }
});
app.get('/', (req, res) => {
  res.send('<h1>Hello world</h1>');
});


const ROOM = 'group';
io.on('connection', (socket) => {
  console.log('a user connected',socket.id);

  socket.on("joinRoom",async (username)=>{
    console.log(`${username} is joining the room`);
    await socket.join(ROOM);
    //broadcast
    socket.to(ROOM).emit('roomNotice', username);
  });

  socket.on('chatMessage',(msg)=>{
    socket.to(ROOM).emit('chatMessage', msg);
  });

  socket.on('typing',(username)=>{
    socket.to(ROOM).emit('typing', username);
  });

  socket.on('stopTyping', (username)=>{
    socket.to(ROOM).emit('stopTyping', username);
  });
});

server.listen(3000, () => {
  console.log('server running at http://localhost:3000');
});