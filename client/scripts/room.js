const roomId = window.location.pathname.split("/")[2]

document.querySelector(".js-welcome-message").innerHTML = `Welcome to room: ${roomId}`

const socket = io()

socket.emit("join-room", roomId)

socket.on("update-count",(count)=>{
  document.getElementById("active-players").innerHTML = count
  if(count < 2){
    document.querySelector(".js-player-count").innerHTML = `Waiting for an opponent...`
  } else {
    document.querySelector(".js-player-count").innerHTML = `Players are ready, game is starting`
    setTimeout(()=>{
      document.querySelector(".js-player-count").innerHTML = ""
    }, 3000)
  }
})

const form = document.getElementById("js-form")
const messageBox = document.getElementById("js-message-box")
const chatlog = document.getElementById("js-chatlog")

form.addEventListener("submit", (event)=>{
  event.preventDefault()
    if(messageBox.value){
      socket.emit("chat message",{message: messageBox.value, roomId})
      messageBox.value = "" 
    }
})
socket.on("chat message", (msg)=>{
  const li = document.createElement("li")
  li.textContent = msg
  console.log(li)
  chatlog.appendChild(li)
})
let room_host_move = null
let room_guest_move = null
document.querySelectorAll(".js-move-button").forEach((button)=>{
  button.addEventListener("click", ()=>{
    
    if (window.location.pathname.split("/")[1] === "room-host"){
      socket.emit("status-message", {identity:"room-host", move: button.dataset.move, roomId})
    } else if(window.location.pathname.split("/")[1] === "room-guest") {
      socket.emit("status-message", {identity:"room-guest", move: button.dataset.move, roomId})
    }
  })
})
let score = {
  host: 0,
  guest: 0, 
  tie: 0
}
socket.on("status-message", (data) =>{
  document.getElementById(`js-${data.identity}-move`).innerHTML = `${data.identity} made its move`
  if(data.identity === "room-host"){
    room_host_move = data.move
  } else if(data.identity === "room-guest") {
    room_guest_move = data.move
  }
  if(room_guest_move && room_host_move){
    const result = playGame(room_host_move, room_guest_move)
    if (result === "Tie"){
      score.tie++
    } else if(result === "Host"){
      score.host++
    }else if(result === "Guest"){
      score.guest++
    }

    room_guest_move = null
    room_host_move = null
    document.querySelectorAll(".js-player-move").forEach((div)=>{
      div.innerHTML = "Waiting for next move"
    })
    document.getElementById("js-scoreboard").innerHTML = `Score | Host:${score.host} Guest:${score.guest} Tie:${score.tie}`
  }

})

function playGame(room_host_move, room_guest_move){
  if(room_host_move === room_guest_move){
    return "Tie"
  } else {
    if(room_host_move === "Rock" && room_guest_move === "Scissors"){
      return "Host"
    } else if (room_host_move === "Rock" && room_guest_move === "Paper"){
      return "Guest"
    } else if (room_host_move === "Paper" && room_guest_move === "Rock"){
      return "Host"
    }else if (room_host_move === "Paper" && room_guest_move === "Scissors"){
      return "Guest"
    }else if (room_host_move === "Scissors" && room_guest_move === "Rock"){
      return "Guest"
    }else if (room_host_move === "Scissors" && room_guest_move === "Paper"){
      return "Host"
    }
  }
}