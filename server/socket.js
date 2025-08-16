function gameSockets (io, socket, activeRooms){
  console.log(socket.id)
  
  socket.on("join-room", (roomId, callback)=>{
    
    socket.data.roomId = roomId
    let role = ""
    if (!activeRooms[roomId]) {
      activeRooms[roomId] = { playerCount: 1 };
      role = "Host"
    } else {
      console.log(activeRooms[roomId].playerCount)
      if(activeRooms[roomId].playerCount >= 2){
        role = "Full"
        return callback(role)
      }else{
        role = "Guest"
        activeRooms[roomId].playerCount++
      }
    }
    socket.join(roomId);
    io.to(roomId).emit("update-count", activeRooms[roomId].playerCount)
    callback(role)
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
}
module.exports = gameSockets