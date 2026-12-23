(() => {
  const params = new URLSearchParams(window.location.search);
  const config = {
    loveName: params.get("name") || window.LOVE_CONFIG?.loveName || "Alfiya Sara",
    fromName: params.get("from") || window.LOVE_CONFIG?.fromName || "Binil",
    letterText:
      params.get("letter") ||
      window.LOVE_CONFIG?.letterText ||
      "You are my favorite hello and my hardest goodbye.",
    afterYesText:
      params.get("yes") ||
      window.LOVE_CONFIG?.afterYesText ||
      "She said yes. Forever starts now.",
  };

  const screens = {
    greeting: document.getElementById("greeting"),
    letter: document.getElementById("letter-section"),
    proposal: document.getElementById("proposal"),
    finale: document.getElementById("finale"),
  };

  const envelope = document.getElementById("envelope");
  const letterModal = document.getElementById("letter-modal");
  const letterQuote = document.getElementById("letter-quote");
  const loveTooBtn = document.getElementById("love-too-btn");
  const ringBox = document.getElementById("ring-box");
  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");
  const finaleText = document.getElementById("finale-text");
  const splashLayer = document.getElementById("heart-splash");

  const noPhrases = ["No", "Are you sure?", "Think again", "Pleaseee", "Nope?", "Catch me"];
  let noEscapeCount = 0;
  let yesClicks = 0;
  let proposalReady = false;
  let exploded = false;
  let lastNoEscape = 0;

  document.querySelectorAll("[data-love-name]").forEach((el) => {
    el.textContent = config.loveName;
  });
  document.querySelectorAll("[data-from-name]").forEach((el) => {
    el.textContent = config.fromName;
  });
  letterQuote.textContent = config.letterText;
  finaleText.textContent = config.afterYesText;
  document.title = `${config.loveName}, a letter for you`;

  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      const active = key === name;
      el.hidden = !active;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-hidden", active ? "false" : "true");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openLetter() {
    envelope.classList.add("is-open");
    window.setTimeout(() => {
      letterModal.hidden = false;
    }, 420);
  }

  function closeLetter() {
    letterModal.hidden = true;
  }

  function startProposal() {
    closeLetter();
    showScreen("proposal");
    window.setTimeout(() => {
      ringBox.classList.add("is-open");
      proposalReady = true;
    }, 350);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function moveNoButton() {
    if (!proposalReady || exploded) return;
    const now = Date.now();
    if (now - lastNoEscape < 180) return;
    lastNoEscape = now;

    const pad = 12;
    const rect = noBtn.getBoundingClientRect();
    const width = rect.width || 88;
    const height = rect.height || 48;
    const maxX = window.innerWidth - width - pad;
    const maxY = window.innerHeight - height - pad;
    const nextX = clamp(pad + Math.random() * Math.max(maxX - pad, 1), pad, Math.max(maxX, pad));
    const nextY = clamp(pad + Math.random() * Math.max(maxY - pad, 1), pad, Math.max(maxY, pad));

    noBtn.classList.add("is-escaping");
    noBtn.style.left = `${nextX}px`;
    noBtn.style.top = `${nextY}px`;
    noEscapeCount += 1;
    noBtn.textContent = noPhrases[Math.min(noEscapeCount, noPhrases.length - 1)];
    const shrink = Math.max(0.62, 1 - noEscapeCount * 0.06);
    noBtn.style.transform = `scale(${shrink})`;
  }

  function blockNo(event) {
    event.preventDefault();
    event.stopPropagation();
    moveNoButton();
  }

  function nearNoButton(x, y) {
    const rect = noBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.hypot(x - cx, y - cy) < 92;
  }

  function growYes() {
    if (exploded) return;
    yesClicks += 1;
    yesBtn.classList.add("is-growing");
    const scale = 1 + yesClicks * 0.22;
    yesBtn.style.setProperty("--yes-scale", String(scale));

    if (yesClicks >= 5) {
      explodeYes();
    }
  }

  function explodeYes() {
    exploded = true;
    const rect = yesBtn.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    yesBtn.style.opacity = "0";
    yesBtn.style.pointerEvents = "none";
    noBtn.style.display = "none";

    const hearts = ["💗", "❤️", "💖", "💕", "💘", "🩷", "♥️"];
    for (let i = 0; i < 28; i += 1) {
      const heart = document.createElement("span");
      heart.className = "splash-heart";
      heart.textContent = hearts[i % hearts.length];
      heart.style.left = `${originX}px`;
      heart.style.top = `${originY}px`;
      heart.style.setProperty("--dx", `${(Math.random() - 0.5) * 320}px`);
      heart.style.setProperty("--dy", `${(Math.random() - 0.7) * 340}px`);
      heart.style.setProperty("--rot", `${(Math.random() - 0.5) * 80}deg`);
      heart.style.color = i % 2 === 0 ? "#ff5d86" : "#e31c4a";
      splashLayer.appendChild(heart);
    }

    window.setTimeout(() => {
      splashLayer.innerHTML = "";
      showScreen("finale");
    }, 1100);
  }

  document.getElementById("open-greeting").addEventListener("click", () => {
    showScreen("letter");
  });

  envelope.addEventListener("click", openLetter);
  document.getElementById("seal").addEventListener("click", (event) => {
    event.stopPropagation();
    openLetter();
  });

  loveTooBtn.addEventListener("click", startProposal);
  yesBtn.addEventListener("click", growYes);

  ["pointerdown", "touchstart", "mousedown", "click"].forEach((type) => {
    noBtn.addEventListener(type, blockNo, { passive: false });
  });
  noBtn.addEventListener("mouseenter", moveNoButton);

  document.addEventListener(
    "pointermove",
    (event) => {
      if (!proposalReady || exploded || screens.proposal.hidden) return;
      if (nearNoButton(event.clientX, event.clientY)) moveNoButton();
    },
    { passive: true }
  );

  document.addEventListener(
    "touchstart",
    (event) => {
      if (!proposalReady || exploded || screens.proposal.hidden) return;
      const touch = event.touches[0];
      if (!touch) return;
      if (nearNoButton(touch.clientX, touch.clientY) || event.target === noBtn) {
        event.preventDefault();
        moveNoButton();
      }
    },
    { passive: false }
  );
})();
