
document.addEventListener("DOMContentLoaded", () => {
  const state = {
    launched: true,
    stage: 1,
    totalClaims: 128,
    uniqueWallets: 91,
    latency: 0.38,
    sponsorUnlocks: 12,
    activityCount: 128,
    questName: "Birmingham Build Lab Quest",
    rewardName: "Build Lab Pass",
    feed: [
      {name:"Ava Turner", wallet:"9Rk2...Qf8", reward:"Build Lab Pass", points:50, time:"just now"},
      {name:"Noah Shah", wallet:"7Lr4...Pa1", reward:"Builder Badge", points:80, time:"32s ago"},
      {name:"Mina Okoro", wallet:"6Yg1...Tn6", reward:"Build Lab Pass", points:50, time:"1m ago"},
      {name:"Leo Smith", wallet:"3Qm8...Hp2", reward:"VIP Unlock", points:140, time:"3m ago"},
      {name:"Sara Khan", wallet:"5Xv2...Kp9", reward:"Build Lab Pass", points:50, time:"5m ago"}
    ],
    leaders: [
      {name:"Leo Smith", handle:"quest_alpha", points:140},
      {name:"Noah Shah", handle:"node_runner", points:120},
      {name:"Ava Turner", handle:"ava_builds", points:100},
      {name:"Mina Okoro", handle:"mina_zero", points:90},
      {name:"Sara Khan", handle:"sol_sara", points:80}
    ],
    barValues: [82, 68, 54]
  };

  const roster = [
    ["Ivy Chen","2Kt9...Lm3"],
    ["Daniel Musa","7Hz4...Yt4"],
    ["Jade Wilson","4Pv2...Ze7"],
    ["Emeka Obi","9Lt1...Rb5"],
    ["Hannah Ali","5Qm5...Ea9"],
    ["Caleb Jones","8Ss7...Ui1"],
    ["Aisha Bello","3Qe8...Dr6"],
    ["Tomi Ade","6Wp3...Xe4"],
    ["Milo Reed","1Lt2...Ab7"],
    ["Zain Patel","5Nr4...Tv8"]
  ];
  const rewardStages = [
    {reward:"Build Lab Pass", points:50, stageName:"Entry Claim", unlock:"Builder Badge challenge opens at 150 claims."},
    {reward:"Builder Badge", points:80, stageName:"Signal Stage", unlock:"Sponsor reward lane opens at 180 claims."},
    {reward:"VIP Access", points:120, stageName:"Momentum Stage", unlock:"Backstage sponsor unlock triggered."}
  ];

  const els = {
    launchBtn: document.querySelector("#launchQuest"),
    simulateBtn: document.querySelector("#simulateClaim"),
    burstBtn: document.querySelector("#burstClaim"),
    unlockBtn: document.querySelector("#unlockStage"),
    resetBtn: document.querySelector("#resetDemo"),
    liveStatus: document.querySelector("#liveStatus"),
    totalClaims: document.querySelectorAll("[data-total-claims]"),
    uniqueWallets: document.querySelectorAll("[data-unique-wallets]"),
    latency: document.querySelectorAll("[data-latency]"),
    sponsorUnlocks: document.querySelectorAll("[data-sponsor-unlocks]"),
    stageLabel: document.querySelectorAll("[data-stage-label]"),
    rewardName: document.querySelectorAll("[data-reward-name]"),
    unlockCopy: document.querySelectorAll("[data-unlock-copy]"),
    feed: document.querySelector("#activityFeed"),
    leaders: document.querySelector("#leaderboard"),
    mobileUser: document.querySelector("#mobileUser"),
    mobileWallet: document.querySelector("#mobileWallet"),
    mobileReward: document.querySelector("#mobileReward"),
    mobilePoints: document.querySelector("#mobilePoints"),
    mobileRank: document.querySelector("#mobileRank"),
    mobileStage: document.querySelector("#mobileStage"),
    phoneStatus: document.querySelector("#phoneStatus"),
    questTitle: document.querySelector("#questTitle"),
    questSub: document.querySelector("#questSub"),
    bars: document.querySelectorAll(".bar-fill"),
    logs: document.querySelector("#logline")
  };

  function seededPattern(seed = state.questName) {
    const grid = document.querySelector(".qr-grid");
    if (!grid) return;
    grid.innerHTML = "";
    let value = 0;
    for (let i = 0; i < seed.length; i++) value += seed.charCodeAt(i) * (i + 11);
    const reserved = new Set();
    const finder = [
      [0,0],[0,12],[12,0]
    ];
    finder.forEach(([r,c]) => {
      for (let y = r; y < r + 7; y++) {
        for (let x = c; x < c + 7; x++) {
          reserved.add(`${y}-${x}`);
        }
      }
    });
    for (let i = 0; i < 19 * 19; i++) {
      const row = Math.floor(i / 19);
      const col = i % 19;
      const cell = document.createElement("span");
      let on = false;
      if (reserved.has(`${row}-${col}`)) {
        const inFinder = (
          ((row < 7 && col < 7) || (row < 7 && col > 11) || (row > 11 && col < 7))
        );
        const localRow = row % 12;
        const localCol = col % 12;
        const edge = (localRow === 0 || localRow === 6 || localCol === 0 || localCol === 6);
        const inner = localRow >= 2 && localRow <= 4 && localCol >= 2 && localCol <= 4;
        on = inFinder && (edge || inner);
      } else {
        value = (value * 9301 + 49297) % 233280;
        on = value / 233280 > 0.52;
      }
      if (on) cell.classList.add("on");
      grid.appendChild(cell);
    }
  }

  function formatLatency(num) {
    return `${num.toFixed(2)}s`;
  }

  function renderStats() {
    els.totalClaims.forEach((el) => el.textContent = state.totalClaims.toLocaleString());
    els.uniqueWallets.forEach((el) => el.textContent = state.uniqueWallets.toLocaleString());
    els.latency.forEach((el) => el.textContent = formatLatency(state.latency));
    els.sponsorUnlocks.forEach((el) => el.textContent = state.sponsorUnlocks.toLocaleString());
    const stage = rewardStages[state.stage - 1];
    els.stageLabel.forEach((el) => el.textContent = `Stage ${state.stage} · ${stage.stageName}`);
    els.rewardName.forEach((el) => el.textContent = stage.reward);
    els.unlockCopy.forEach((el) => el.textContent = stage.unlock);
    if (els.questTitle) els.questTitle.textContent = state.questName;
    if (els.questSub) els.questSub.textContent = `Live on Solana · ${stage.stageName}`;
    const barTargets = [
      Math.min(96, 48 + state.stage * 16),
      Math.min(92, 40 + Math.floor(state.totalClaims / 4)),
      Math.min(88, 34 + state.sponsorUnlocks * 3)
    ];
    state.barValues = barTargets;
    els.bars.forEach((bar, idx) => {
      bar.style.width = `${barTargets[idx] || 0}%`;
    });
  }

  function renderFeed() {
    if (!els.feed) return;
    els.feed.innerHTML = "";
    state.feed.slice(0, 6).forEach((item) => {
      const wrap = document.createElement("div");
      wrap.className = "feed-item";
      wrap.innerHTML = `
        <div class="avatar">${item.name.split(" ").map(part => part[0]).join("").slice(0,2)}</div>
        <div>
          <strong>${item.name}</strong>
          <span>${item.wallet} · ${item.reward}</span>
        </div>
        <em>+${item.points}</em>
      `;
      els.feed.appendChild(wrap);
    });
  }

  function renderLeaders() {
    if (!els.leaders) return;
    const sorted = [...state.leaders].sort((a, b) => b.points - a.points).slice(0, 5);
    els.leaders.innerHTML = "";
    sorted.forEach((item, index) => {
      const wrap = document.createElement("div");
      wrap.className = "leader";
      wrap.innerHTML = `
        <div class="rank">${index + 1}</div>
        <div>
          <strong>${item.name}</strong>
          <span>@${item.handle}</span>
        </div>
        <em>${item.points} pts</em>
      `;
      els.leaders.appendChild(wrap);
    });
  }

  function renderLogs(message, accent = "System") {
    if (!els.logs) return;
    const now = new Date();
    const stamp = now.toLocaleTimeString([], {hour: "2-digit", minute:"2-digit", second:"2-digit"});
    const line = document.createElement("div");
    line.className = "log";
    line.innerHTML = `<span>${accent}</span><span>${message}</span><span>${stamp}</span>`;
    els.logs.prepend(line);
    while (els.logs.children.length > 5) {
      els.logs.removeChild(els.logs.lastChild);
    }
  }

  function syncMobile(lastClaim) {
    const sorted = [...state.leaders].sort((a,b) => b.points - a.points);
    const rank = sorted.findIndex((user) => user.name === lastClaim.name) + 1;
    if (els.mobileUser) els.mobileUser.textContent = lastClaim.name;
    if (els.mobileWallet) els.mobileWallet.textContent = lastClaim.wallet;
    if (els.mobileReward) els.mobileReward.textContent = lastClaim.reward;
    if (els.mobilePoints) els.mobilePoints.textContent = `${lastClaim.points} pts`;
    if (els.mobileRank) els.mobileRank.textContent = rank > 0 ? `#${rank}` : "—";
    if (els.mobileStage) els.mobileStage.textContent = `Stage ${state.stage}`;
    if (els.phoneStatus) {
      els.phoneStatus.textContent = "Claim confirmed";
      els.phoneStatus.style.color = "#c7ffe0";
    }
  }

  function setStatus(text, online = true) {
    if (!els.liveStatus) return;
    els.liveStatus.textContent = text;
    els.liveStatus.style.borderColor = online ? "rgba(106,255,176,.18)" : "rgba(255,95,142,.18)";
    els.liveStatus.style.color = online ? "#c7ffe0" : "#ffd1dc";
    els.liveStatus.style.background = online ? "rgba(28,43,34,.36)" : "rgba(67,24,36,.35)";
  }

  function launchQuest() {
    state.launched = true;
    setStatus("Live quest online", true);
    renderLogs("Quest channel opened for attendee scans.", "Launch");
    renderStats();
    seededPattern();
  }

  function addClaim(multiplier = 1) {
    if (!state.launched) {
      launchQuest();
    }
    const [name, wallet] = roster.shift();
    roster.push([name, wallet]);
    const rewardStage = rewardStages[state.stage - 1];
    const points = rewardStage.points + (multiplier > 1 ? 10 : 0);
    state.totalClaims += 1;
    state.uniqueWallets += 1;
    state.activityCount += 1;
    state.latency = Math.max(0.21, +(Math.random() * 0.23 + 0.19).toFixed(2));
    if (state.totalClaims % 6 === 0) {
      state.sponsorUnlocks += 1;
    }
    const leader = state.leaders.find((item) => item.name === name);
    if (leader) {
      leader.points += points;
    } else {
      state.leaders.push({
        name,
        handle: name.toLowerCase().replace(/\s+/g, "_"),
        points
      });
    }
    const claim = {
      name,
      wallet,
      reward: rewardStage.reward,
      points,
      time: "now"
    };
    state.feed.unshift(claim);
    if (state.feed.length > 8) state.feed.pop();
    renderStats();
    renderFeed();
    renderLeaders();
    syncMobile(claim);
    renderLogs(`${name} claimed ${rewardStage.reward} and earned ${points} points.`, "Claim");
  }

  function burstClaims() {
    let steps = 0;
    const pulse = setInterval(() => {
      addClaim(2);
      steps += 1;
      if (steps >= 4) clearInterval(pulse);
    }, 420);
    renderLogs("Triggered burst mode for crowd scan simulation.", "Burst");
  }

  function unlockStage() {
    state.stage = state.stage < rewardStages.length ? state.stage + 1 : 1;
    if (state.stage === 3) {
      state.sponsorUnlocks += 3;
    }
    renderStats();
    renderLogs(`Reward logic moved into ${rewardStages[state.stage - 1].stageName}.`, "Unlock");
    if (els.phoneStatus) {
      els.phoneStatus.textContent = "Next stage unlocked";
      els.phoneStatus.style.color = "#ffdca3";
    }
  }

  function resetDemo() {
    state.launched = true;
    state.stage = 1;
    state.totalClaims = 128;
    state.uniqueWallets = 91;
    state.latency = 0.38;
    state.sponsorUnlocks = 12;
    state.feed = [
      {name:"Ava Turner", wallet:"9Rk2...Qf8", reward:"Build Lab Pass", points:50, time:"just now"},
      {name:"Noah Shah", wallet:"7Lr4...Pa1", reward:"Builder Badge", points:80, time:"32s ago"},
      {name:"Mina Okoro", wallet:"6Yg1...Tn6", reward:"Build Lab Pass", points:50, time:"1m ago"},
      {name:"Leo Smith", wallet:"3Qm8...Hp2", reward:"VIP Unlock", points:140, time:"3m ago"},
      {name:"Sara Khan", wallet:"5Xv2...Kp9", reward:"Build Lab Pass", points:50, time:"5m ago"}
    ];
    state.leaders = [
      {name:"Leo Smith", handle:"quest_alpha", points:140},
      {name:"Noah Shah", handle:"node_runner", points:120},
      {name:"Ava Turner", handle:"ava_builds", points:100},
      {name:"Mina Okoro", handle:"mina_zero", points:90},
      {name:"Sara Khan", handle:"sol_sara", points:80}
    ];
    renderStats();
    renderFeed();
    renderLeaders();
    setStatus("Live quest online", true);
    syncMobile({name:"Ava Turner", wallet:"9Rk2...Qf8", reward:"Build Lab Pass", points:50});
    renderLogs("Demo state reset to launch baseline.", "Reset");
    seededPattern();
  }

  els.launchBtn?.addEventListener("click", launchQuest);
  els.simulateBtn?.addEventListener("click", () => addClaim());
  els.burstBtn?.addEventListener("click", burstClaims);
  els.unlockBtn?.addEventListener("click", unlockStage);
  els.resetBtn?.addEventListener("click", resetDemo);

  renderStats();
  renderFeed();
  renderLeaders();
  seededPattern();
  syncMobile({name:"Ava Turner", wallet:"9Rk2...Qf8", reward:"Build Lab Pass", points:50});
  renderLogs("QuestPass live event simulation loaded.", "Boot");
});
