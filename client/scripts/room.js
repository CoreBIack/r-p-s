const roomId = window.location.pathname.split("/")[2]

const welcomeMessage = document.querySelector(".js-welcome-message")
welcomeMessage.textContent = `Welcome to room: ${roomId}`

const socket = io()
socket.emit("join-room", roomId, (role)=>{
  console.log(role)
  if(role === "Full"){
    window.location.href = "/"
    alert("Room if full")
    return
  }
  const playerRole = role
})

const activePlayers = document.getElementById("js-active-players")
const playersStatus = document.querySelector(".js-players-status")

socket.on("update-count",(count)=>{
  activePlayers.textContent = count
  if(count < 2){
    playersStatus.textContent = `Waiting for an opponent...`
  } else {
    playersStatus.textContent = `Players are ready, game is starting`
    setTimeout(()=>{
      playersStatus.textContent = ""
    }, 3000)
  }
})

const form = document.getElementById("js-form")
const messageBox = document.getElementById("js-message-box")
const chatlog = document.getElementById("js-chatlog")

form.addEventListener("submit", (event)=>{
  event.preventDefault()
    if(messageBox.value){
      socket.emit("chat message",messageBox.value)
      messageBox.value = "" 
    }
})
socket.on("chat message", (msg)=>{
  const li = document.createElement("li")
  li.textContent = msg
  console.log(li)
  chatlog.appendChild(li)
})
let roomHostMove = null
let roomGuestMove = null
document.querySelectorAll(".js-move-button").forEach((button)=>{
  button.addEventListener("click", ()=>{
    
    if (window.location.pathname.split("/")[1] === "room-host"){
      socket.emit("status-message", {identity:"room-host", move: button.dataset.move})
    } else if(window.location.pathname.split("/")[1] === "room-guest") {
      socket.emit("status-message", {identity:"room-guest", move: button.dataset.move})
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
    roomHostMove = data.move
  } else if(data.identity === "room-guest") {
    roomGuestMove = data.move
  }
  if(roomGuestMove && roomHostMove){
    const result = playGame(roomHostMove, roomGuestMove)
    if (result === "Tie"){
      score.tie++
    } else if(result === "Host"){
      score.host++
    }else if(result === "Guest"){
      score.guest++
    }

    roomGuestMove = null
    roomHostMove = null
    document.querySelectorAll(".js-player-move").forEach((div)=>{
      div.innerHTML = "Waiting for next move"
    })
    document.getElementById("js-scoreboard").innerHTML = `Score | Host:${score.host} Guest:${score.guest} Tie:${score.tie}`
  }

})

function playGame(roomHostMove, roomGuestMove){
  if(roomHostMove === roomGuestMove){
    return "Tie"
  } else {
    if(roomHostMove === "Rock" && roomGuestMove === "Scissors"){
      return "Host"
    } else if (roomHostMove === "Rock" && roomGuestMove === "Paper"){
      return "Guest"
    } else if (roomHostMove === "Paper" && roomGuestMove === "Rock"){
      return "Host"
    }else if (roomHostMove === "Paper" && roomGuestMove === "Scissors"){
      return "Guest"
    }else if (roomHostMove === "Scissors" && roomGuestMove === "Rock"){
      return "Guest"
    }else if (roomHostMove === "Scissors" && roomGuestMove === "Paper"){
      return "Host"
    }
  }
}