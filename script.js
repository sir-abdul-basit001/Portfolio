document.getElementById("cf").addEventListener("submit", function (e) {
  e.preventDefault()
  var t =
    "Hello, I am " +
    document.getElementById("n").value +
    ". Project: " +
    document.getElementById("s").value +
    ". " +
    document.getElementById("m").value
  window.open(
    "https://wa.me/923180102385?text=" + encodeURIComponent(t),
    "_blank",
  )
})
