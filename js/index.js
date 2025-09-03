(function () {
  "use strict";

  const SELECTORS = {
    card: ".card-item-ft",
    title: ".midle-text-list h1",
    number: ".stat .value",
    favBtn: ".hrd-img i",
    copyBtn: ".copy",
    callBtn: ".call",
    historyWrap: "#historyList",
    clearHistoryBtn: "#clearHistory",
    heartCount: "#heartCount",
    callCount: "#coinCount",
    copyCountSpan: "#heard-icon-bg span",
  };

  const KEYS = {
    favs: "hotline-favs-v1",
    history: "hotline-history-v1",
    copyCount: "hotline-copycount-v1",
  };

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  const slug = (s) =>
    String(s || "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");

  const cleanNumber = (raw) => {
    if (!raw) return "";
    const t = String(raw).trim();
    const keepPlus = t.startsWith("+");
    const digits = t.replace(/[^\d]/g, "");
    return keepPlus ? "+" + digits : digits;
  };

  const favSet = new Set(JSON.parse(localStorage.getItem(KEYS.favs) || "[]"));
  const loadHistory = () =>
    JSON.parse(localStorage.getItem(KEYS.history) || "[]");
  const saveHistory = (arr) =>
    localStorage.setItem(KEYS.history, JSON.stringify(arr));
  const getCopyCount = () => Number(localStorage.getItem(KEYS.copyCount) || 0);
  const setCopyCount = (n) => localStorage.setItem(KEYS.copyCount, String(n));

  function getCardInfo(card) {
    const name = $(SELECTORS.title, card)?.textContent?.trim() || "Unknown";
    const numText = $(SELECTORS.number, card)?.textContent || "";
    const num = cleanNumber(numText);
    const id = `${slug(name)}-${num || "na"}`;
    return { id, name, num };
  }

  function paintFav(card, isFav) {
    const icon = $(SELECTORS.favBtn, card);
    card.classList.toggle("is-fav", !!isFav);
    if (icon) {
      icon.classList.toggle("fa-regular", !isFav);
      icon.classList.toggle("fa-solid", !!isFav);
      icon.setAttribute("aria-pressed", String(!!isFav));
      icon.title = isFav ? "Remove from Favorites" : "Add to Favorites";
    }
  }

  function updateHeartCounter() {
    const el = $(SELECTORS.heartCount);
    if (el) el.textContent = String(favSet.size);
  }

  function updateCallCounter() {
    const el = $(SELECTORS.callCount);
    if (el) el.textContent = String(loadHistory().length || 100);
  }

  function updateCopyCounter() {
    const el = $(SELECTORS.copyCountSpan);
    if (el) el.textContent = String(getCopyCount());
  }

  async function copy(text) {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }

      const c = getCopyCount() + 1;
      setCopyCount(c);
      updateCopyCounter();
    } catch (e) {
      alert("Copy failed");
    }
  }

  function renderHistory() {
    const wrap = $(SELECTORS.historyWrap);
    if (!wrap) return;
    const list = loadHistory();
    wrap.innerHTML = "";
    list.forEach((item) => {
      const row = document.createElement("div");
      row.className = "call-history-list";
      row.innerHTML = `
        <div>
          <h1 class="call-history-">${item.name}</h1>
          <p>${item.num}</p>
        </div>
        <h4>${item.time}</h4>
      `;
      wrap.appendChild(row);
    });
  }

  const cards = $$(SELECTORS.card);
  cards.forEach((card) => {
    const { id } = getCardInfo(card);
    card.dataset.id = id;
    paintFav(card, favSet.has(id));
  });
  renderHistory();
  updateHeartCounter();
  updateCallCounter();
  updateCopyCounter();

  document.addEventListener("click", (e) => {
    const target = e.target;
    const card = target.closest(SELECTORS.card);

    if (target.closest(SELECTORS.favBtn) && card) {
      const { id } = getCardInfo(card);
      if (favSet.has(id)) favSet.delete(id);
      else favSet.add(id);
      localStorage.setItem(KEYS.favs, JSON.stringify([...favSet]));
      paintFav(card, favSet.has(id));
      updateHeartCounter();
      return;
    }

    if (target.closest(SELECTORS.copyBtn) && card) {
      const { num } = getCardInfo(card);
      if (num) {
        copy(num);
      }
      return;
    }

    if (target.closest(SELECTORS.callBtn) && card) {
      const { name, num } = getCardInfo(card);
      if (num) {
        window.location.href = `tel:${num}`;
        const list = loadHistory();
        list.unshift({ name, num, time: new Date().toLocaleTimeString() });
        saveHistory(list.slice(0, 100));
        renderHistory();
        updateCallCounter();
      }
      return;
    }

    if (target.closest(SELECTORS.clearHistoryBtn)) {
      saveHistory([]);
      renderHistory();
      updateCallCounter();
      return;
    }
  });

  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (
      t.closest(SELECTORS.favBtn) ||
      t.closest(SELECTORS.copyBtn) ||
      t.closest(SELECTORS.callBtn)
    ) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        t.click();
      }
    }
  });
})();
