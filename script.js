// Electronic Mail prototype interactions. This is local-browser demo storage only.
const STORAGE = {
  name: "electronicMailVisitorName",
  opened: "electronicMailOpenedMessages"
};

function readOpened() {
  try { return JSON.parse(localStorage.getItem(STORAGE.opened) || "[]"); }
  catch { return []; }
}

function saveOpened(items) {
  localStorage.setItem(STORAGE.opened, JSON.stringify(items));
}

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("visitor-name").value.trim();
      if (!name) return;
      localStorage.setItem(STORAGE.name, name);
      window.location.href = "menu.html";
    });
  }

  const decorButtons = document.querySelectorAll("[data-decor]");
  const decorMessages = [
    "A star. It seems harmless enough.",
    "Cloud storage? Not quite.",
    "An envelope with no return address.",
    "Someone left a star here.",
    "A tiny plant in a digital room.",
    "You found a suspicious question mark..."
  ];
  decorButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.decor);
      const symbols = ["✧", "☂", "✉", "☆", "♧", "¿"];
      button.textContent = symbols[index] || "✦";
      const message = document.getElementById("decor-message");
      if (message) message.textContent = decorMessages[index] || "Nothing happened. Probably.";
    });
  });

  const collectionName = document.getElementById("collection-name");
  if (collectionName) {
    collectionName.textContent = localStorage.getItem(STORAGE.name) || "GUEST";
    const opened = readOpened();
    document.getElementById("collection-count").textContent = `${opened.length} / 4`;
    const list = document.getElementById("collection-list");
    list.innerHTML = "";
    for (let id = 1; id <= 4; id++) {
      const item = document.createElement("li");
      item.textContent = `${opened.includes(id) ? "✓" : "○"} MAIL_0${id}`;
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
    const opened = readOpened();
    if (!opened.includes(id)) opened.push(id);
    saveOpened(opened);

    // Page controls are a working three-page demo. Replace the placeholder with real artwork later.
    let page = 1;
    const updatePage = () => {
      document.getElementById("page-indicator").textContent = `PAGE ${page} / 3`;
      document.getElementById("previous-page").disabled = page === 1;
      document.getElementById("next-page").disabled = page === 3;
      document.getElementById("previous-page").style.opacity = page === 1 ? ".45" : "1";
      document.getElementById("next-page").style.opacity = page === 3 ? ".45" : "1";
    };
    document.getElementById("previous-page").addEventListener("click", () => {
      page = Math.max(1, page - 1); updatePage();
    });
    document.getElementById("next-page").addEventListener("click", () => {
      page = Math.min(3, page + 1); updatePage();
    });
    updatePage();
  }
});
