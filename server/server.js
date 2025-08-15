const express = require("express")
const app = express()
const http = require("http")
const server = http.createServer(app)
const {Server} = require("socket.io")
const io = new Server(server)
const path = require("path")
const activeRooms = {}
app.use(express.static(path.join(__dirname, "../client")))

io.on("connection", socket =>{
  console.log(socket.id)
  
  socket.on("join-room", (roomId)=>{
    socket.data.roomId = roomId
    if (!activeRooms[roomId]) {
      activeRooms[roomId] = { playerCount: 1 };
    } else {
      activeRooms[roomId].playerCount++;
    }
    socket.join(roomId);
    io.to(roomId).emit("update-count", activeRooms[roomId].playerCount)
  })
  socket.on("disconnecting", ()=>{
    socket.rooms.forEach((roomId)=>{
      if (roomId === socket.id){
        return;
      }
      if (activeRooms[roomId]){
        activeRooms[roomId].playerCount--
      }
      if(activeRooms[roomId].playerCount < 1){
        delete activeRooms[roomId]
      } else{
        io.to(roomId).emit("update-count", activeRooms[roomId].playerCount)
      }
    })  
  })
  socket.on("chat message", (msg)=>{
    io.to(socket.data.roomId).emit("chat message", msg)
  })
  socket.on("status-message",(status)=>{
    io.to(socket.data.roomId).emit("status-message", status)
  })
})

app.get("/room-guest/:roomId", (req,res)=>{  
  if(activeRooms[req.params.roomId] && activeRooms[req.params.roomId].playerCount <= 2){
    res.sendFile(path.resolve(__dirname, "../client/room.html"))
  } else {
    res.end("Room unavailiable")
  }
})

app.get("/room-host/:roomId", (req,res)=>{
  res.sendFile(path.resolve(__dirname, "../client/room.html"))
})

server.listen(5000, ()=>{
  console.log("server is listening on port 5000...")
})
