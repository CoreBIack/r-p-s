const express = require("express")
const app = express()
const http = require("http")
const server = http.createServer(app)
const {Server} = require("socket.io")
const io = new Server(server)
const path = require("path")
const gameSockets = require("./socket")
const activeRooms = {}
app.use(express.static(path.join(__dirname, "../client")))

io.on("connection", socket =>{
  gameSockets(io, socket, activeRooms)
})

app.get("/room-guest/:roomId", (req,res)=>{  
  const roomId = req.params.roomId
  if (activeRooms[roomId])
  {
    res.sendFile(path.resolve(__dirname, "../client/room.html"))
  }else{
    res.end("room unavalible")
  }
})

app.get("/room-host/:roomId", (req,res)=>{
  
  res.sendFile(path.resolve(__dirname, "../client/room.html"))
})

server.listen(5000, ()=>{
  
  console.log("server is listening on port 5000...")
})
