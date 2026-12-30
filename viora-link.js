// VIORA link check: wakes the Render backend and shows whether it is reachable.
// Chat messages are sent by app.js, so nothing here listens for messages.
(function () {
  const label = document.getElementById("status-text");
  const show = (msg) => { if (label) label.textContent = msg; };

  show("Connecting to Viora…");
  fetch("/api/health", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error("bad status"))))
    .then((d) => show(d.ai_configured ? "System ready" : "API key missing on server"))
    .catch(() => show("Server not reachable yet"));
})();
