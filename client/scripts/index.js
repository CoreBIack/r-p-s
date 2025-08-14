document.querySelector(".js-create-room-button").addEventListener("click", ()=>{
  window.location.href = `/room-host/${Date.now()}`
})

document.querySelector(".js-join-room").addEventListener("click", ()=>{
  const roomId = document.querySelector(".js-room-id").value
  window.location.href = `/room-guest/${roomId}`
})

