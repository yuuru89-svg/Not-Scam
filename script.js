// ============================================================
// ELECTRONIC MAIL - ระบบหลัก
// แก้ข้อความ/หน้าตาได้ใน HTML และ style.css
// ส่วนนี้ดูแล Visitor ID, ประวัติการเข้าชม และ Collection
// ============================================================

const MAIL_COUNT = 4;
const MAIL_TOTAL_PAGES = 3;
const LOCAL_NAME_KEY = "electronicMailVisitorName";
const SESSION_KEY = "electronicMailSessionId";

// สร้างรหัส session สำหรับนับการเข้าชมหนึ่งครั้งต่อหนึ่งแท็บ/รอบการใช้งาน
function getSessionId() {
  let sessionId = sessionStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}

// ตรวจสอบว่ามี Anonymous User แล้วหรือยัง ถ้ายังให้ Firebase สร้างให้
async function getVisitor() {
  if (auth.currentUser) return auth.currentUser;
  const result = await auth.signInAnonymously();
  return result.user;
}

// บันทึกข้อมูลพื้นฐานและประวัติการเข้าชมลง Firestore
async function saveVisitorVisit(name) {
  const user = await getVisitor();
  const visitorRef = db.collection("visitors").doc(user.uid);
  const visitRef = visitorRef.collection("visits").doc(getSessionId());
  const cleanName = (name || localStorage.getItem(LOCAL_NAME_KEY) || "GUEST").trim().slice(0, 24);

  await db.runTransaction(async (transaction) => {
    const visitorSnap = await transaction.get(visitorRef);
    const visitSnap = await transaction.get(visitRef);

    // สร้าง/อัปเดตโปรไฟล์ผู้เข้าชม โดยใช้ UID ไม่ใช่ชื่อเป็นตัวแยกคน
    transaction.set(visitorRef, {
      visitorId: user.uid,
      name: cleanName || "GUEST",
      createdAt: visitorSnap.exists ? visitorSnap.data().createdAt : firebase.firestore.FieldValue.serverTimestamp(),
      lastVisitAt: firebase.firestore.FieldValue.serverTimestamp(),
      visitCount: (visitorSnap.exists ? (visitorSnap.data().visitCount || 0) : 0) + (visitSnap.exists ? 0 : 1),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    // หนึ่ง session จะถูกบันทึกเพียงครั้งเดียว แม้เปลี่ยนหลายหน้า
    if (!visitSnap.exists) {
      transaction.set(visitRef, {
        sessionId: getSessionId(),
        startedAt: firebase.firestore.FieldValue.serverTimestamp(),
        lastPage: location.pathname
      });
    } else {
      transaction.set(visitRef, { lastPage: location.pathname }, { merge: true });
    }
  });

  return user;
}

// อ่านสถานะความคืบหน้าของจดหมายทั้งหมดของผู้เข้าชมคนปัจจุบัน
async function getProgressCollection() {
  const user = await getVisitor();
  const snapshot = await db.collection("visitors").doc(user.uid)
    .collection("progress").get();
  const result = {};
  snapshot.forEach((doc) => { result[doc.id] = doc.data(); });
  return result;
}

// บันทึกความคืบหน้า โดย Completed จะเป็น true เมื่อไปถึงหน้าสุดท้ายเท่านั้น
async function saveMailProgress(mailId, currentPage, completed) {
  const user = await getVisitor();
  const progressRef = db.collection("visitors").doc(user.uid)
    .collection("progress").doc(`mail-${mailId}`);
  const old = await progressRef.get();
  const oldData = old.exists ? old.data() : {};
  const isCompleted = Boolean(oldData.completed || completed);

  await progressRef.set({
    mailId: Number(mailId),
    currentPage: Math.max(Number(oldData.currentPage || 1), Number(currentPage)),
    totalPages: MAIL_TOTAL_PAGES,
    completed: isCompleted,
    completedAt: isCompleted
      ? (oldData.completedAt || firebase.firestore.FieldValue.serverTimestamp())
      : null,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  }, { merge: true });
}

// แสดงผล Collection จากข้อมูลจริงใน Firestore
async function renderCollection() {
  const nameEl = document.getElementById("collection-name");
  if (!nameEl) return;

  const statusEl = document.getElementById("collection-status");
  try {
    const user = await saveVisitorVisit();
    const profile = await db.collection("visitors").doc(user.uid).get();
    nameEl.textContent = profile.exists ? (profile.data().name || "GUEST") : "GUEST";

    const progress = await getProgressCollection();
    const completedCount = Object.values(progress).filter((item) => item.completed).length;
    document.getElementById("collection-count").textContent = `${completedCount} / ${MAIL_COUNT}`;

    const list = document.getElementById("collection-list");
    list.innerHTML = "";
    for (let id = 1; id <= MAIL_COUNT; id++) {
      const item = progress[`mail-${id}`];
      const li = document.createElement("li");
      if (item && item.completed) li.textContent = `✓ COMPLETED  MAIL_0${id}`;
      else if (item && item.currentPage > 1) li.textContent = `◐ IN PROGRESS  MAIL_0${id} (PAGE ${item.currentPage}/${MAIL_TOTAL_PAGES})`;
      else li.textContent = `○ NOT STARTED  MAIL_0${id}`;
      list.appendChild(li);
    }
    if (statusEl) statusEl.textContent = "SYNCED WITH FIRESTORE";
  } catch (error) {
    console.error("Collection load failed:", error);
    if (statusEl) statusEl.textContent = "COULD NOT LOAD ONLINE DATA. CHECK FIREBASE SETUP.";
  }
}

// เริ่มทำงานหลัง DOM โหลดเสร็จ
document.addEventListener("DOMContentLoaded", async () => {
  // Welcome: รับชื่อ จากนั้นสร้าง/เรียก Anonymous Visitor และบันทึกลง Firestore
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    const input = document.getElementById("visitor-name");
    input.value = localStorage.getItem(LOCAL_NAME_KEY) || "";
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = input.value.trim().slice(0, 24);
      if (!name) return;
      const button = loginForm.querySelector("button");
      button.disabled = true;
      button.textContent = "CONNECTING...";
      try {
        localStorage.setItem(LOCAL_NAME_KEY, name);
        await saveVisitorVisit(name);
        location.href = "menu.html";
      } catch (error) {
        console.error("Visitor sign-in failed:", error);
        button.disabled = false;
        button.textContent = "ENTER ↗";
        alert("เชื่อมต่อ Firebase ไม่สำเร็จ ตรวจสอบการตั้งค่าและ Firestore Rules ก่อนนะ");
      }
    });
  }

  // บันทึกการเข้าชมหน้าเว็บ (หนึ่งครั้งต่อ session)
  if (!loginForm) {
    try { await saveVisitorVisit(); }
    catch (error) { console.error("Visit tracking failed:", error); }
  }

  // ของตกแต่ง: แต่ละชิ้นสลับ Sprite A/B แยกจากกัน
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

  // Collection page
  await renderCollection();

  // Mail reader: บันทึกความคืบหน้าออนไลน์
  const title = document.getElementById("mail-title");
  if (title) {
    const params = new URLSearchParams(location.search);
    const id = Math.min(MAIL_COUNT, Math.max(1, Number(params.get("id")) || 1));
    title.textContent = `MAIL_0${id}`;
    document.getElementById("file-name").textContent = `MAIL_0${id}.VIEW`;
    document.getElementById("mail-indicator").textContent = `MAIL 0${id} OF 0${MAIL_COUNT}`;

    let page = 1;
    const updatePage = async () => {
      document.getElementById("page-indicator").textContent = `PAGE ${page} / ${MAIL_TOTAL_PAGES}`;
      document.getElementById("previous-page").disabled = page === 1;
      document.getElementById("next-page").disabled = page === MAIL_TOTAL_PAGES;
      document.getElementById("previous-page").style.opacity = page === 1 ? ".45" : "1";
      document.getElementById("next-page").style.opacity = page === MAIL_TOTAL_PAGES ? ".45" : "1";

      const completed = page === MAIL_TOTAL_PAGES;
      try {
        await saveMailProgress(id, page, completed);
        const status = document.getElementById("completion-status");
        if (status) status.textContent = completed ? "✓ MESSAGE COMPLETED AND SAVED" : "PROGRESS SAVED";
      } catch (error) {
        console.error("Progress save failed:", error);
        const status = document.getElementById("completion-status");
        if (status) status.textContent = "PROGRESS NOT SYNCED. CHECK CONNECTION.";
      }
    };

    document.getElementById("previous-page").addEventListener("click", () => {
      page = Math.max(1, page - 1);
      updatePage();
    });
    document.getElementById("next-page").addEventListener("click", () => {
      page = Math.min(MAIL_TOTAL_PAGES, page + 1);
      updatePage();
    });
    updatePage();
  }
});
