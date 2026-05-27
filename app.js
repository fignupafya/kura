(() => {
  "use strict";

  const STORAGE_KEY = "kura.names.v1";

  const $ = (id) => document.getElementById(id);
  const form = $("add-form");
  const input = $("name-input");
  const list = $("name-list");
  const countEl = $("count");
  const clearBtn = $("clear-btn");
  const shuffleBtn = $("shuffle-btn");
  const resultList = $("result-list");
  const emptyHint = $("empty-hint");

  /** @type {string[]} */
  let names = loadNames();

  function loadNames() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
    } catch {
      return [];
    }
  }

  function saveNames() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(names));
    } catch {
      /* quota / private mode — ignore */
    }
  }

  /**
   * Cryptographically strong unbiased Fisher–Yates shuffle.
   * Falls back to Math.random when crypto is unavailable.
   */
  function shuffle(arr) {
    const a = arr.slice();
    const n = a.length;
    const hasCrypto =
      typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function";
    for (let i = n - 1; i > 0; i--) {
      const j = hasCrypto ? unbiasedIndex(i + 1) : Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Rejection-sampled uniform index in [0, range).
  function unbiasedIndex(range) {
    const max = 2 ** 32;
    const limit = max - (max % range);
    const buf = new Uint32Array(1);
    let x;
    do {
      crypto.getRandomValues(buf);
      x = buf[0];
    } while (x >= limit);
    return x % range;
  }

  function escapeHtml(s) {
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderNames() {
    list.innerHTML = "";
    if (names.length === 0) {
      const li = document.createElement("li");
      li.className = "name empty";
      li.style.opacity = "0.6";
      li.style.justifyContent = "center";
      li.textContent = "Henüz kimse eklenmedi.";
      list.appendChild(li);
    } else {
      for (let i = 0; i < names.length; i++) {
        const li = document.createElement("li");
        li.innerHTML =
          `<span class="name">${escapeHtml(names[i])}</span>` +
          `<button type="button" class="remove" data-index="${i}" aria-label="Sil">×</button>`;
        list.appendChild(li);
      }
    }
    countEl.textContent = `${names.length} kişi`;
    clearBtn.disabled = names.length === 0;
    shuffleBtn.disabled = names.length < 2;
    emptyHint.style.display = names.length < 2 ? "" : "none";
  }

  function renderResult(ordered) {
    resultList.innerHTML = "";
    for (const name of ordered) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="name">${escapeHtml(name)}</span>`;
      resultList.appendChild(li);
    }
    emptyHint.style.display = ordered.length === 0 ? "" : "none";
  }

  function addName(raw) {
    const name = raw.trim().replace(/\s+/g, " ");
    if (!name) return false;
    names.push(name);
    saveNames();
    renderNames();
    return true;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (addName(input.value)) {
      input.value = "";
      input.focus();
    }
  });

  list.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.classList.contains("remove")) return;
    const idx = Number(target.dataset.index);
    if (!Number.isInteger(idx)) return;
    names.splice(idx, 1);
    saveNames();
    renderNames();
  });

  clearBtn.addEventListener("click", () => {
    if (names.length === 0) return;
    if (!confirm("Tüm isimler silinsin mi?")) return;
    names = [];
    saveNames();
    renderNames();
    renderResult([]);
  });

  shuffleBtn.addEventListener("click", () => {
    if (names.length < 2) return;
    renderResult(shuffle(names));
  });

  renderNames();
  renderResult([]);
})();
