const STORAGE = { name: "electronicMailVisitorName", completed: "electronicMailCompletedMessages" };
function readCompleted() {
  try { return JSON.parse(localStorage.getItem(STORAGE.completed) || "[]"); }
  catch { return []; }
}
function saveCompleted(items) { localStorage.setItem(STORAGE.completed, JSON.stringify(items)); }

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  if (loginForm) loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("visitor-name").value.trim();
    if (!name) return;
    localStorage.setItem(STORAGE.name, name);
    window.location.href = "menu.html";
  });

  const decorMessages = [
    "A star. It seems harmless enough.", "Cloud storage? Not quite.",
    "An envelope with no return address.", "Someone left a star here.",
    "A tiny plant in a digital room.", "You found a suspicious question mark..."
  ];
  const symbols = [["✦","✧"],["☁","☂"],["✉","▱"],["★","☆"],["♧","♣"],["?","¿"]];
  document.querySelectorAll("[data-decor]").forEach((button) => {
    button.dataset.state = "a";
    button.addEventListener("click", () => {
      const index = Number(button.dataset.decor);
      const next = button.dataset.state === "a" ? "b" : "a";
      button.dataset.state = next;
      const sprite = button.querySelector("img");
      if (sprite) {
        const path = button.dataset[next === "a" ? "spriteA" : "spriteB"];
        if (path) sprite.src = path;
      } else {
        button.textContent = (symbols[index] || ["✦","✧"])[next === "a" ? 0 : 1];
      }
      const message = document.getElementById("decor-message");
      if (message) message.textContent = decorMessages[index] || "Nothing happened. Probably.";
    });
  });

  const collectionName = document.getElementById("collection-name");
  if (collectionName) {
    collectionName.textContent = localStorage.getItem(STORAGE.name) || "GUEST";
    const completed = readCompleted();
    document.getElementById("collection-count").textContent = `${completed.length} / 4`;
    const list = document.getElementById("collection-list");
    list.innerHTML = "";
    for (let id = 1; id <= 4; id++) {
      const item = document.createElement("li");
      item.textContent = `${completed.includes(id) ? "✓ COMPLETED" : "○ NOT COMPLETED"}  MAIL_0${id}`;
      list.appendChild(item);
    }
  }

  const title = document.getElementById("mail-title");
  if (title) {
    const params = new URLSearchParams(window.location.search);
    const id = Math.min(4, Math.max(1, Number(params.get("id")) || 1));
    title.textContent = `MAIL_0${id}`;
    document.getElementById("file-name").textContent = `MAIL_0${id}.VIEW`;
    document.getElementById("mail-indicator").textContent = `MAIL 0${id} OF 04`;

    const totalPages = 3;
    let page = 1;
    const updatePage = () => {
      document.getElementById("page-indicator").textContent = `PAGE ${page} / ${totalPages}`;
      document.getElementById("previous-page").disabled = page === 1;
      document.getElementById("next-page").disabled = page === totalPages;
      document.getElementById("previous-page").style.opacity = page === 1 ? ".45" : "1";
      document.getElementById("next-page").style.opacity = page === totalPages ? ".45" : "1";
      if (page === totalPages) {
        const completed = readCompleted();
        if (!completed.includes(id)) { completed.push(id); saveCompleted(completed); }
        const status = document.getElementById("completion-status");
        if (status) status.textContent = "✓ MESSAGE COMPLETED";
      }
    };
    document.getElementById("previous-page").addEventListener("click", () => {
      page = Math.max(1, page - 1); updatePage();
    });
    document.getElementById("next-page").addEventListener("click", () => {
      page = Math.min(totalPages, page + 1); updatePage();
    });
    updatePage();
    const status = document.getElementById("completion-status");
    if (status && readCompleted().includes(id)) status.textContent = "✓ ALREADY COMPLETED";
  }
});
