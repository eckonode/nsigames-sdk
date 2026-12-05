(() => {
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const sdk = window.AlamR;

  let playerY = 225;
  let targetY = 225;
  let score = 0;
  let best = 0;
  let paused = false;
  let tick = 0;
  const items = [];

  async function initSdk() {
    if (!sdk) return;
    await sdk.ready();
    const saved = await sdk.saves.load("best-score");
    if (typeof saved === "number" && Number.isFinite(saved)) {
      best = saved;
      bestEl.textContent = String(best);
    }
    sdk.on("pause", () => { paused = true; });
    sdk.on("resume", () => { paused = false; });
    sdk.mods.defineHook("onScore", (payload) => payload);
  }

  function spawnItem() {
    const isCore = Math.random() < 0.45;
    items.push({
      x: 820,
      y: 36 + Math.random() * 378,
      r: isCore ? 10 : 14,
      core: isCore,
      vx: 3.4 + Math.min(4, score * 0.08),
    });
  }

  function recordScore(delta) {
    const payload = sdk?.mods?.callHook ? sdk.mods.callHook("onScore", { delta }) : { delta };
    score += Number(payload?.delta ?? delta);
    scoreEl.textContent = String(score);
    if (score > best) {
      best = score;
      bestEl.textContent = String(best);
      if (sdk) sdk.saves.store("best-score", best);
    }
    if (score >= 10 && sdk) sdk.achievements.unlock("first-ten");
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") targetY -= 32;
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") targetY += 32;
    targetY = Math.max(24, Math.min(426, targetY));
  });

  canvas.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleY = canvas.height / rect.height;
    targetY = Math.max(24, Math.min(426, (e.clientY - rect.top) * scaleY));
  });

  function frame() {
    if (!paused) {
      tick += 1;
      if (tick % 32 === 0) spawnItem();
      playerY += (targetY - playerY) * 0.22;

      ctx.fillStyle = "#11151e";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#ff6b2b";
      ctx.beginPath();
      ctx.arc(96, playerY, 14, 0, Math.PI * 2);
      ctx.fill();

      for (let i = items.length - 1; i >= 0; i -= 1) {
        const it = items[i];
        it.x -= it.vx;
        ctx.fillStyle = it.core ? "#10b981" : "#ef4444";
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
        ctx.fill();

        const dx = it.x - 96;
        const dy = it.y - playerY;
        if (dx * dx + dy * dy <= (it.r + 14) * (it.r + 14)) {
          items.splice(i, 1);
          if (it.core) {
            recordScore(1);
          } else {
            score = 0;
            scoreEl.textContent = "0";
          }
          continue;
        }
        if (it.x < -30) items.splice(i, 1);
      }
    }
    requestAnimationFrame(frame);
  }

  initSdk();
  requestAnimationFrame(frame);
})();
