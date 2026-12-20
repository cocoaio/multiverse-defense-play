const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const ASSET_REVISION = "101";
const LOW_POWER_DEVICE = document.documentElement.classList.contains("low-power-device")
  || (navigator.deviceMemory && navigator.deviceMemory <= 4)
  || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
const MOBILE_DEVICE = document.documentElement.classList.contains("mobile-device")
  || navigator.maxTouchPoints > 1
  || matchMedia("(pointer: coarse)").matches;
const COMPAT_ASSET_MODE = LOW_POWER_DEVICE || location.protocol === "file:";
const openingSplash = createAssetImage("./assets/opening-splash-v1.jpg", true);
function createAssetImage(src, eager = false, fallbackSrc = "") {
  const image = new Image();
  image.decoding = "async";
  image.fetchPriority = eager ? "high" : "auto";
  image.dataset.primarySrc = src;
  image.dataset.fallbackSrc = fallbackSrc;
  image.dataset.src = COMPAT_ASSET_MODE && fallbackSrc ? fallbackSrc : src;
  image.dataset.alternateSrc = image.dataset.src === src ? fallbackSrc : src;
  image.dataset.assetState = "idle";
  image.addEventListener("load", () => {
    image.dataset.assetState = "ready";
    image.dataset.recoveryPending = "false";
    image.dispatchEvent(new Event("assetready"));
  });
  image.addEventListener("error", () => {
    if (image.dataset.alternateSrc && image.dataset.alternateTried !== "true") {
      image.dataset.alternateTried = "true";
      image.src = image.dataset.alternateSrc;
      return;
    }
    image.dataset.assetState = "failed";
    image.dataset.recoveryPending = "false";
    image.dispatchEvent(new Event("assetfailed"));
  });
  if (eager) {
    image.dataset.assetState = "loading";
    image.src = image.dataset.src;
  }
  return image;
}

function isAssetRenderable(image) {
  return Boolean(image && image.complete && image.naturalWidth > 0 && image.naturalHeight > 0 && image.dataset.qaForceFallback !== "true");
}

function recoverAssetImage(image) {
  if (!image || image.dataset.recoveryPending === "true" || image.dataset.qaForceFallback === "true") return;
  image.dataset.recoveryPending = "true";
  image.dataset.assetState = "recovering";
  const canonical = image.dataset.primarySrc || image.dataset.src;
  window.setTimeout(() => {
    const separator = canonical.includes("?") ? "&" : "?";
    image.src = `${canonical}${separator}asset=${ASSET_REVISION}&recover=${Date.now()}`;
  }, 120);
}

function drawImageSafe(image, ...args) {
  if (!isAssetRenderable(image)) {
    recoverAssetImage(image);
    return false;
  }
  try {
    ctx.drawImage(image, ...args);
    return true;
  } catch (error) {
    image.dataset.assetState = "render-failed";
    recoverAssetImage(image);
    return false;
  }
}

function ensureImageLoaded(image) {
  if (image && !image.src) {
    image.dataset.assetState = "loading";
    image.src = image.dataset.src;
  }
  return image;
}

function waitForAsset(image, timeout = 8500) {
  ensureImageLoaded(image);
  if (image?.complete && image.naturalWidth) return image.decode?.().catch(() => {}).then(() => true) || Promise.resolve(true);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ready) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      image.removeEventListener("assetready", onReady);
      image.removeEventListener("assetfailed", onFailed);
      resolve(ready);
    };
    const onReady = () => image.decode?.().catch(() => {}).finally(() => finish(Boolean(image.naturalWidth))) || finish(Boolean(image.naturalWidth));
    const onFailed = () => finish(false);
    image.addEventListener("assetready", onReady);
    image.addEventListener("assetfailed", onFailed);
    const timer = setTimeout(() => finish(Boolean(image.complete && image.naturalWidth)), timeout);
  });
}

const heroAtlas = createAssetImage("./assets/posters/original/hero-archetypes-v1.webp", false, "./assets/fallback/posters/original/hero-archetypes-v1.png");
const enemyAtlas = createAssetImage("./assets/enemy-worlds-v1.webp", false, "./assets/fallback/enemy-worlds-v1.png");
const cityZombieAtlas = createAssetImage("./assets/city-zombies-v2.png", false, "./assets/fallback/city-zombies-v2.png");
const cultivatorHeroAtlas = createAssetImage("./assets/posters/original/cultivator-heroes-v1.webp", false, "./assets/fallback/posters/original/cultivator-heroes-v1.png");
const cultivatorEnemyAtlas = createAssetImage("./assets/cultivator-enemies-v3.png", false, "./assets/fallback/cultivator-enemies-v3.png");
const hospitalHeroAtlas = createAssetImage("./assets/posters/original/hospital-heroes-v1.webp", false, "./assets/fallback/posters/original/hospital-heroes-v1.png");
const hospitalBattlefield = createAssetImage("./assets/hospital-battlefield-v1.webp", false, "./assets/fallback/hospital-battlefield-v1.jpg");
const cityBattlefield = createAssetImage("./assets/city-battlefield-v1.webp", false, "./assets/fallback/city-battlefield-v1.jpg");
const snowBattlefield = createAssetImage("./assets/snow-battlefield-v1.webp", false, "./assets/fallback/snow-battlefield-v1.jpg");
const orbitBattlefield = createAssetImage("./assets/orbit-battlefield-v1.webp", false, "./assets/fallback/orbit-battlefield-v1.jpg");
const marsBattlefield = createAssetImage("./assets/mars-battlefield-v1.webp", false, "./assets/fallback/mars-battlefield-v1.jpg");
const moonBattlefield = createAssetImage("./assets/moon-battlefield-v1.webp", false, "./assets/fallback/moon-battlefield-v1.jpg");
const cultivationBattlefield = createAssetImage("./assets/cultivation-battlefield-v1.webp", false, "./assets/fallback/cultivation-battlefield-v1.jpg");
const cityHeroAtlas = createAssetImage("./assets/posters/original/city-heroes-v1.webp", false, "./assets/fallback/posters/original/city-heroes-v1.png");
const snowHeroAtlas = createAssetImage("./assets/posters/original/snow-heroes-v1.webp", false, "./assets/fallback/posters/original/snow-heroes-v1.png");
const orbitShipAtlas = createAssetImage("./assets/posters/original/orbit-ships-v1.webp", false, "./assets/fallback/posters/original/orbit-ships-v1.png");
const marsHeroAtlas = createAssetImage("./assets/posters/original/mars-heroes-v1.webp", false, "./assets/fallback/posters/original/mars-heroes-v1.png");
const moonHeroAtlas = createAssetImage("./assets/posters/original/moon-heroes-v1.webp", false, "./assets/fallback/posters/original/moon-heroes-v1.png");
const companionAtlas = createAssetImage("./assets/companions-v1.png", false);
const themeVfxAtlas = createAssetImage("./assets/theme-vfx-atlas-v1.webp", false);
const battlefieldTextures = { city: cityBattlefield, snow: snowBattlefield, hospital: hospitalBattlefield, orbit: orbitBattlefield, mars: marsBattlefield, moon: moonBattlefield, cultivation: cultivationBattlefield };
const sceneHeroAtlases = { city: cityHeroAtlas, snow: snowHeroAtlas, hospital: hospitalHeroAtlas, orbit: orbitShipAtlas, mars: marsHeroAtlas, moon: moonHeroAtlas, cultivation: cultivatorHeroAtlas };
const heroClassIds = ["melee", "ranger", "mage"];
const sceneIds = ["city", "snow", "hospital", "orbit", "mars", "moon", "cultivation"];
const sceneHeroSprites = Object.fromEntries(sceneIds.map((sceneId) => [sceneId, Object.fromEntries(heroClassIds.map((classId) => [classId, createAssetImage(`./assets/characters/${sceneId}/${classId}.png`)]))]));
const assetResolvedUrls = new Map();
const battlefieldPatternCache = new WeakMap();
const canvasWarmAssetCache = new WeakSet();
let sceneAssetWarmReport = { sceneId: null, warmed: 0, flushed: false, canvas: "0x0" };

const BOOT_ASSET_SIZES = {
  "./assets/opening-splash-v1.jpg": 642358,
  "./assets/command-center-v1.webp": 151822,
  "./assets/fallback/city-battlefield-v1.jpg": 328073, "./assets/fallback/cultivation-battlefield-v1.jpg": 370407,
  "./assets/fallback/hospital-battlefield-v1.jpg": 273070, "./assets/fallback/mars-battlefield-v1.jpg": 343644,
  "./assets/fallback/moon-battlefield-v1.jpg": 429205, "./assets/fallback/orbit-battlefield-v1.jpg": 313647,
  "./assets/fallback/snow-battlefield-v1.jpg": 330866, "./assets/fallback/enemy-worlds-v1.png": 84805,
  "./assets/fallback/city-zombies-v2.png": 89224, "./assets/fallback/cultivator-enemies-v3.png": 92419,
  "./assets/companions-v1.png": 126258,
  "./assets/theme-vfx-atlas-v1.webp": 571302,
  "./assets/characters/city/melee.png": 210289, "./assets/characters/city/ranger.png": 168452, "./assets/characters/city/mage.png": 215336,
  "./assets/characters/snow/melee.png": 186842, "./assets/characters/snow/ranger.png": 148178, "./assets/characters/snow/mage.png": 167037,
  "./assets/characters/hospital/melee.png": 138859, "./assets/characters/hospital/ranger.png": 120009, "./assets/characters/hospital/mage.png": 141436,
  "./assets/characters/orbit/melee.png": 116728, "./assets/characters/orbit/ranger.png": 84694, "./assets/characters/orbit/mage.png": 123872,
  "./assets/characters/mars/melee.png": 219892, "./assets/characters/mars/ranger.png": 179968, "./assets/characters/mars/mage.png": 201433,
  "./assets/characters/moon/melee.png": 217666, "./assets/characters/moon/ranger.png": 155638, "./assets/characters/moon/mage.png": 178939,
  "./assets/characters/cultivation/melee.png": 62394, "./assets/characters/cultivation/ranger.png": 64961, "./assets/characters/cultivation/mage.png": 69844,
};

const bootAssetTargets = new Map([
  ["./assets/opening-splash-v1.jpg", openingSplash],
  ["./assets/fallback/city-battlefield-v1.jpg", cityBattlefield], ["./assets/fallback/snow-battlefield-v1.jpg", snowBattlefield],
  ["./assets/fallback/hospital-battlefield-v1.jpg", hospitalBattlefield], ["./assets/fallback/orbit-battlefield-v1.jpg", orbitBattlefield],
  ["./assets/fallback/mars-battlefield-v1.jpg", marsBattlefield], ["./assets/fallback/moon-battlefield-v1.jpg", moonBattlefield],
  ["./assets/fallback/cultivation-battlefield-v1.jpg", cultivationBattlefield], ["./assets/fallback/enemy-worlds-v1.png", enemyAtlas],
  ["./assets/fallback/city-zombies-v2.png", cityZombieAtlas], ["./assets/fallback/cultivator-enemies-v3.png", cultivatorEnemyAtlas],
  ["./assets/companions-v1.png", companionAtlas],
  ["./assets/theme-vfx-atlas-v1.webp", themeVfxAtlas],
  ...sceneIds.flatMap((sceneId) => heroClassIds.map((classId) => [`./assets/characters/${sceneId}/${classId}.png`, sceneHeroSprites[sceneId][classId]])),
]);

function getHeroSprite(sceneId, classId) {
  return sceneHeroSprites[sceneId]?.[classId] || sceneHeroSprites.city.ranger;
}

function getResolvedAssetUrl(path) {
  return assetResolvedUrls.get(path) || path;
}

function setHeroElementSprite(element, sceneId, classId) {
  if (!element) return;
  const path = `./assets/characters/${sceneId}/${classId}.png`;
  element.classList.add("hero-single-sprite");
  element.dataset.classId = classId;
  element.style.backgroundImage = `url("${getResolvedAssetUrl(path)}")`;
}

function setSystemCardPortrait(element, sceneId, classId) {
  if (!element) return;
  const path = `./assets/characters/${sceneId}/${classId}.png`;
  element.dataset.classId = classId;
  element.style.backgroundImage = `url("${getResolvedAssetUrl(path)}")`;
}

async function purgeLegacyAssetCaches() {
  if (location.protocol === "file:") return;
  try {
    const registrations = await navigator.serviceWorker?.getRegistrations?.() || [];
    await Promise.all(registrations.map((registration) => registration.unregister()));
    const keys = "caches" in window ? await window.caches.keys() : [];
    await Promise.all(keys.filter((key) => key.startsWith("multiverse-defense-")).map((key) => window.caches.delete(key)));
  } catch (error) {
    // Cache cleanup is best-effort; network loading still proceeds.
  }
}

async function assignBootAsset(entry, url) {
  const image = bootAssetTargets.get(entry.path);
  assetResolvedUrls.set(entry.path, url);
  if (!image) return true;
  image.dataset.assetState = "loading";
  image.src = url;
  const ready = await waitForAsset(image, 20000);
  if (ready && image.decode) await image.decode().catch(() => {});
  if (ready && entry.path === "./assets/opening-splash-v1.jpg") {
    document.querySelector(".opening-keyart")?.style.setProperty("--opening-bg", `url("${url}")`);
  }
  return ready;
}

async function preloadAllGameAssets() {
  const screen = document.querySelector("#loadingScreen");
  const fill = document.querySelector("#loadingFill");
  const percent = document.querySelector("#loadingPercent");
  const bytes = document.querySelector("#loadingBytes");
  const label = document.querySelector("#loadingLabel");
  const profile = document.querySelector("#loadingProfile");
  const retry = document.querySelector("#loadingRetry");
  const continueButton = document.querySelector("#loadingContinue");
  const recovery = document.querySelector("#loadingRecovery");
  const note = document.querySelector("#loadingNote");
  const assets = Object.entries(BOOT_ASSET_SIZES).map(([path, size]) => ({ path, size }));
  const total = assets.reduce((sum, entry) => sum + entry.size, 0);
  let completed = 0;
  let degraded = false;
  const partial = new Map();
  const render = (name = "") => {
    const loaded = Math.min(total, completed + [...partial.values()].reduce((sum, value) => sum + value, 0));
    const ratio = total ? loaded / total : 1;
    fill.style.width = `${ratio * 100}%`;
    percent.textContent = `${Math.floor(ratio * 100)}%`;
    bytes.textContent = `${(loaded / 1048576).toFixed(2)} / ${(total / 1048576).toFixed(2)} MB`;
    if (name) label.textContent = `正在载入 ${name}`;
  };
  profile.textContent = LOW_POWER_DEVICE ? "手机省电档 · 30 FPS" : MOBILE_DEVICE ? "手机流畅档 · 60 FPS" : "标准画质 · 60 FPS";
  render("在线素材清单");

  async function loadOne(entry) {
    const displayName = entry.path.split("/").pop();
    for (let attempt = 0; attempt < 2; attempt += 1) {
      partial.set(entry.path, 0);
      render(displayName);
      try {
        if (location.protocol === "file:") {
          const ready = await assignBootAsset(entry, entry.path);
          if (!ready) throw new Error(`decode failed: ${entry.path}`);
        } else {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), LOW_POWER_DEVICE ? 26000 : 21000);
          const separator = entry.path.includes("?") ? "&" : "?";
          const assetUrl = `${entry.path}${separator}asset=${ASSET_REVISION}${attempt ? `&retry=${Date.now()}` : ""}`;
          const response = await fetch(assetUrl, { cache: "reload", signal: controller.signal }).finally(() => clearTimeout(timeout));
          if (!response.ok) throw new Error(`${response.status}: ${entry.path}`);
          const reader = response.body?.getReader();
          const chunks = [];
          let received = 0;
          if (reader) {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              chunks.push(value);
              received += value.byteLength;
              partial.set(entry.path, Math.min(entry.size, received));
              render(displayName);
            }
          } else chunks.push(new Uint8Array(await response.arrayBuffer()));
          // Keep critical art on a stable same-origin URL. iOS may evict decoded
          // images backed only by temporary blob URLs when the battle canvas grows.
          // The completed fetch is stored in the HTTP cache, so assigning the same
          // URL here does not normally transfer the file twice.
          const ready = await assignBootAsset(entry, assetUrl);
          if (!ready) throw new Error(`decode failed: ${entry.path}`);
        }
        partial.delete(entry.path);
        completed += entry.size;
        render(displayName);
        return true;
      } catch (error) {
        partial.delete(entry.path);
        if (attempt === 0) {
          label.textContent = `${displayName} 网络波动 · 自动重试`;
          await new Promise((resolve) => setTimeout(resolve, 380));
        }
      }
    }
    return false;
  }

  const queue = [...assets];
  const failed = [];
  const worker = async () => {
    while (queue.length) {
      const entry = queue.shift();
      if (!await loadOne(entry)) failed.push(entry);
    }
  };
  await Promise.all(Array.from({ length: LOW_POWER_DEVICE ? 2 : 4 }, worker));
  if (failed.length) {
    const failedMegabytes = failed.reduce((sum, entry) => sum + entry.size, 0) / 1048576;
    label.textContent = `${failed.length} 个素材未完成`;
    note.textContent = `网络未能完成 ${(failedMegabytes).toFixed(2)} MB 素材。可重试完整画面，或先用兼容画面进入游戏。`;
    recovery.classList.remove("hidden");
    const decision = await new Promise((resolve) => {
      const cleanup = () => { retry.removeEventListener("click", onRetry); continueButton.removeEventListener("click", onContinue); };
      const onRetry = () => { cleanup(); resolve("retry"); };
      const onContinue = () => { cleanup(); resolve("continue"); };
      retry.addEventListener("click", onRetry);
      continueButton.addEventListener("click", onContinue);
    });
    recovery.classList.add("hidden");
    if (decision === "retry") return preloadAllGameAssets();
    document.documentElement.classList.add("asset-degraded-mode", "low-power-device");
    screen.classList.add("degraded");
    degraded = true;
    window.__assetLoadReport = { mode: "degraded", failed: failed.map((entry) => entry.path) };
    label.textContent = "兼容画面已就绪 · 后台继续补载";
    profile.textContent = "兼容画质 · 30 FPS";
    completed = total;
    render();
  }
  completed = total;
  render();
  label.textContent = degraded ? "兼容画面已就绪" : "七界素材已就绪";
  await new Promise((resolve) => setTimeout(resolve, 260));
  screen.classList.add("ready");
  await new Promise((resolve) => setTimeout(resolve, 430));
  screen.classList.add("hidden");
}
function ensureSceneAssets(sceneId) {
  const assets = [
    battlefieldTextures[sceneId],
    ...Object.values(sceneHeroSprites[sceneId] || {}),
    sceneId === "cultivation" ? cultivatorEnemyAtlas : sceneId === "city" ? cityZombieAtlas : enemyAtlas,
    companionAtlas,
    themeVfxAtlas,
  ].filter(Boolean);
  assets.forEach(ensureImageLoaded);
  return assets;
}
async function prepareSceneAssets(sceneId) {
  const assets = ensureSceneAssets(sceneId);
  const results = await Promise.all(assets.map((asset) => waitForAsset(asset)));
  await Promise.all(assets.map((asset) => asset.decode?.().catch(() => {}) || Promise.resolve()));
  // Decoding alone does not guarantee that mobile Chrome/Safari has uploaded
  // the texture to the Canvas backing store. Prime each scene asset while the
  // loading modal is still visible so the first combat frame does not hitch.
  const scratch = document.createElement("canvas");
  // A tiny 8px draw only warms the decoded source on some desktop browsers.
  // Mobile Safari/Chrome may still upload and resample the full texture on the
  // first combat hit. Rasterize at representative battle size while the loadout
  // veil is still visible, then force one readback so the upload cannot leak
  // into the first live frame.
  scratch.width = LOW_POWER_DEVICE ? 292 : W;
  scratch.height = LOW_POWER_DEVICE ? 632 : H;
  const scratchContext = scratch.getContext("2d", { alpha: true });
  let warmed = 0;
  for (const asset of assets) {
    if (!scratchContext || !asset.naturalWidth || canvasWarmAssetCache.has(asset)) continue;
    try {
      const battlefield = asset === battlefieldTextures[sceneId];
      const vfxAtlas = asset === themeVfxAtlas;
      const targetWidth = battlefield ? scratch.width : vfxAtlas ? Math.min(292, scratch.width) : Math.min(196, scratch.width);
      const targetHeight = battlefield ? scratch.height : vfxAtlas ? Math.min(292, scratch.height) : Math.min(236, scratch.height);
      scratchContext.clearRect(0, 0, scratch.width, scratch.height);
      scratchContext.drawImage(asset, 0, 0, asset.naturalWidth, asset.naturalHeight, 0, 0, targetWidth, targetHeight);
      canvasWarmAssetCache.add(asset);
      warmed += 1;
    } catch (error) { /* The visible renderer retains its vector fallback. */ }
  }
  let flushed = false;
  if (scratchContext && warmed) {
    try { scratchContext.getImageData(0, 0, 1, 1); flushed = true; } catch (error) { /* Best-effort GPU upload fence. */ }
  }
  sceneAssetWarmReport = { sceneId, warmed, flushed, canvas: `${scratch.width}x${scratch.height}` };
  return results.every(Boolean);
}
const W = 390;
const H = 844;
const DPR = Math.min(window.devicePixelRatio || 1, MOBILE_DEVICE ? 1 : LOW_POWER_DEVICE ? 1 : 1.5);
canvas.width = W * DPR;
canvas.height = H * DPR;
ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

const $ = (selector) => document.querySelector(selector);
const ui = {
  login: $("#loginScreen"),
  guestLogin: $("#guestLoginButton"),
  hud: $("#hud"),
  home: $("#homeScreen"),
  upgrade: $("#upgradeScreen"),
  result: $("#resultScreen"),
  pauseOverlay: $("#pauseOverlay"),
  pauseResume: $("#pauseResumeButton"),
  pauseSettings: $("#pauseSettingsButton"),
  pauseExit: $("#pauseExitButton"),
  start: $("#startButton"),
  retry: $("#retryButton"),
  homeButton: $("#homeButton"),
  pause: $("#pauseButton"),
  mute: $("#muteButton"),
  settingsButton: $("#settingsButton"),
  settingsModal: $("#settingsModal"),
  settingsProfile: $("#settingsProfileText"),
  qualityChoices: $("#qualityChoices"),
  privacyLink: $("#privacyLink"),
  privacyDetails: $("#privacyDetails"),
  settingsDataStatus: $("#settingsDataStatus"),
  exportSave: $("#exportSaveButton"),
  resetSave: $("#resetSaveButton"),
  dataResetConfirm: $("#dataResetConfirm"),
  cancelReset: $("#cancelResetButton"),
  confirmReset: $("#confirmResetButton"),
  adminBadge: $("#adminBadge"),
  commanderRole: $("#commanderRoleText"),
  energyButton: $("#energyButton"),
  energyText: $("#energyText"),
  pulse: $("#pulseButton"),
  pulseCooldown: $("#pulseCooldown"),
  pulseHint: $("#pulseHint"),
  pulseName: $("#pulseName"),
  wave: $("#waveText"),
  mission: $("#missionText"),
  timer: $("#timerText"),
  runCoins: $("#runCoinText"),
  healthFill: $("#healthFill"),
  healthText: $("#healthText"),
  defenseLabel: $("#defenseLabel"),
  xpFill: $("#xpFill"),
  xpText: $("#xpText"),
  level: $("#levelText"),
  combo: $("#combo"),
  comboText: $("#comboText"),
  bossHud: $("#bossHud"),
  bossName: $("#bossName"),
  bossFill: $("#bossFill"),
  livesText: $("#livesText"),
  choices: $("#upgradeChoices"),
  metaUpgrades: $("#metaUpgrades"),
  clearedLevels: $("#clearedLevelText"),
  wins: $("#winsText"),
  bankCoins: $("#bankCoinText"),
  unlockedScenes: $("#unlockedSceneText"),
  commandTab: $("#commandTab"),
  worldTab: $("#worldTab"),
  baseTab: $("#baseTab"),
  armoryTab: $("#armoryTab"),
  commandPanel: $("#commandPanel"),
  worldPanel: $("#worldPanel"),
  basePanel: $("#basePanel"),
  armoryPanel: $("#armoryPanel"),
  gearCollection: $("#gearCollection"),
  petRoster: $("#petRoster"),
  divineGearCard: $("#divineGearCard"),
  equippedGear: $("#equippedGear"),
  armoryAvatarPreview: $("#armoryAvatarPreview"),
  wardrobeHeroName: $("#wardrobeHeroName"),
  wardrobeGearSet: $("#wardrobeGearSet"),
  wardrobeClassSwitch: $("#wardrobeClassSwitch"),
  gearInventory: $("#gearInventory"),
  inventoryCount: $("#inventoryCount"),
  unequipAllGear: $("#unequipAllGear"),
  gearPowerSummary: $("#gearPowerSummary"),
  gearPowerText: $("#gearPowerText"),
  gearBonusList: $("#gearBonusList"),
  accountLevel: $("#accountLevelText"),
  accountTitle: $("#accountTitleText"),
  accountProgress: $("#accountProgressFill"),
  profilePortrait: $("#profilePortrait"),
  lobbyChapter: $("#lobbyChapterText"),
  lobbyMission: $("#lobbyMissionText"),
  lobbyProgress: $("#lobbyProgressText"),
  lobbyHero: $("#lobbyHero"),
  lobbyClass: $("#lobbyClassName"),
  lobbyPower: $("#lobbyPowerText"),
  equippedCount: $("#equippedCountText"),
  openMap: $("#openMapButton"),
  quickArmory: $("#quickArmoryButton"),
  nextObjective: $("#nextObjectiveButton"),
  coinStoreButton: $("#coinStoreButton"),
  coinStoreModal: $("#coinStoreModal"),
  coinPacks: $("#coinPacks"),
  freeCoinAdButton: $("#freeCoinAdButton"),
  adModal: $("#adModal"),
  adTitle: $("#adTitle"),
  adCountdown: $("#adCountdown"),
  claimAdReward: $("#claimAdReward"),
  retentionModal: $("#retentionModal"),
  retentionKicker: $("#retentionKicker"),
  retentionTitle: $("#retentionTitle"),
  retentionContent: $("#retentionContent"),
  dailyRailBadge: $("#dailyRailBadge"),
  dailyRailAlert: $("#dailyRailAlert"),
  eventRailBadge: $("#eventRailBadge"),
  eventRailAlert: $("#eventRailAlert"),
  dungeonRailBadge: $("#dungeonRailBadge"),
  dungeonRailAlert: $("#dungeonRailAlert"),
  petDungeonRailBadge: $("#petDungeonRailBadge"),
  petDungeonRailAlert: $("#petDungeonRailAlert"),
  skinRailBadge: $("#skinRailBadge"),
  skinRailAlert: $("#skinRailAlert"),
  petDungeonShortcut: $("#petDungeonShortcut"),
  loadoutModal: $("#loadoutModal"),
  classChoices: $("#classChoices"),
  reviveModal: $("#reviveModal"),
  reviveKicker: $("#reviveKicker"),
  reviveTitle: $("#reviveTitle"),
  reviveDescription: $("#reviveDescription"),
  reviveAdButton: $("#reviveAdButton"),
  endEndlessButton: $("#endEndlessButton"),
  previousScene: $("#previousScene"),
  nextScene: $("#nextScene"),
  sceneCard: $("#sceneCard"),
  sceneIcon: $("#homeSceneIcon"),
  chapter: $("#chapterText"),
  sceneStatus: $("#sceneStatus"),
  sceneName: $("#sceneName"),
  sceneDescription: $("#sceneDescription"),
  sceneHero: $("#sceneHero"),
  sceneProgressFill: $("#sceneProgressFill"),
  sceneProgressText: $("#sceneProgressText"),
  levelGrid: $("#levelGrid"),
  levelModifier: $("#levelModifier"),
  missionDossier: $("#missionDossier"),
  dossierTitle: $("#dossierTitle"),
  dossierThreat: $("#dossierThreat"),
  dossierObjective: $("#dossierObjective"),
  dossierBoss: $("#dossierBoss"),
  dossierReward: $("#dossierReward"),
  dossierModifier: $("#dossierModifier"),
  dossierThreatFill: $("#dossierThreatFill"),
  startText: $("#startButtonText"),
  startHint: $("#startButtonHint"),
  resultBadge: $("#resultBadge"),
  resultTitle: $("#resultTitle"),
  resultSubtitle: $("#resultSubtitle"),
  resultTime: $("#resultTime"),
  resultKills: $("#resultKills"),
  resultCoins: $("#resultCoins"),
  resultLevel: $("#resultLevel"),
  resultLoot: $("#resultLoot"),
  resultActionText: $("#resultActionText"),
  toast: $("#toast"),
  tutorial: $("#tutorialOverlay"),
  tutorialStep: $("#tutorialStep"),
  tutorialIcon: $("#tutorialIcon"),
  tutorialTitle: $("#tutorialTitle"),
  tutorialDescription: $("#tutorialDescription"),
  tutorialProgress: $("#tutorialProgress"),
  tutorialAction: $("#tutorialActionButton"),
  tutorialSkip: $("#tutorialSkipButton"),
  tutorialReplay: $("#tutorialReplayButton"),
};

const TOTAL_WAVES = 6;
const LEVELS_PER_SCENE = 12;
const QA_MODE = new URLSearchParams(location.search).get("qa") === "internal";
const ADMIN_MODE = new URLSearchParams(location.search).get("admin") === "owner";
const STORAGE_KEY = ADMIN_MODE ? "multiverse-defense-admin-v1" : "multiverse-defense-save-v5";
const PREFERENCES_KEY = "multiverse-defense-preferences-v1";
const defaultPreferences = { quality: "auto", sfx: true, haptics: true, damageNumbers: true, reduceMotion: false };
function loadPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(PREFERENCES_KEY) || "null");
    return { ...defaultPreferences, ...(stored && typeof stored === "object" ? stored : {}) };
  } catch (error) {
    return { ...defaultPreferences };
  }
}
let preferences = loadPreferences();
function savePreferences() {
  try { localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences)); } catch (error) { /* Settings still apply for this session. */ }
}
const BASE_Y = 752;
function getPerformanceProfile() {
  if (preferences.quality === "smooth") {
    return LOW_POWER_DEVICE
      ? { name: "流畅优先 · 30 FPS", qualityCeiling: .5, qualityFloor: .34, enemyCap: 30, targetFps: 30, trailLength: 2 }
      : MOBILE_DEVICE
        ? { name: "流畅优先 · 60 FPS", qualityCeiling: .66, qualityFloor: .44, enemyCap: 38, targetFps: 60, trailLength: 4 }
        : { name: "流畅优先 · 60 FPS", qualityCeiling: .76, qualityFloor: .5, enemyCap: 62, targetFps: 60, trailLength: 7 };
  }
  if (preferences.quality === "quality") {
    return LOW_POWER_DEVICE
      ? { name: "精美模式 · 30 FPS", qualityCeiling: .72, qualityFloor: .46, enemyCap: 42, targetFps: 30, trailLength: 5 }
      : MOBILE_DEVICE
        ? { name: "精美模式 · 60 FPS", qualityCeiling: .9, qualityFloor: .56, enemyCap: 58, targetFps: 60, trailLength: 9 }
        : { name: "精美模式 · 60 FPS", qualityCeiling: 1, qualityFloor: .62, enemyCap: 84, targetFps: 60, trailLength: 14 };
  }
  return LOW_POWER_DEVICE
    ? { name: "自动适配 · 省电", qualityCeiling: .56, qualityFloor: .38, enemyCap: 34, targetFps: 30, trailLength: 3 }
    : MOBILE_DEVICE
      ? { name: "自动适配 · 流畅", qualityCeiling: .76, qualityFloor: .5, enemyCap: 44, targetFps: 60, trailLength: 6 }
      : { name: "自动适配 · 标准", qualityCeiling: .84, qualityFloor: .54, enemyCap: 64, targetFps: 60, trailLength: 8 };
}
let PERFORMANCE_PROFILE = getPerformanceProfile();
const EFFECT_LIMITS = LOW_POWER_DEVICE
  ? { particles: 96, floaters: 24, bursts: 22, shockwaves: 18, corpses: 22, xpDrops: 56, medkits: 12, bullets: 82 }
  : MOBILE_DEVICE
    ? { particles: 148, floaters: 32, bursts: 34, shockwaves: 26, corpses: 34, xpDrops: 76, medkits: 15, bullets: 112 }
    : { particles: 360, floaters: 62, bursts: 82, shockwaves: 64, corpses: 90, xpDrops: 150, medkits: 24, bullets: 200 };
const EFFECT_MINIMUMS = { particles: 44, floaters: 14, bursts: 12, shockwaves: 10, corpses: 14, xpDrops: 34, medkits: 8, bullets: 48 };
function applyPerformanceEnvelope(performanceState, resetQuality = false) {
  if (!performanceState) return;
  performanceState.qualityCeiling = PERFORMANCE_PROFILE.qualityCeiling;
  performanceState.qualityFloor = PERFORMANCE_PROFILE.qualityFloor;
  performanceState.targetFps = PERFORMANCE_PROFILE.targetFps;
  performanceState.quality = resetQuality
    ? PERFORMANCE_PROFILE.qualityCeiling
    : Math.min(performanceState.qualityCeiling, Math.max(performanceState.qualityFloor, performanceState.quality));
}
function getDynamicEffectLimit(key) {
  const base = EFFECT_LIMITS[key];
  if (!game?.performance || !Number.isFinite(base)) return base;
  const quality = Math.min(1, Math.max(.3, game.performance.quality));
  const pressure = game.performance.slowFrames >= 10 ? .6 : game.performance.slowFrames >= 4 ? .78 : 1;
  const scale = Math.min(1, (.48 + quality * .52) * pressure);
  return Math.max(EFFECT_MINIMUMS[key] || 1, Math.round(base * scale));
}
function retainInPlace(items, keep) {
  let writeIndex = 0;
  for (let readIndex = 0; readIndex < items.length; readIndex += 1) {
    const item = items[readIndex];
    if (keep(item, readIndex)) items[writeIndex++] = item;
  }
  items.length = writeIndex;
  return items;
}
const keepUncollected = (item) => !item.collected;
const keepAlive = (item) => item.life > 0;
const keepTimedZone = (item) => item.time > 0;
const keepNotDead = (item) => !item.dead;
const keepActiveMedkit = (item) => !item.collected && item.age < 22;
const keepBossWarning = (item) => !item.detonated || item.life > 0;
const keepAirstrike = (item) => !item.exploded || item.life > 0;
function allowExpensiveGlow() {
  return !LOW_POWER_DEVICE && (game?.performance?.quality ?? 1) >= .64;
}
const ENEMY_GRID_SIZE = 128;
const enemyGridKey = (x, y) => (x + 32768) * 65536 + y + 32768;

const scenes = [
  {
    id: "city", chapter: "第一章", name: "沦陷都市", shortName: "都市", icon: "☣", hero: "♜",
    description: "沿街区推进，夺回被感染者占领的城市核心。",
    player: "自动炮台", enemy: "感染者", boss: "变异暴君", defense: "城墙", pulse: "电磁脉冲", pulseIcon: "ϟ",
    colors: { top: "#07130e", mid: "#172b1d", bottom: "#08110c", grid: "#8db875", wall: "#53665a", dark: "#18241c", shot: "#efff8b", hit: "#a8e767" },
    palette: ["#78bd58", "#d2ae55", "#8a8068", "#9f73c9", "#b985d9", "#b9433d"],
  },
  {
    id: "snow", chapter: "第二章", name: "极地雪原", shortName: "雪原", icon: "❄", hero: "☃",
    description: "穿越暴风雪营地，由雪球先锋守住极地补给线。",
    player: "雪球先锋", enemy: "冰原异变体", boss: "冰封巨兽", defense: "补给线", pulse: "雪崩冲击", pulseIcon: "❄",
    colors: { top: "#081824", mid: "#284a5c", bottom: "#d9edf1", grid: "#c7eaf1", wall: "#d8edf0", dark: "#183444", shot: "#eafbff", hit: "#a7efff" },
    palette: ["#79c8dd", "#e9d58d", "#7896a8", "#9ab7ef", "#c0ddff", "#477da4"],
  },
  {
    id: "hospital", chapter: "第三章", name: "隔离医院", shortName: "医院", icon: "✚", hero: "⚕",
    description: "进入污染病区，医生用抗体弹药清除变异病原体。",
    player: "白衣医生", enemy: "变异病原体", boss: "超级病毒株", defense: "隔离门", pulse: "强效消杀", pulseIcon: "✚",
    colors: { top: "#061714", mid: "#16423a", bottom: "#d8e9e3", grid: "#76b9aa", wall: "#dbe9e3", dark: "#15332c", shot: "#7fffd4", hit: "#58e3b5" },
    palette: ["#55d3ad", "#ffca68", "#4f9e91", "#da70b1", "#f2a7d3", "#a83b75"],
  },
  {
    id: "orbit", chapter: "第四章", name: "近地轨道", shortName: "轨道", icon: "✦", hero: "▲",
    description: "驾驶曙光号离开大气层，拦截逼近空间站的虫群。",
    player: "曙光飞船", enemy: "虚空虫群", boss: "星噬母舰", defense: "空间站", pulse: "引力震荡", pulseIcon: "◎",
    colors: { top: "#030510", mid: "#10143a", bottom: "#090c20", grid: "#6767ca", wall: "#384064", dark: "#11152c", shot: "#8df5ff", hit: "#9d8dff" },
    palette: ["#7d74d6", "#58d5df", "#676baa", "#bd61d6", "#d28bea", "#7b3ea6"],
  },
  {
    id: "mars", chapter: "第五章", name: "火星前哨", shortName: "火星", icon: "◉", hero: "♢",
    description: "在赤色沙暴中启动探路者炮车，击退火星原生族群。",
    player: "探路者炮车", enemy: "火星原生体", boss: "赤岩酋长", defense: "前哨站", pulse: "太阳风暴", pulseIcon: "☀",
    colors: { top: "#180805", mid: "#61291f", bottom: "#8b4930", grid: "#c67a50", wall: "#83472f", dark: "#321711", shot: "#ffd075", hit: "#ff9d5d" },
    palette: ["#74a75a", "#e5b45b", "#8e6e4b", "#9d69b8", "#c98ce0", "#6e9b45"],
  },
  {
    id: "moon", chapter: "第六章", name: "月面遗迹", shortName: "月面", icon: "☾", hero: "♙",
    description: "深入静海遗迹，月兔机甲迎战苏醒的远古守卫。",
    player: "月兔机甲", enemy: "月面守卫", boss: "静海泰坦", defense: "月面基地", pulse: "月震波", pulseIcon: "◌",
    colors: { top: "#070711", mid: "#23233b", bottom: "#55556b", grid: "#9c9bbd", wall: "#69697b", dark: "#222232", shot: "#f0edff", hit: "#c9c4ff" },
    palette: ["#a6a5c4", "#d8c67f", "#72718f", "#8d80bf", "#bbb2df", "#625995"],
  },
  {
    id: "cultivation", chapter: "无尽之境", name: "太虚仙域", shortName: "仙域", icon: "☯", hero: "剑",
    description: "修为无限增长，在宗门战场迎战源源不断的剑修、符修与高阶宗主。",
    player: "御剑修士", enemy: "太虚修士", boss: "太虚宗主", defense: "护山大阵", pulse: "万剑归宗", pulseIcon: "剑", endless: true,
    colors: { top: "#061311", mid: "#17443c", bottom: "#9ab7a4", grid: "#87caaa", wall: "#557468", dark: "#142a24", shot: "#d7ffbd", hit: "#83efbd" },
    palette: ["#67b98c", "#e8d27c", "#698f83", "#a878d0", "#d495bd", "#b7594d"],
  },
];

// The command centre remembers a fitting operator for every world instead of
// forcing one global (usually melee) poster onto all seven themes.
const sceneDefaultClasses = {
  city: "ranger",
  snow: "melee",
  hospital: "ranger",
  orbit: "melee",
  mars: "ranger",
  moon: "mage",
  cultivation: "ranger",
};

// Enemies do not share a recolored projectile set. Each battlefield has its
// own silhouette, motion and on-hit language so a player can identify danger
// from the attack itself, even while the screen is crowded.
const enemySkillThemes = {
  city: { rangedStyle: "scrapBolt", casterStyle: "toxicGlob", rangedName: "锈蚀弩钉", casterName: "腐化毒囊", effect: "corrosion", curve: .08 },
  snow: { rangedStyle: "iceShard", casterStyle: "frostOrb", rangedName: "冰棱投枪", casterName: "极寒霜核", effect: "frost", curve: -.12 },
  hospital: { rangedStyle: "serumNeedle", casterStyle: "viralOrb", rangedName: "污染针刺", casterName: "病毒孢囊", effect: "contaminate", curve: .17 },
  orbit: { rangedStyle: "plasmaDart", casterStyle: "voidOrb", rangedName: "等离子矛", casterName: "虚空引力雷", effect: "gravity", curve: .24 },
  mars: { rangedStyle: "boneSpear", casterStyle: "magmaOrb", rangedName: "赤岩骨矛", casterName: "熔核喷吐", effect: "burn", curve: -.1 },
  moon: { rangedStyle: "lunarShard", casterStyle: "gravityOrb", rangedName: "月岩裂片", casterName: "静海重力球", effect: "gravity", curve: -.22 },
  cultivation: { rangedStyle: "flyingSword", casterStyle: "talisman", rangedName: "追魂飞剑", casterName: "镇灵法符", effect: "seal", curve: .14 },
};

// Close-range enemies communicate danger through their body and held material,
// not a generic range ring. The profile also drives the actual contact burst so
// windup, motion and impact speak the same visual language in every world.
const enemyMeleeAttackProfiles = {
  city: { name: "感染撕袭", motif: "claw", color: "#ff735b", accent: "#ffd1a2", fx: "powerArc", material: "alloy" },
  snow: { name: "冰爪碎击", motif: "frostClaw", color: "#9cecff", accent: "#f2fdff", fx: "snowball", material: "ice" },
  hospital: { name: "毒膜扑噬", motif: "membrane", color: "#62f0bb", accent: "#eafff6", fx: "serum", material: "membrane" },
  orbit: { name: "虫钳突袭", motif: "pincer", color: "#85eaff", accent: "#c3a7ff", fx: "plasma", material: "alloy" },
  mars: { name: "熔岩骨刃", motif: "talon", color: "#ff8a45", accent: "#ffe19a", fx: "flameArc", material: "stone" },
  moon: { name: "伺服重拳", motif: "piston", color: "#cfc9ff", accent: "#f8f6ff", fx: "gravityArc", material: "ceramic" },
  cultivation: { name: "破罡剑斩", motif: "sword", color: "#f0d889", accent: "#efffe7", fx: "qiArc", material: "spirit" },
};

// The first contact is art-directed per battlefield. These profiles are used
// by both the enemy ingress lane and the screen-space threat card, so the
// opening reads as part of the world instead of three actors popping in at the
// edge of the camera.
const openingIncursionProfiles = {
  city: { code: "BREACH 03", title: "三号街口失守", detail: "感染群沿破损封锁线压入", motif: "barricade", color: "#d9ff72", danger: "#ff6b4e", angles: [2.72, .42, 1.48] },
  snow: { code: "WHITEOUT", title: "暴风雪中有巨影", detail: "冰原异变体踏碎冻结补给线", motif: "glacier", color: "#dffbff", danger: "#79dcff", angles: [-2.42, -.72, -1.58] },
  hospital: { code: "BIOHAZARD", title: "隔离舱密封失效", detail: "高危病原体正穿透无菌走廊", motif: "quarantine", color: "#93ffd8", danger: "#ff5f91", angles: [3.02, .12, -1.5] },
  orbit: { code: "VOID CONTACT", title: "虫群跃迁信号锁定", detail: "三组虚空目标切入近地航道", motif: "warp", color: "#8ff6ff", danger: "#c67dff", angles: [-2.64, -.48, 1.56] },
  mars: { code: "RED DUST", title: "沙暴生命反应激增", detail: "原生体正越过前哨警戒环", motif: "dust", color: "#ffd178", danger: "#ff6849", angles: [2.5, .65, -1.62] },
  moon: { code: "SEA OF SILENCE", title: "静海遗迹开始苏醒", detail: "远古守卫沿重力裂隙逼近", motif: "gravity", color: "#eeeaff", danger: "#9e91ff", angles: [-2.72, -.35, 1.62] },
  cultivation: { code: "TAIXU DOMAIN", title: "护山剑域遭到叩阵", detail: "太虚修士踏云越过宗门界碑", motif: "inkgate", color: "#ddffe2", danger: "#e9c977", angles: [2.76, .36, -1.54] },
};

function getOpeningIncursionProfile(sceneId = game?.scene?.id || "city") {
  return openingIncursionProfiles[sceneId] || openingIncursionProfiles.city;
}

const bossPhaseThemes = {
  city: ["暴君苏醒", "血肉超载", "毁城狂怒"],
  snow: ["冰甲凝结", "极寒暴走", "永冻灾厄"],
  hospital: ["毒株增殖", "病变扩散", "终末感染"],
  orbit: ["母舰锁定", "虫巢裂变", "星噬坍缩"],
  mars: ["赤岩战意", "熔核沸腾", "末日喷发"],
  moon: ["泰坦苏醒", "静海共振", "月陨终局"],
  cultivation: ["宗主试剑", "道域全开", "万劫归一"],
};

const bossSignatureProfiles = {
  city: { type: "mutantClaws", action: "暴君裂地", color: "#ff654f", motion: "pounce" },
  snow: { type: "glacierFists", action: "冰拳震原", color: "#d9fbff", motion: "doubleSlam" },
  hospital: { type: "viralTendrils", action: "毒株增殖", color: "#8dffd3", motion: "bloom" },
  orbit: { type: "carrierCannons", action: "母舰齐射", color: "#8cecff", motion: "broadside" },
  mars: { type: "magmaHammer", action: "熔岩战槌", color: "#ff9b58", motion: "hammerFall" },
  moon: { type: "gravityArms", action: "泰坦引力臂", color: "#d9d5ff", motion: "gravityPress" },
  cultivation: { type: "swordHalo", action: "宗主剑轮", color: "#d8ffe0", motion: "swordCommand" },
};

// A boss special must read as one physical action: the held weapon or limb
// commits first, its force travels across the battlefield, and the same
// material remains embedded in the damaged terrain. These profiles deliberately
// change geometry, not just hue, so every world keeps its own attack language.
const bossAttackBridgeProfiles = {
  city: { motif: "clawGouge", color: "#ff7355", accent: "#ffd2a1" },
  snow: { motif: "glacierRidge", color: "#a8efff", accent: "#f4fdff" },
  hospital: { motif: "viralArtery", color: "#5ff0b8", accent: "#ff7190" },
  orbit: { motif: "carrierRail", color: "#78e9ff", accent: "#f2f7ff" },
  mars: { motif: "magmaFault", color: "#ff733e", accent: "#ffd173" },
  moon: { motif: "gravityTether", color: "#b8adff", accent: "#f5f2ff" },
  cultivation: { motif: "inkSwordPath", color: "#e7d28c", accent: "#dffff0" },
};

function getBossAttackBridgeProfile(sceneId = game?.scene?.id || "city") {
  return bossAttackBridgeProfiles[sceneId] || bossAttackBridgeProfiles.city;
}

const bossDefeatProfiles = {
  city: { title: "暴君失衡", detail: "血肉装甲崩裂，街区威胁解除", mode: "collapse", color: "#ff6a55" },
  snow: { title: "冰核破碎", detail: "巨兽冻结成晶，随后崩解为霜尘", mode: "shatter", color: "#d8fbff" },
  hospital: { title: "毒株失活", detail: "超级病毒膜溶解，污染指数归零", mode: "dissolve", color: "#8bffd1" },
  orbit: { title: "母舰解体", detail: "核心熄火，残骸脱离空间站轨道", mode: "wreck", color: "#83eaff" },
  mars: { title: "熔核冷却", detail: "赤岩酋长龟裂，熔岩重新凝固", mode: "crumble", color: "#ff9b58" },
  moon: { title: "泰坦停机", detail: "引力臂失压，远古核心进入静默", mode: "shutdown", color: "#d8d4ff" },
  cultivation: { title: "道域破灭", detail: "宗主剑轮尽碎，残余灵气回归修士", mode: "ascend", color: "#ddffe4" },
};

const bossDamageProfiles = {
  city: { mode: "fleshArmor", label: "血肉破甲", primary: "#ff6a55", secondary: "#53191b" },
  snow: { mode: "icePlate", label: "冰甲崩裂", primary: "#d8fbff", secondary: "#4f9eb8" },
  hospital: { mode: "membraneRupture", label: "毒膜溃破", primary: "#8bffd1", secondary: "#226d58" },
  orbit: { mode: "hullBreach", label: "舰体失压", primary: "#83eaff", secondary: "#182d59" },
  mars: { mode: "magmaCrack", label: "岩甲熔裂", primary: "#ff9b58", secondary: "#55241c" },
  moon: { mode: "ceramicFracture", label: "月甲断层", primary: "#d8d4ff", secondary: "#393758" },
  cultivation: { mode: "daoFracture", label: "道衣破损", primary: "#ddffe4", secondary: "#77613a" },
};

const corpseDeathProfiles = {
  city: { mode: "gore", color: "#9d4d43" },
  snow: { mode: "freeze", color: "#c9f5ff" },
  hospital: { mode: "lysis", color: "#8bffd1" },
  orbit: { mode: "wreck", color: "#83eaff" },
  mars: { mode: "ember", color: "#ff8d55" },
  moon: { mode: "depower", color: "#d8d4ff" },
  cultivation: { mode: "spirit", color: "#ddffe4" },
};

const impactMaterialProfiles = {
  city: { material: "flesh", color: "#ff6c42", debris: "chip" },
  snow: { material: "ice", color: "#d9fbff", debris: "shard" },
  hospital: { material: "membrane", color: "#72ffd0", debris: "spore" },
  orbit: { material: "alloy", color: "#6deaff", debris: "chip" },
  mars: { material: "stone", color: "#ff9b58", debris: "shard" },
  moon: { material: "ceramic", color: "#d8d4ff", debris: "chip" },
  cultivation: { material: "spirit", color: "#ddffe4", debris: "glyph" },
};

// Theme is the first visual decision; class only changes how that theme is
// delivered. Every normal attack, impact and terrain mark reads from this
// table so worlds never collapse back into the same rings with new colours.
const themeCombatProfiles = {
  city: { atlas: 0, name: "废城动能", primary: "#ff9a52", secondary: "#ff4d37", motif: "rubble", scar: "ruins" },
  snow: { atlas: 1, name: "极光冰裂", primary: "#dffbff", secondary: "#72dfff", motif: "frost", scar: "snowCrater" },
  hospital: { atlas: 2, name: "抗体裂解", primary: "#9affdf", secondary: "#3bd9bd", motif: "helix", scar: "bioBreach" },
  orbit: { atlas: 3, name: "星舰磁轨", primary: "#dce9ff", secondary: "#668cff", motif: "starlance", scar: "hullBreach" },
  mars: { atlas: 4, name: "赤星熔断", primary: "#ffd078", secondary: "#ff5d35", motif: "magma", scar: "moltenCrater" },
  moon: { atlas: 5, name: "月尘引潮", primary: "#eeeaff", secondary: "#a27bff", motif: "gravity", scar: "lunarCrater" },
  cultivation: { atlas: 6, name: "太虚墨剑", primary: "#fff0ae", secondary: "#63e8b0", motif: "ink", scar: "spiritRift" },
};

function getThemeCombatProfile(sceneId = game?.scene?.id || "city") {
  return themeCombatProfiles[sceneId] || themeCombatProfiles.city;
}

const hitReactionSoundProfiles = {
  slash: { frequency: 185, type: "sawtooth", duration: .072, endMultiplier: .42 },
  ballistic: { frequency: 132, type: "square", duration: .046, endMultiplier: .68 },
  crush: { frequency: 64, type: "sawtooth", duration: .11, endMultiplier: .38 },
  elemental: { frequency: 360, type: "sine", duration: .09, endMultiplier: 1.55 },
};

const hitMaterialSoundProfiles = {
  flesh: { frequency: 92, type: "triangle", duration: .065, endMultiplier: .56 },
  ice: { frequency: 940, type: "triangle", duration: .09, endMultiplier: 1.12 },
  membrane: { frequency: 270, type: "sine", duration: .078, endMultiplier: .48 },
  alloy: { frequency: 1180, type: "square", duration: .052, endMultiplier: .36 },
  stone: { frequency: 82, type: "sawtooth", duration: .105, endMultiplier: .44 },
  ceramic: { frequency: 820, type: "triangle", duration: .082, endMultiplier: .7 },
  spirit: { frequency: 520, type: "sine", duration: .115, endMultiplier: 1.7 },
};

function getEnemySkillTheme(sceneId = game?.scene?.id || "city") {
  return enemySkillThemes[sceneId] || enemySkillThemes.city;
}

function getEnemyMeleeAttackProfile(sceneId = game?.scene?.id || "city") {
  return enemyMeleeAttackProfiles[sceneId] || enemyMeleeAttackProfiles.city;
}

function getBossPhaseName(phase, sceneId = game?.scene?.id || "city") {
  return (bossPhaseThemes[sceneId] || bossPhaseThemes.city)[Math.max(0, Math.min(2, phase - 1))];
}

function getBossSignature(sceneId = game?.scene?.id || "city") {
  return bossSignatureProfiles[sceneId] || bossSignatureProfiles.city;
}

function getBossDefeatProfile(sceneId = game?.scene?.id || "city") {
  return bossDefeatProfiles[sceneId] || bossDefeatProfiles.city;
}

function getBossDamageProfile(sceneId = game?.scene?.id || "city") {
  return bossDamageProfiles[sceneId] || bossDamageProfiles.city;
}

function getCorpseDeathProfile(sceneId = game?.scene?.id || "city") {
  return corpseDeathProfiles[sceneId] || corpseDeathProfiles.city;
}

function getImpactMaterialProfile(sceneId = game?.scene?.id || "city") {
  return impactMaterialProfiles[sceneId] || impactMaterialProfiles.city;
}

const cultivationDomains = [
  { name: "宗门外山门", boss: "守山剑魁", accent: "#9be8ba", motif: "gate" },
  { name: "云海试剑台", boss: "飞虹剑尊", accent: "#b9fff2", motif: "swords" },
  { name: "镇魔野岭", boss: "赤煞魔君", accent: "#ff806d", motif: "wild" },
  { name: "飞升大殿", boss: "九霄殿主", accent: "#ffe39a", motif: "hall" },
  { name: "太虚星渊", boss: "星罗道祖", accent: "#c9a7ff", motif: "stars" },
  { name: "天门劫海", boss: "万劫天尊", accent: "#b7dcff", motif: "storm" },
];

const levelModifiers = [
  { max: 3, name: "前沿侦察", detail: "标准敌群", hp: 1, speed: 1, spawn: 1 },
  { max: 6, name: "疾行增援", detail: "移动速度提高", hp: 1.03, speed: 1.13, spawn: 1.04 },
  { max: 9, name: "重甲压境", detail: "重型单位增多", hp: 1.12, speed: 1, spawn: 1.07 },
  { max: 11, name: "精英浪潮", detail: "双重增援", hp: 1.16, speed: 1.06, spawn: 1.16 },
  { max: 12, name: "章节决战", detail: "首领全面强化", hp: 1.22, speed: 1.08, spawn: 1.18 },
];

const classWeaponVisuals = {
  melee: { id: "class-melee", name: "职业近战武器", visual: "blade" },
  ranger: { id: "class-ranger", name: "职业远程武器", visual: "pulse" },
  mage: { id: "class-mage", name: "职业施法媒介", visual: "magic" },
};

const classDefinitions = [
  { id: "melee", icon: "⚔", name: "战士 · 裂刃", color: "#ff8a64", ultimateName: "裁决圣剑", ultimateIcon: "剑", description: "生命 +42%，伤害均衡；短射程环斩，依靠走位贴身清场。", health: 1.42, damage: 1.08, moveSpeed: 142, interval: .7, count: 5, pierce: 3, explosion: 0, radius: 48, slow: 0, crit: .03, speed: 540, life: .28, spread: .34, style: "blade" },
  { id: "ranger", icon: "⌖", name: "远战 · 追猎", color: "#77eeff", ultimateName: "天穹飞艇", ultimateIcon: "✈", description: "生命均衡、单发伤害较低；拥有最高射程和稳定穿透。", health: 1, damage: .74, moveSpeed: 156, interval: .88, count: 1, pierce: 2, explosion: .05, radius: 50, slow: 0, crit: .1, speed: 680, life: 2.1, spread: .04, style: "shot" },
  { id: "mage", icon: "✧", name: "法师 · 星咒", color: "#c993ff", ultimateName: "星界禁咒", ultimateIcon: "✧", description: "生命 -32%，伤害 +68%；中等射程，擅长范围爆破与减速。", health: .68, damage: 1.68, moveSpeed: 148, interval: 1.12, count: 3, pierce: 0, explosion: .3, radius: 72, slow: .22, crit: .08, speed: 430, life: 1.3, spread: .12, style: "orb" },
];

const sceneClassProfiles = {
  city: {
    melee: { name: "破障突击员", short: "突击员", description: "动力刃近身破阵，高生命并能震退感染群。", color: "#ff8a64", fx: "powerArc", ultimateType: "breach", ultimateName: "天罚动力刃", ultimateIcon: "刃" },
    ranger: { name: "街区神射手", short: "神射手", description: "磁轨步枪远距点杀，以贯穿弹清理尸潮。", color: "#77eeff", fx: "tracer", ultimateType: "droneBarrage", ultimateName: "无人机火力网", ultimateIcon: "机" },
    mage: { name: "电弧工程师", short: "工程师", description: "部署高压电弧核心，范围连锁但自身防护较弱。", color: "#c8a2ff", fx: "tesla", ultimateType: "teslaStorm", ultimateName: "全城电涌", ultimateIcon: "电" },
  },
  snow: {
    melee: { name: "极地破冰手", short: "破冰手", description: "挥动寒冰重锤近身破阵，落锤打散冻原敌群。", color: "#dff8ff", fx: "snowball", ultimateType: "avalanche", ultimateName: "雪崩重锤", ultimateIcon: "雪" },
    ranger: { name: "雪原投掷手", short: "投掷手", description: "远距投射高速冰矛，射程最长且稳定穿透。", color: "#87e7ff", fx: "icicle", ultimateType: "auroraSpears", ultimateName: "极光冰矛阵", ultimateIcon: "冰" },
    mage: { name: "低温工程师", short: "低温师", description: "释放冷凝爆弹和液氮云，擅长范围冻结。", color: "#a8c8ff", fx: "cryo", ultimateType: "blizzard", ultimateName: "零度暴风眼", ultimateIcon: "零" },
  },
  hospital: {
    melee: { name: "隔离区重装员", short: "重装员", description: "防爆盾配合高压消杀棍，顶住病原体冲击。", color: "#9ff4e1", fx: "disinfectant", ultimateType: "deconRush", ultimateName: "强压消杀冲锋", ultimateIcon: "盾" },
    ranger: { name: "抗体战地医生", short: "战地医生", description: "注射步枪精准投送抗体，安全距离持续净化。", color: "#73eaff", fx: "antibody", ultimateType: "antibodyRain", ultimateName: "抗体蜂群投送", ultimateIcon: "抗" },
    mage: { name: "生化研究员", short: "研究员", description: "混合裂解试剂形成反应区，高伤害但防护较低。", color: "#72ffd0", fx: "serum", ultimateType: "sterilePurge", ultimateName: "全域净化协议", ultimateIcon: "净" },
  },
  orbit: {
    melee: { name: "星核重载舰", short: "重载舰", description: "舰体保持稳定，由可收缩星系球环绕撞击虫群。", color: "#82dcff", fx: "galaxyOrbit", ultimateType: "galaxyOverdrive", ultimateName: "星系潮汐过载", ultimateIcon: "星", life: .34, count: 1 },
    ranger: { name: "磁轨歼击舰", short: "歼击舰", description: "超远距舰载磁轨齐射，贯穿虫群编队。", color: "#77eeff", fx: "laser", ultimateType: "railSalvo", ultimateName: "轨道炮齐射", ultimateIcon: "轨" },
    mage: { name: "蜂群无人母舰", short: "无人母舰", description: "释放智能无人机和脉冲雷，覆盖大范围空域。", color: "#bda0ff", fx: "drone", ultimateType: "swarmProtocol", ultimateName: "蜂群湮灭协议", ultimateIcon: "群" },
  },
  mars: {
    melee: { name: "赤砂装甲兵", short: "装甲兵", description: "挥动热能战斧近身清场，厚重装甲适合硬撼。", color: "#ff9d69", fx: "flameArc", ultimateType: "faultline", ultimateName: "熔岩断层", ultimateIcon: "岩" },
    ranger: { name: "荒原轨炮手", short: "轨炮手", description: "火星合金弹远程贯穿，保持机动火力。", color: "#ffd276", fx: "rail", ultimateType: "marsBarrage", ultimateName: "前哨饱和轰炸", ultimateIcon: "炮" },
    mage: { name: "等离子技师", short: "等离子师", description: "投射不稳定等离子团，制造高热范围爆破。", color: "#ff8fc7", fx: "plasma", ultimateType: "solarCore", ultimateName: "太阳风暴核心", ultimateIcon: "核" },
  },
  moon: {
    melee: { name: "月兔重锤机", short: "重锤机", description: "挥动引力重锤近战，落锤冲击可击退月面守卫。", color: "#e9e8ff", fx: "gravityArc", ultimateType: "moonQuake", ultimateName: "月震裁决", ultimateIcon: "震" },
    ranger: { name: "静海巡猎者", short: "巡猎者", description: "真空脉冲枪超远锁定，弹道稳定而清晰。", color: "#aeeaff", fx: "lunarBolt", ultimateType: "lunarSupport", ultimateName: "环月火力支援", ultimateIcon: "月" },
    mage: { name: "重力场技师", short: "重力师", description: "操纵局部重力井牵制敌人，以坍缩波范围杀伤。", color: "#c4b7ff", fx: "graviton", ultimateType: "gravityCollapse", ultimateName: "静海重力坍缩", ultimateIcon: "引" },
  },
  cultivation: {
    melee: { name: "重剑修 · 镇岳", short: "重剑修", description: "高血量、短距离挥动镇岳重剑，贴身破阵。", color: "#ffd27a", fx: "qiArc", ultimateType: "heavenBlade", ultimateName: "镇岳天剑", ultimateIcon: "剑" },
    ranger: { name: "剑修 · 飞虹", short: "剑修", description: "挥剑斩出飞虹剑气，远距离连续穿敌。", color: "#a9ffe0", fx: "flyingSword", ultimateType: "swordRain", ultimateName: "万剑归宗", ultimateIcon: "卍" },
    mage: { name: "法修 · 星罗", short: "法修", description: "低血量、高法伤，结阵引动范围术法。", color: "#d5b4ff", fx: "spell", ultimateType: "thunderTribulation", ultimateName: "九霄雷劫", ultimateIcon: "雷" },
  },
};

// A full-screen ultimate presentation uses one strong, theme-specific visual
// language instead of hundreds of short-lived particles. Each world owns its
// composition, while the selected role only changes the combat signature.
const ultimateThemePresentations = {
  city: { code: "URBAN BREAKPOINT", title: "封锁线崩解", motif: "ruin", primary: "#dfff5a", secondary: "#ff784f", impact: "楼体碎片与动力火力贯穿街区" },
  snow: { code: "POLAR WHITEOUT", title: "极光雪崩", motif: "glacier", primary: "#dffbff", secondary: "#79dfff", impact: "冰川断面沿冻原整体推进" },
  hospital: { code: "STERILE OVERRIDE", title: "无菌区重置", motif: "sterile", primary: "#dffff5", secondary: "#66ffd0", impact: "隔离闸门闭合并完成全域裂解" },
  orbit: { code: "ORBITAL DOMINANCE", title: "星舰火控接管", motif: "starrail", primary: "#e4f8ff", secondary: "#7a8cff", impact: "舰桥锁定后释放贯阵级火力" },
  mars: { code: "MARTIAN OVERDRIVE", title: "赤星熔核超载", motif: "magma", primary: "#ffe19a", secondary: "#ff603f", impact: "热核撕开岩层并留下熔断带" },
  moon: { code: "LUNAR GRAVITY LOCK", title: "静海引力锁定", motif: "lunar", primary: "#f1efff", secondary: "#a9a1ff", impact: "月壤抬升后被重力场瞬间压碎" },
  cultivation: { code: "TAIXU · 天地同律", title: "太虚法相展开", motif: "ink", primary: "#fff0b0", secondary: "#7fffc7", impact: "墨海开天，剑阵与雷劫共鸣落下" },
};

function getUltimatePresentationProfile(sceneId = game?.scene?.id || "city", classId = game?.player?.combatClass?.id || "ranger") {
  const theme = ultimateThemePresentations[sceneId] || ultimateThemePresentations.city;
  const role = sceneClassProfiles[sceneId]?.[classId] || sceneClassProfiles.city.ranger;
  const roleCode = classId === "melee" ? "BREACH" : classId === "ranger" ? "BARRAGE" : "DOMAIN";
  return {
    ...theme,
    sceneId,
    classId,
    signatureId: `${sceneId}-${classId}-${role.ultimateType}`,
    roleCode,
    ultimateType: role.ultimateType,
    ultimateName: role.ultimateName,
    roleName: role.name,
  };
}

// One source of truth for what the player model is visibly holding and how
// that same object behaves in combat. This keeps every world from falling back
// to generic arrows, orbs or swords that do not belong to its character art.
const sceneCombatModels = {
  city: {
    melee: { weapon: "天罚动力刃", attack: "半月动力斩", ultimate: "动力刃破阵", icon: "刃" },
    ranger: { weapon: "磁轨步枪", attack: "高速贯穿弹", ultimate: "无人机火力网", icon: "枪" },
    mage: { weapon: "电弧核心", attack: "链式电弧", ultimate: "全城电涌", icon: "电" },
  },
  snow: {
    melee: { weapon: "极地破冰锤", attack: "重锤冰屑", ultimate: "雪崩重锤", icon: "锤" },
    ranger: { weapon: "极光冰矛器", attack: "贯穿冰矛", ultimate: "极光冰矛阵", icon: "矛" },
    mage: { weapon: "液氮发生器", attack: "冷凝雪晶", ultimate: "零度暴风眼", icon: "雪" },
  },
  hospital: {
    melee: { weapon: "消杀防爆盾", attack: "高压推盾", ultimate: "强压消杀冲锋", icon: "盾" },
    ranger: { weapon: "抗体注射枪", attack: "抗体针剂", ultimate: "抗体蜂群投送", icon: "抗" },
    mage: { weapon: "裂解试剂仪", attack: "试剂反应区", ultimate: "全域净化协议", icon: "净" },
  },
  orbit: {
    melee: { weapon: "星系潮汐环", attack: "行星环绕撞击", ultimate: "星系潮汐过载", icon: "星" },
    ranger: { weapon: "舰载磁轨炮", attack: "主炮贯穿束", ultimate: "轨道炮齐射", icon: "轨" },
    mage: { weapon: "蜂群无人机舱", attack: "智能蜂群", ultimate: "蜂群湮灭协议", icon: "群" },
  },
  mars: {
    melee: { weapon: "热能战斧", attack: "熔岩斧弧", ultimate: "熔岩断层", icon: "斧" },
    ranger: { weapon: "荒原轨道炮", attack: "合金轨炮弹", ultimate: "前哨饱和轰炸", icon: "炮" },
    mage: { weapon: "等离子约束器", attack: "日冕等离子", ultimate: "太阳风暴核心", icon: "核" },
  },
  moon: {
    melee: { weapon: "引力重锤", attack: "月面震荡锤", ultimate: "月震裁决", icon: "锤" },
    ranger: { weapon: "真空脉冲枪", attack: "月华脉冲", ultimate: "环月火力支援", icon: "月" },
    mage: { weapon: "重力透镜仪", attack: "微型引力井", ultimate: "静海重力坍缩", icon: "引" },
  },
  cultivation: {
    melee: { weapon: "镇岳重剑", attack: "镇岳剑罡", ultimate: "镇岳天剑", icon: "剑" },
    ranger: { weapon: "飞虹灵剑", attack: "半月飞虹剑气", ultimate: "万剑归宗", icon: "剑" },
    mage: { weapon: "星罗法印", attack: "两仪法箓", ultimate: "九霄雷劫", icon: "法" },
  },
};

const evolutionSignatureProfiles = {
  city: {
    melee: { id: "powerSaw", name: "动力锯齿斩", color: "#ffad55" },
    ranger: { id: "railLance", name: "穿城磁轨矛", color: "#70eaff" },
    mage: { id: "teslaCrown", name: "特斯拉雷冠", color: "#cda6ff" },
  },
  snow: {
    melee: { id: "glacierFracture", name: "冰川碎岳", color: "#dffbff" },
    ranger: { id: "auroraSpear", name: "极光冰矛链", color: "#8cecff" },
    mage: { id: "zeroMandala", name: "绝对零度雪轮", color: "#a9eaff" },
  },
  hospital: {
    melee: { id: "sterileBreach", name: "无菌隔离冲击", color: "#83ffda" },
    ranger: { id: "antibodyHelix", name: "抗体螺旋针", color: "#73ffd4" },
    mage: { id: "lysisCross", name: "裂解十字域", color: "#72ffd0" },
  },
  orbit: {
    melee: { id: "orbitalTide", name: "群星潮汐环", color: "#82dcff" },
    ranger: { id: "starRail", name: "星舰贯阵束", color: "#77eeff" },
    mage: { id: "swarmGate", name: "蜂群跃迁门", color: "#bda0ff" },
  },
  mars: {
    melee: { id: "magmaRift", name: "熔核断层斩", color: "#ff9d69" },
    ranger: { id: "tungstenComet", name: "赤砂钨芯彗星", color: "#ffd276" },
    mage: { id: "coronaBloom", name: "日冕等离子花", color: "#ff8fc7" },
  },
  moon: {
    melee: { id: "gravityTide", name: "月震引力潮", color: "#e9e8ff" },
    ranger: { id: "vacuumPulse", name: "静海真空脉冲", color: "#aeeaff" },
    mage: { id: "lensCollapse", name: "静海透镜坍缩", color: "#c4b7ff" },
  },
  cultivation: {
    melee: { id: "swordDomain", name: "镇岳剑域", color: "#ffd27a" },
    ranger: { id: "flyingRainbow", name: "飞虹破罡剑气", color: "#a9ffe0" },
    mage: { id: "starSeal", name: "星罗两仪法印", color: "#d5b4ff" },
  },
};

// Hidden class branches must not inherit the primary path's weapon language.
// Each branch combines a class silhouette with a world material, producing 21
// recognizable identities without multiplying expensive particle systems.
const derivedEvolutionSignatureProfiles = {
  city: {
    melee: { id: "neonDragon", name: "霓虹剑气·游龙", color: "#8ff7ff", motif: "circuit" },
    ranger: { id: "alleyExecution", name: "暗巷刺客·瞬狱", color: "#ff7fd1", motif: "circuit" },
    mage: { id: "magneticEcho", name: "磁暴法域·回响", color: "#c99cff", motif: "circuit" },
  },
  snow: {
    melee: { id: "snowDragon", name: "踏雪剑气·游龙", color: "#c6f7ff", motif: "frost" },
    ranger: { id: "snowExecution", name: "雪隐刺客·瞬狱", color: "#d5efff", motif: "frost" },
    mage: { id: "auroraEcho", name: "极光法域·回响", color: "#bcb8ff", motif: "frost" },
  },
  hospital: {
    melee: { id: "sterileDragon", name: "无菌剑气·游龙", color: "#8dffe0", motif: "cross" },
    ranger: { id: "silentExecution", name: "静默刺客·瞬狱", color: "#ff8fc9", motif: "cross" },
    mage: { id: "cellularEcho", name: "细胞法域·回响", color: "#8bffd4", motif: "cross" },
  },
  orbit: {
    melee: { id: "starDragon", name: "星跃剑气·游龙", color: "#82dcff", motif: "orbit" },
    ranger: { id: "phaseExecution", name: "相位刺客·瞬狱", color: "#db90ff", motif: "orbit" },
    mage: { id: "stellarEcho", name: "星环法域·回响", color: "#9eacff", motif: "orbit" },
  },
  mars: {
    melee: { id: "redDragon", name: "赤砂剑气·游龙", color: "#ffae75", motif: "flame" },
    ranger: { id: "huntExecution", name: "荒猎刺客·瞬狱", color: "#ff789e", motif: "flame" },
    mage: { id: "coronaEcho", name: "日冕法域·回响", color: "#ff8fc7", motif: "flame" },
  },
  moon: {
    melee: { id: "lunarDragon", name: "月影剑气·游龙", color: "#d7ecff", motif: "lunar" },
    ranger: { id: "voidExecution", name: "寂静刺客·瞬狱", color: "#c7b9ff", motif: "lunar" },
    mage: { id: "tideEcho", name: "潮汐法域·回响", color: "#b8c8ff", motif: "lunar" },
  },
  cultivation: {
    melee: { id: "windDragon", name: "御风剑气·游龙", color: "#a9ffe0", motif: "spirit" },
    ranger: { id: "shadowExecution", name: "无影刺客·瞬狱", color: "#ff91d8", motif: "spirit" },
    mage: { id: "yinyangEcho", name: "两仪法域·回响", color: "#d5b4ff", motif: "spirit" },
  },
};

function getEvolutionSignatureProfile(sceneId = game?.scene?.id, classId = game?.player?.combatClass?.id) {
  return evolutionSignatureProfiles[sceneId]?.[classId] || null;
}

function getActiveEvolutionSignatureProfile(sceneId = game?.scene?.id, classId = game?.player?.combatClass?.id, player = game?.player) {
  if (player?.derivedStyle) {
    const profile = derivedEvolutionSignatureProfiles[sceneId]?.[classId];
    if (profile) return { ...profile, derivedStyle: player.derivedStyle };
  }
  return getEvolutionSignatureProfile(sceneId, classId);
}

function getSceneCombatModel(sceneId, classId) {
  return sceneCombatModels[sceneId]?.[classId] || sceneCombatModels.city.ranger;
}

function getSceneClassProfile(scene, classId) {
  const combatClass = classDefinitions.find((entry) => entry.id === classId) || classDefinitions[1];
  return { ...combatClass, ...(sceneClassProfiles[scene.id]?.[combatClass.id] || {}) };
}

const gearDefinitions = {
  helmet: { name: "战术头盔", icon: "◒", stat: "crit", statLabel: "暴击率", base: .018, suffix: "%" },
  armor: { name: "复合护甲", icon: "⬟", stat: "health", statLabel: "城墙生命", base: 12, suffix: "" },
  gloves: { name: "增幅手套", icon: "✤", stat: "damage", statLabel: "攻击力", base: .055, suffix: "%" },
  boots: { name: "相位战靴", icon: "»", stat: "haste", statLabel: "攻击速度", base: .045, suffix: "%" },
  relic: { name: "回响遗物", icon: "☼", stat: "coins", statLabel: "补给币", base: .08, suffix: "%" },
  chip: { name: "战术芯片", icon: "▦", stat: "pulse", statLabel: "终极伤害", base: .09, suffix: "%" },
};

const gearSlots = ["helmet", "armor", "gloves", "boots", "relic", "chip"];
const rarityDefinitions = {
  common: { name: "普通", color: "#aab5ad", multiplier: 1 },
  rare: { name: "稀有", color: "#62bfff", multiplier: 1.65 },
  epic: { name: "史诗", color: "#c381ff", multiplier: 2.55 },
  legendary: { name: "传说", color: "#ffb54f", multiplier: 3.8 },
};

const skinDefinitions = [
  { id: "default", name: "原生蓝", detail: "纯蓝大招，不附加装扮特效", primary: "#66bfff", secondary: "#d8f3ff", price: 0, tier: 0 },
  { id: "frost", name: "寒月流光", detail: "冰蓝碎晶拖尾 · 解锁极地雪原", primary: "#d9f7ff", secondary: "#55b8ff", price: 360, tier: 1, motif: "shard", unlockScene: "snow" },
  { id: "antibody", name: "澄澈抗体", detail: "青绿净化脉冲 · 解锁隔离医院", primary: "#9effdc", secondary: "#35cfa3", price: 520, tier: 1, motif: "cross", unlockScene: "hospital" },
  { id: "void", name: "虚空星痕", detail: "紫曜星环与深空余辉 · 解锁近地轨道", primary: "#e4c4ff", secondary: "#895cff", price: 680, tier: 2, motif: "orbit", unlockScene: "orbit" },
  { id: "ember", name: "赤霄战意", detail: "赤金焰纹与爆燃星芒 · 解锁火星前哨", primary: "#ffcf6b", secondary: "#ff5d52", price: 880, tier: 2, motif: "flare", unlockScene: "mars" },
  { id: "lunar", name: "月蚀圣辉", detail: "银白月轮与引力光带 · 解锁月面遗迹", primary: "#f4f0ff", secondary: "#8f8bff", price: 1080, tier: 3, motif: "eclipse", unlockScene: "moon" },
  { id: "immortal", name: "太虚仙辉", detail: "多层剑印、仙光长虹与专属大招外观", primary: "#eaffd6", secondary: "#7df2c3", price: 1380, tier: 3, motif: "sigil" },
  { id: "jade_avatar", name: "青霄流光", detail: "活动青蓝配色，不附加额外造型特效", primary: "#8fffd2", secondary: "#42bfff", price: null, tier: 0 },
];

const sceneSkinRequirements = { snow: "frost", hospital: "antibody", orbit: "void", mars: "ember", moon: "lunar" };
const classGearPrefixes = { melee: "先锋", ranger: "猎隼", mage: "秘术" };
const divineGearDefinitions = {
  melee: { icon: "⚔", name: "天罚战神核心", attack: "裁决武装", primary: "#ffd568", secondary: "#fff7cf", reveal: "裁决剑锋完成实体化" },
  ranger: { icon: "✧", name: "星穹猎神装", attack: "超限磁轨", primary: "#67e8ff", secondary: "#fff3a1", reveal: "星轨火控系统已接入" },
  mage: { icon: "✦", name: "万象神谕法典", attack: "万象增幅", primary: "#d99cff", secondary: "#7effdd", reveal: "三重神谕法阵已展开" },
};

const petDefinitions = [
  { id: "emberFox", icon: "狐", spriteIndex: 0, name: "赤焰灵狐", detail: "第三章赠送 · 轻量焰尾追踪", color: "#ff9a63", interval: 1.1, damage: .26, style: "orb" },
  { id: "warHound", icon: "獒", spriteIndex: 1, name: "玄甲战獒", detail: "试炼解锁 · 高额单体重击", color: "#8de5ff", interval: 1.18, damage: .92, style: "blade" },
  { id: "herbSprite", icon: "药", spriteIndex: 2, name: "青萝药灵", detail: "试炼解锁 · 输出兼顾恢复", color: "#7dffb0", interval: 1.25, damage: .58, style: "orb", medkitBonus: .025 },
];

const defaultMeta = {
  coins: 0,
  bestWave: 0,
  wins: 0,
  upgrades: { damage: 0, wall: 0, crit: 0, drone: 0, magnet: 0, recovery: 0, pulse: 0, mobility: 0 },
  progress: Object.fromEntries(scenes.map((scene) => [scene.id, 0])),
  currentScene: 0,
  currentLevel: 1,
  selectedClass: "ranger",
  sceneClasses: { ...sceneDefaultClasses },
  equipment: [],
  classGear: Object.fromEntries(classDefinitions.map((entry) => [entry.id, Object.fromEntries(gearSlots.map((slot) => [slot, null]))])),
  divineGear: Object.fromEntries(classDefinitions.map((entry) => [entry.id, { unlocked: false, level: 1, trialRuns: 0, trialStages: [] }])),
  gearSystemVersion: 0,
  adState: { date: "", watched: 0 },
  daily: { date: "", runs: 0, kills: 0, xp: 0, ads: 0, claimed: {} },
  dungeon: { date: "", entries: 3, clears: 0 },
  activities: { date: "", signIn: false, gearAd: false, avatarAd: false, dungeonGift: false },
  skins: { owned: ["default"], equipped: "default" },
  pet: { version: 2, unlocked: false, owned: [], selected: null, giftClaimed: false },
  petDungeon: { date: "", freeEntries: 1, adEntries: 1, clears: 0 },
  energy: { date: "", current: 8, max: 8, adRestores: 0 },
  tutorial: { version: 2, completed: false },
};

function loadMeta() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      ...defaultMeta,
      ...saved,
      upgrades: { ...defaultMeta.upgrades, ...(saved?.upgrades || {}) },
      progress: { ...defaultMeta.progress, ...(saved?.progress || {}) },
      sceneClasses: { ...defaultMeta.sceneClasses, ...(saved?.sceneClasses || {}) },
      equipment: Array.isArray(saved?.equipment) ? saved.equipment : [],
      classGear: Object.fromEntries(classDefinitions.map((entry) => [entry.id, { ...defaultMeta.classGear[entry.id], ...(saved?.classGear?.[entry.id] || {}) }])),
      divineGear: Object.fromEntries(classDefinitions.map((entry) => [entry.id, {
        ...defaultMeta.divineGear[entry.id],
        ...(saved?.divineGear?.[entry.id] || {}),
        trialStages: Array.isArray(saved?.divineGear?.[entry.id]?.trialStages) ? saved.divineGear[entry.id].trialStages : [],
      }])),
      adState: { ...defaultMeta.adState, ...(saved?.adState || {}) },
      daily: { ...defaultMeta.daily, ...(saved?.daily || {}), claimed: { ...(saved?.daily?.claimed || {}) } },
      dungeon: { ...defaultMeta.dungeon, ...(saved?.dungeon || {}) },
      activities: { ...defaultMeta.activities, ...(saved?.activities || {}) },
      skins: { ...defaultMeta.skins, ...(saved?.skins || {}), owned: Array.isArray(saved?.skins?.owned) ? saved.skins.owned : ["default"] },
      pet: { ...defaultMeta.pet, ...(saved?.pet || {}), owned: Array.isArray(saved?.pet?.owned) ? saved.pet.owned : [] },
      petDungeon: { ...defaultMeta.petDungeon, ...(saved?.petDungeon || {}) },
      energy: { ...defaultMeta.energy, ...(saved?.energy || {}) },
      tutorial: { ...defaultMeta.tutorial, ...(saved?.tutorial || {}) },
    };
  } catch {
    return structuredClone(defaultMeta);
  }
}

let meta = loadMeta();
if (meta.pet.version !== 2) meta.pet = structuredClone(defaultMeta.pet);
if (meta.tutorial.version !== 2) meta.tutorial = structuredClone(defaultMeta.tutorial);
if (ADMIN_MODE) {
  meta.coins = 999999;
  meta.energy = { date: todayKey(), current: 99, max: 99, adRestores: 0 };
  meta.skins.owned = skinDefinitions.map((skin) => skin.id);
  for (const scene of scenes) meta.progress[scene.id] = scene.endless ? 0 : LEVELS_PER_SCENE;
  for (const id of Object.keys(meta.upgrades)) meta.upgrades[id] = 10;
  for (const state of Object.values(meta.divineGear)) { state.unlocked = true; state.level = Math.max(12, state.level || 1); }
  meta.pet = { version: 2, unlocked: true, owned: petDefinitions.map((pet) => pet.id), selected: "warHound", giftClaimed: true };
  meta.petDungeon = { date: todayKey(), freeEntries: 99, adEntries: 99, clears: Math.max(2, meta.petDungeon?.clears || 0) };
}
if (meta.gearSystemVersion !== 2) {
  const legacyClass = classDefinitions.some((entry) => entry.id === meta.selectedClass) ? meta.selectedClass : "ranger";
  if (meta.equippedGear) meta.classGear[legacyClass] = { ...meta.classGear[legacyClass], ...meta.equippedGear };
  meta.equipment = meta.equipment.map((item) => ({ ...item, classId: item.classId || legacyClass, level: item.level || 0 }));
  meta.gearSystemVersion = 2;
}
refreshDailyState();
refreshPetProgression();
saveMeta();
let selectedSkinPreviewId = skinDefinitions.some((skin) => skin.id === meta.skins.equipped) ? meta.skins.equipped : "default";
let game = null;
let mode = QA_MODE || ADMIN_MODE ? "home" : "login";
let paused = false;
let manuallyPaused = false;
let muted = !preferences.sfx;
let lastFrame = performance.now();
let nextFrameAt = lastFrame;
let ambienceTime = 0;
let renderFailureCount = 0;
let nextId = 1;
let toastTimer = 0;
let audioContext = null;
const combatAudioState = {
  activeVoices: 0,
  maxVoices: LOW_POWER_DEVICE ? 3 : MOBILE_DEVICE ? 5 : 8,
  lastAt: -Infinity,
  lastPriority: 0,
  played: 0,
  dropped: 0,
  suppressed: 0,
  lastReaction: null,
  lastMaterial: null,
  history: [],
};
let adTimer = null;
let pendingAdReward = null;
let selectedSceneIndex = Math.max(0, Math.min(scenes.length - 1, meta.currentScene || 0));
let selectedLevel = Math.max(1, Math.min(LEVELS_PER_SCENE, meta.currentLevel || 1));
let selectedRunClass = meta.sceneClasses?.[scenes[selectedSceneIndex].id] || sceneDefaultClasses[scenes[selectedSceneIndex].id] || meta.selectedClass || "ranger";
let pendingRunType = "main";
let pendingPetEntryKind = null;
let assetLaunchPending = false;
let lastRunType = "main";
let lastRunResult = null;
let tutorialFlow = { homeStep: 0, battlePending: false, featurePaused: false };
const movementKeys = new Set();
const pointerMove = {
  x: W / 2,
  y: H / 2,
  originX: W / 2,
  originY: H / 2,
  active: false,
  touchId: null,
  touchMode: false,
  lastInputAt: 0,
};

function rememberSceneClass(classId, sceneId = scenes[selectedSceneIndex].id) {
  if (!heroClassIds.includes(classId)) return;
  selectedRunClass = classId;
  meta.selectedClass = classId;
  meta.sceneClasses ||= { ...sceneDefaultClasses };
  meta.sceneClasses[sceneId] = classId;
}

function clearTutorialFocus() {
  document.querySelectorAll(".tutorial-focus").forEach((element) => element.classList.remove("tutorial-focus"));
}

function setTutorialProgress(step, total = 4) {
  ui.tutorialProgress.innerHTML = Array.from({ length: total }, (_, index) => `<i class="${index <= step ? "active" : ""}"></i>`).join("");
}

function showTutorialCard({ step, total = 4, section = "新兵训练", icon, title, description, action, waiting = false, combat = false, locked = false, target = null, onAction = null }) {
  clearTutorialFocus();
  ui.tutorial.classList.remove("hidden", "home-step", "combat-step");
  ui.tutorial.classList.add(combat ? "combat-step" : "home-step");
  ui.tutorialStep.textContent = `${section} · ${step + 1}/${total}`;
  ui.tutorialIcon.textContent = icon;
  ui.tutorialTitle.textContent = title;
  ui.tutorialDescription.textContent = description;
  ui.tutorialAction.innerHTML = `${action}${waiting ? "" : " <span>›</span>"}`;
  ui.tutorialAction.classList.toggle("waiting", waiting);
  ui.tutorialAction.onclick = onAction;
  ui.tutorialAction.disabled = waiting && !onAction;
  ui.tutorialSkip.classList.toggle("hidden", locked);
  setTutorialProgress(step, total);
  target?.classList.add("tutorial-focus");
}

function hideTutorialCard() {
  clearTutorialFocus();
  ui.tutorial.classList.add("hidden");
  ui.tutorial.classList.remove("home-step", "combat-step", "tutorial-suspended");
  ui.tutorialSkip.classList.remove("hidden");
}

function finishTutorial(showCompletion = true) {
  meta.tutorial.completed = true;
  const shouldResume = tutorialFlow.featurePaused && game && mode === "playing" && !manuallyPaused;
  tutorialFlow = { homeStep: 0, battlePending: false, featurePaused: false };
  saveMeta();
  if (shouldResume) paused = false;
  hideTutorialCard();
  if (showCompletion) showToast("训练完成：右侧栏可随时查看任务、活动与副本");
}

function showFeatureTutorial(step = 0) {
  const featureSteps = [
    {
      icon: "任", title: "每日任务与限时活动",
      description: "每日任务会在 00:00 刷新，完成击杀、通关与成长目标可领补给币。活动中心还有登录补给和自愿观看的奖励广告。",
      action: "了解资源副本",
    },
    {
      icon: "境", title: "打不过就去丰饶之境",
      description: "丰饶之境每天可挑战 3 次，稳定产出装备、经验和补给币；通关第三章后还会开放灵宠试炼。",
      action: "了解养成系统",
    },
    {
      icon: "装", title: "装备、灵宠与大招装扮",
      description: "装备提供真实数值成长，灵宠会协同作战；幻装商城改变大招颜色和释放形式，部分主题需要对应装扮才能进入。",
      action: "查看入口位置",
    },
    {
      icon: "✓", title: "功能入口都在指挥中心右侧",
      description: "每日任务、活动、资源副本、灵宠试炼和商城都集中在右侧栏。忘记玩法时，可点击“新手训练”重新查看。",
      action: "返回战斗",
    },
  ];
  if (step === 0 && game && mode === "playing" && !paused) {
    tutorialFlow.featurePaused = true;
    paused = true;
  }
  const entry = featureSteps[step];
  showTutorialCard({
    step, total: featureSteps.length, section: "功能导览", combat: Boolean(game),
    ...entry,
    onAction: step < featureSteps.length - 1 ? () => showFeatureTutorial(step + 1) : () => finishTutorial(true),
  });
}

function completeTutorial(showCompletion = true) {
  if (showCompletion) showFeatureTutorial(0);
  else finishTutorial(false);
}

function showHomeTutorial(step = 0) {
  tutorialFlow.homeStep = 0;
  tutorialFlow.battlePending = true;
  showTutorialCard({
    step: 0, total: 1, section: "极限战力演练", icon: "MAX", title: "先体验巅峰战力",
    description: "本局临时开放 LV.MAX、满级神装、顶级技能联动、灵宠与最高视觉精度，并投放超高血量首领。训练数据不会写入正式存档，结束后角色会回到初始状态。",
    action: "开启满配爽局", locked: true,
    onAction: startShowcaseTutorial,
  });
}

function startShowcaseTutorial() {
  selectedSceneIndex = 0;
  selectedLevel = 1;
  hideTutorialCard();
  document.querySelector("#loadoutTitle").textContent = "正在装载巅峰战力演练";
  document.querySelector(".loadout-hint").textContent = "临时接入满级神装、终极技能链与最高精度战场；正式存档不会发生变化。";
  ui.classChoices.innerHTML = `<div class="showcase-loadout"><i>MAX</i><b>街区神射手 · 超限形态</b><small>神装磁轨 · 穿城弹链 · 无人机群 · 玄甲战獒</small></div>`;
  ui.loadoutModal.classList.remove("hidden");
  startGame("ranger", "tutorialShowcase");
}

function beginCombatTutorial() {
  if (!game) return;
  tutorialFlow.battlePending = false;
  game.tutorial = {
    active: true,
    step: "move",
    startX: game.player.x,
    startY: game.player.y,
    killsAtStart: game.kills,
    xpAtStart: game.pickedXp,
  };
  showTutorialCard({
    step: 0, total: game.showcase ? 5 : 4, section: game.showcase ? "巅峰战力演练" : "新兵训练", icon: "⌖", title: "先移动起来",
    description: game.showcase ? "你现在拥有本作已知最高战力。手机按住战场拖动，电脑让鼠标指向移动方向；先移动两步，满级神装会自动清场。" : "手机按住战场并拖向目标方向；电脑让鼠标指向移动方向，也可使用 WASD。移动约两步即可。",
    action: "等待移动…", waiting: true, combat: true, locked: Boolean(game.showcase),
  });
}

function advanceCombatTutorial(nextStep) {
  if (!game?.tutorial?.active) return;
  game.tutorial.step = nextStep;
  if (nextStep === "attack") {
    game.tutorial.killsAtStart = game.kills;
    showTutorialCard({ step: 1, total: game.showcase ? 5 : 4, section: game.showcase ? "巅峰战力演练" : "新兵训练", icon: "✦", title: game.showcase ? "满级火力自动接敌" : "攻击是自动的", description: game.showcase ? "神装磁轨、穿城弹链、无人机群和灵宠正在同时攻击。保持走位，观察贯穿、爆破与技能联动。" : "保持走位，不必连续点屏幕。角色会用当前模型手中的武器攻击最近目标。", action: "等待首次击破…", waiting: true, combat: true, locked: Boolean(game.showcase) });
  } else if (nextStep === "xp") {
    game.tutorial.xpAtStart = game.pickedXp;
    showTutorialCard({ step: 2, total: game.showcase ? 5 : 4, section: game.showcase ? "巅峰战力演练" : "新兵训练", icon: "◆", title: "经验必须亲自拾取", description: game.showcase ? "满级演练不会继续升级，但经验仍掉落在原地。靠近晶体完成拾取，正式战斗里它会决定你的技能成长。" : "怪物倒下后经验留在原地。主动靠近光点，经验才会被吸收并触发升级选择。", action: "靠近经验光点…", waiting: true, combat: true, locked: Boolean(game.showcase) });
  } else if (nextStep === "ultimate") {
    game.pulseTimer = 0;
    const model = getSceneCombatModel(game.scene.id, game.player.combatClass.id);
    showTutorialCard({ step: 3, total: game.showcase ? 5 : 4, section: game.showcase ? "巅峰战力演练" : "新兵训练", icon: model.icon, title: `释放${model.ultimate}`, description: game.showcase ? `终极系统已满载。点击右下角或按空格，释放最高规格的${model.ultimate}；随后超高血量首领将进入战场。` : `大招已为教学立即充能。点击右下角大招，或在电脑按空格；它会使用与${model.weapon}一致的主题表现。`, action: "立即释放大招", combat: true, locked: Boolean(game.showcase), target: ui.pulse, onAction: activatePulse });
  }
}

function updateCombatTutorial() {
  const tutorial = game?.tutorial;
  if (!tutorial?.active || paused) return;
  if (tutorial.step === "move" && Math.hypot(game.player.x - tutorial.startX, game.player.y - tutorial.startY) >= 48) advanceCombatTutorial("attack");
  else if (tutorial.step === "attack" && game.kills > tutorial.killsAtStart) advanceCombatTutorial("xp");
  else if (tutorial.step === "xp" && game.pickedXp > tutorial.xpAtStart) advanceCombatTutorial("ultimate");
}

function shouldAutoStartTutorial() {
  const cleared = Object.values(meta.progress).reduce((sum, value) => sum + value, 0);
  return !QA_MODE && !ADMIN_MODE && !meta.tutorial.completed && meta.wins === 0 && cleared === 0;
}

const metaDefinitions = [
  { id: "damage", icon: "✦", name: "火力校准", detail: "每级基础伤害 +7%", costs: [110, 145, 185, 235, 295, 365, 445, 535, 635, 750] },
  { id: "wall", icon: "▰", name: "合金城墙", detail: "每级城墙生命 +8%", costs: [100, 135, 175, 225, 285, 350, 430, 520, 620, 730] },
  { id: "crit", icon: "⌁", name: "弱点扫描", detail: "每级暴击率 +1.5%", costs: [120, 155, 200, 250, 315, 385, 465, 560, 665, 780] },
  { id: "drone", icon: "◉", name: "环卫无人机群", detail: "非修仙地图召唤环绕无人机；等级提高数量与射速", costs: [150, 205, 275, 360, 460, 580, 715, 870] },
  { id: "magnet", icon: "⌁", name: "战利品磁场", detail: "每级经验拾取半径 +12", costs: [90, 125, 170, 225, 290, 365, 450, 550] },
  { id: "recovery", icon: "+", name: "击破修复", detail: "每次击杀恢复少量生命，首领恢复更多", costs: [135, 180, 235, 300, 375, 465, 570, 690] },
  { id: "pulse", icon: "ϟ", name: "终极循环器", detail: "每级缩短大招冷却 3.5%", costs: [165, 220, 290, 375, 475, 590, 720, 870] },
  { id: "mobility", icon: "»", name: "机动外骨骼", detail: "每级移动速度 +2.5%", costs: [105, 145, 195, 255, 330, 415, 515, 630] },
];

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function refreshDailyAds() {
  if (meta.adState.date !== todayKey()) meta.adState = { date: todayKey(), watched: 0 };
}

function refreshDailyState() {
  const today = todayKey();
  refreshDailyAds();
  if (meta.daily.date !== today) meta.daily = { date: today, runs: 0, kills: 0, xp: 0, ads: 0, claimed: {} };
  if (meta.dungeon.date !== today) meta.dungeon = { date: today, entries: 3, clears: 0 };
  if (meta.petDungeon.date !== today) meta.petDungeon = { date: today, freeEntries: ADMIN_MODE ? 99 : 1, adEntries: ADMIN_MODE ? 99 : 1, clears: meta.petDungeon.clears || 0 };
  if (meta.activities.date !== today) meta.activities = { date: today, signIn: false, gearAd: false, avatarAd: false, dungeonGift: false };
  if (meta.energy.date !== today) meta.energy = { date: today, current: meta.energy.max || 8, max: meta.energy.max || 8, adRestores: 0 };
  meta.energy.current = Math.max(0, Math.min(meta.energy.max, meta.energy.current));
  if (!meta.skins.owned.includes("default")) meta.skins.owned.unshift("default");
  if (!meta.skins.owned.includes(meta.skins.equipped)) meta.skins.equipped = "default";
}

function refreshPetProgression() {
  const chapterThreeCleared = (meta.progress.hospital || 0) >= LEVELS_PER_SCENE;
  if (ADMIN_MODE) {
    meta.pet.unlocked = true;
    meta.pet.owned = petDefinitions.map((pet) => pet.id);
    meta.pet.selected ||= "warHound";
    return;
  }
  if (chapterThreeCleared) {
    meta.pet.unlocked = true;
    if (!meta.pet.owned.includes("emberFox")) meta.pet.owned.push("emberFox");
    meta.pet.selected ||= "emberFox";
    meta.pet.giftClaimed = true;
  }
  if (!meta.pet.unlocked) {
    meta.pet.owned = [];
    meta.pet.selected = null;
  }
}

function getEquippedSkin() {
  if (game?.showcase) return skinDefinitions.find((skin) => skin.id === "immortal") || skinDefinitions[0];
  return skinDefinitions.find((skin) => skin.id === meta.skins.equipped) || skinDefinitions[0];
}

function getClassWeaponVisual(combatClass) {
  const base = classWeaponVisuals[combatClass.id] || classWeaponVisuals.ranger;
  return { ...base, color: combatClass.color };
}

function getSelectedPet() {
  if (!meta.pet.unlocked || !meta.pet.selected || !meta.pet.owned.includes(meta.pet.selected)) return null;
  return petDefinitions.find((pet) => pet.id === meta.pet.selected) || null;
}

function getGearById(id) {
  return meta.equipment.find((item) => item.id === id) || null;
}

function getClassGear(classId = selectedRunClass) {
  return meta.classGear[classId] || meta.classGear.ranger;
}

function getGearValue(item) {
  return item.value * (1 + Math.min(10, item.level || 0) * .12);
}

function getDivineGearState(classId = selectedRunClass) {
  return meta.divineGear[classId] || meta.divineGear.ranger;
}

function getDivineGearStats(level = 1) {
  const safeLevel = Math.max(1, Math.floor(level));
  return {
    damage: .65 + safeLevel * .35,
    health: 90 + safeLevel * 55,
    crit: .04 + safeLevel * .018,
    pulse: .08 + safeLevel * .04,
    supportedChapter: safeLevel + 1,
  };
}

function getDivineTrialStats(sceneIndex = selectedSceneIndex, missionLevel = selectedLevel) {
  const isCityFinale = sceneIndex === 0 && missionLevel === LEVELS_PER_SCENE;
  const attenuation = isCityFinale ? .22 : sceneIndex === 0 && missionLevel >= 9 ? .52 : 1;
  return {
    damage: 1.8 * attenuation,
    health: Math.round(220 * attenuation),
    crit: .2 * attenuation,
    pulse: .55 * attenuation,
    synchronization: attenuation,
  };
}

function getDivineGearCombatStats(level = 1, sceneIndex = selectedSceneIndex) {
  const stats = getDivineGearStats(level);
  const chapter = Math.max(1, sceneIndex + 1);
  const gap = Math.max(0, chapter - stats.supportedChapter);
  const synchronization = gap > 0 ? .55 ** gap : 1;
  return {
    ...stats,
    damage: stats.damage * synchronization,
    health: Math.round(stats.health * synchronization),
    crit: stats.crit * synchronization,
    pulse: stats.pulse * synchronization,
    synchronization,
  };
}

function getDivineGearUpgradeCost(level = 1) {
  return Math.min(Number.MAX_SAFE_INTEGER, Math.round(180 * 2 ** Math.max(0, level - 1)));
}

function getEquippedBonuses(classId = selectedRunClass) {
  const totals = { health: 0, crit: 0, damage: 0, haste: 0, coins: 0, pulse: 0 };
  for (const id of Object.values(getClassGear(classId))) {
    const item = getGearById(id);
    if (item && item.classId === classId) totals[item.stat] += getGearValue(item);
  }
  return totals;
}

function getGearResonance(classId = selectedRunClass) {
  const equipped = Object.values(getClassGear(classId)).map(getGearById).filter((item) => item?.classId === classId);
  const legendary = equipped.filter((item) => item.rarity === "legendary").length;
  const fullRedSet = legendary === gearSlots.length;
  return {
    legendary,
    fullRedSet,
    damage: legendary * .035 + (fullRedSet ? .18 : 0),
    health: legendary * .04 + (fullRedSet ? .16 : 0),
    pulse: legendary * .025 + (fullRedSet ? .12 : 0),
  };
}

function getAccountProgress() {
  const cleared = scenes.filter((scene) => !scene.endless).reduce((total, scene) => total + (meta.progress[scene.id] || 0), 0);
  const level = 1 + Math.floor(cleared / 2);
  const intoLevel = cleared % 2;
  const titles = ["新晋守卫者", "战区先遣官", "多界指挥官", "维度守望者", "七界统御者"];
  return { cleared, level, ratio: intoLevel / 2, title: titles[Math.min(titles.length - 1, Math.floor(level / 8))] };
}

function getCombatPower(classId = selectedRunClass) {
  const gear = getEquippedBonuses(classId);
  const resonance = getGearResonance(classId);
  const divineState = getDivineGearState(classId);
  const divine = divineState.unlocked ? getDivineGearCombatStats(divineState.level) : { damage: 0, health: 0, crit: 0, pulse: 0 };
  const permanent = meta.upgrades.damage * 18 + meta.upgrades.wall * 14 + meta.upgrades.crit * 12 + meta.upgrades.drone * 14 + meta.upgrades.magnet * 7 + meta.upgrades.recovery * 9 + meta.upgrades.pulse * 12 + meta.upgrades.mobility * 7;
  const equipment = gear.health * .45 + gear.damage * 165 + gear.crit * 130 + gear.haste * 120 + gear.pulse * 150 + resonance.damage * 190 + resonance.health * 130 + resonance.pulse * 120 + divine.health * .8 + divine.damage * 260 + divine.crit * 220 + divine.pulse * 180;
  return Math.round(100 + permanent + equipment);
}

function getSceneRequirement(index) {
  if (index <= 0 || QA_MODE || ADMIN_MODE) return null;
  const scene = scenes[index];
  if (scene.endless) return null;
  const skinId = sceneSkinRequirements[scene.id];
  const skin = skinDefinitions.find((entry) => entry.id === skinId);
  return { scene, skin, previous: scenes[index - 1], chapterReady: (meta.progress[scenes[index - 1].id] || 0) >= LEVELS_PER_SCENE, skinReady: Boolean(skin && meta.skins.owned.includes(skin.id)) };
}

function getRunEnergyCost(runType = "main") {
  if (runType === "petDungeon" || runType === "tutorialShowcase") return 0;
  return scenes[selectedSceneIndex].endless && runType !== "resource" ? 2 : 1;
}

function getSceneLockedMessage(index = selectedSceneIndex) {
  const requirement = getSceneRequirement(index);
  if (!requirement) return "当前战区尚未开放";
  if (!requirement.chapterReady) return `先通关「${requirement.previous.name}」全部 ${LEVELS_PER_SCENE} 关`;
  if (!requirement.skinReady) return `前往商城解锁「${requirement.skin?.name || "主题装扮"}」`;
  return "当前战区尚未开放";
}

function formatBonusSummary(bonuses) {
  const entries = [
    ["生命", bonuses.health, false], ["伤害", bonuses.damage, true], ["暴击", bonuses.crit, true],
    ["攻速", bonuses.haste, true], ["金币", bonuses.coins, true], ["大招", bonuses.pulse, true],
  ];
  return entries.filter(([, value]) => value > 0).map(([label, value, percent]) => `${label} +${percent ? Math.round(value * 100) + "%" : Math.round(value)}`);
}

function formatGearStat(item) {
  const percent = ["crit", "damage", "haste", "coins", "pulse"].includes(item.stat);
  const value = getGearValue(item);
  return `+${percent ? Math.round(value * 100) + "%" : Math.round(value)} ${item.statLabel}`;
}

function createGear(enemyType = "grunt", classId = game?.player?.combatClass?.id || selectedRunClass) {
  const slot = gearSlots[Math.floor(Math.random() * gearSlots.length)];
  const definition = gearDefinitions[slot];
  const roll = Math.random();
  const boss = enemyType === "boss";
  const stage = selectedSceneIndex * LEVELS_PER_SCENE + selectedLevel;
  let rarity = "common";
  const legendaryChance = stage < 28 ? 0 : Math.min(boss ? .12 : .018, (stage - 27) * (boss ? .006 : .00075));
  const epicChance = stage < 10 ? 0 : Math.min(boss ? .48 : .12, (stage - 9) * (boss ? .024 : .004));
  const rareChance = stage < 4 ? 0 : Math.min(boss ? .86 : .38, (stage - 3) * (boss ? .052 : .013));
  if (roll < legendaryChance) rarity = "legendary";
  else if (roll < legendaryChance + epicChance) rarity = "epic";
  else if (roll < legendaryChance + epicChance + rareChance) rarity = "rare";
  const rarityInfo = rarityDefinitions[rarity];
  const levelScale = 1 + selectedSceneIndex * .18 + (selectedLevel - 1) * .035;
  const value = definition.base * rarityInfo.multiplier * levelScale;
  return {
    id: `gear-${Date.now()}-${nextId++}`,
    slot,
    rarity,
    name: `${classGearPrefixes[classId]}·${rarityInfo.name}${definition.name}`,
    icon: definition.icon,
    stat: definition.stat,
    statLabel: definition.statLabel,
    value,
    classId,
    level: 0,
  };
}

function createGuaranteedGear(rarity = "rare", classId = game?.player?.combatClass?.id || selectedRunClass) {
  const item = createGear("boss", classId);
  const definition = gearDefinitions[item.slot];
  const rarityInfo = rarityDefinitions[rarity];
  const levelScale = 1 + selectedSceneIndex * .18 + (selectedLevel - 1) * .035;
  return { ...item, rarity, name: `${classGearPrefixes[classId]}·${rarityInfo.name}${definition.name}`, value: definition.base * rarityInfo.multiplier * levelScale };
}

const upgradeDefinitions = [
  {
    id: "power",
    icon: "✦",
    name: "能量增幅",
    description: "投射物伤害提高 28%",
    max: 5,
    apply: (player) => { player.damage *= 1.28; },
  },
  {
    id: "haste",
    icon: "»",
    name: "快速补给",
    description: "攻击间隔缩短 16%",
    max: 5,
    apply: (player) => { player.fireInterval *= 0.84; },
  },
  {
    id: "multi",
    icon: "⋔",
    name: "并行投射",
    description: "每次额外发射 1 枚投射物",
    max: 3,
    apply: (player) => { player.bulletCount += 1; },
  },
  {
    id: "pierce",
    icon: "➜",
    name: "高能穿透",
    description: "投射物额外穿透 1 个目标",
    max: 3,
    apply: (player) => { player.pierce += 1; },
  },
  {
    id: "grenade",
    icon: "✺",
    name: "范围爆破",
    description: "提高范围攻击概率与作用半径",
    max: 3,
    apply: (player) => { player.explosionChance += 0.16; player.explosionRadius += 7; },
  },
  {
    id: "frost",
    icon: "❄",
    name: "低温抑制",
    description: "命中有 20% 概率冻结目标",
    max: 3,
    apply: (player) => { player.slowChance += 0.2; },
  },
  {
    id: "crit",
    icon: "⌖",
    name: "弱点瞄准",
    description: "暴击率提高 10%",
    max: 4,
    apply: (player) => { player.critChance += 0.1; },
  },
  {
    id: "repair",
    icon: "+",
    name: "战地急救",
    description: "生命上限 +35，并立即恢复生命",
    max: 4,
    apply: (player) => {
      game.maxHealth += 35;
      game.health = Math.min(game.maxHealth, game.health + 55);
    },
  },
  {
    id: "bladeReach", icon: "⚔", name: "环刃领域", description: "战士环斩距离 +28%，伤害 +18%", max: 4, classes: ["melee"],
    apply: (player) => { player.projectileLife *= 1.28; player.damage *= 1.18; },
  },
  {
    id: "hunter", icon: "⌖", name: "猎手专注", description: "远程暴击率 +14%，额外穿透 1 个目标", max: 4, classes: ["ranger"],
    apply: (player) => { player.critChance += .14; player.pierce += 1; },
  },
  {
    id: "arcane", icon: "✧", name: "奥术共鸣", description: "法术爆破范围 +18，减速概率 +12%", max: 4, classes: ["mage"],
    apply: (player) => { player.explosionRadius += 18; player.slowChance += .12; },
  },
  {
    id: "flow", icon: "◒", name: "灵动架势", description: "战士转入轻灵架势：攻速 +12%，剑势飞行距离 +45%", max: 4, classes: ["melee"],
    apply: (player) => { player.fireInterval *= .88; player.projectileLife *= 1.45; },
  },
  {
    id: "crescent", icon: "☽", name: "半月剑气", description: "挥击凝成半月剑气，扩大命中面并额外贯穿目标", max: 4, classes: ["melee"],
    apply: (player) => { player.pierce += 1; player.damage *= 1.12; },
  },
  {
    id: "shadowstep", icon: "◈", name: "影袭步", description: "射手衍生刺客路线：移速 +14%，暴击率 +9%", max: 4, classes: ["ranger"],
    apply: (player) => { player.moveSpeed *= 1.14; player.critChance += .09; },
  },
  {
    id: "assassinate", icon: "†", name: "近距处决", description: "缩短有效射程，换取 34% 伤害与高额暴击倍率", max: 4, classes: ["ranger"],
    apply: (player) => { player.projectileLife *= .82; player.damage *= 1.34; },
  },
  {
    id: "spellEcho", icon: "∞", name: "咒式回响", description: "施法产生一次回响，额外投射并缩短咏唱", max: 4, classes: ["mage"],
    apply: (player) => { player.bulletCount += 1; player.fireInterval *= .91; },
  },
  {
    id: "ritualField", icon: "◎", name: "仪式法域", description: "命中铺开持续反应场，提高爆破与控制强度", max: 4, classes: ["mage"],
    apply: (player) => { player.explosionChance += .14; player.explosionRadius += 14; player.slowChance += .07; },
  },
  {
    id: "spiritPet", icon: "狐", name: "御兽真经", description: "召来灵宠巡游护主，自动追击附近修士", max: 6, cultivationOnly: true,
    apply: (player) => { player.spiritPetLevel += 1; player.spiritPets = Math.min(3, 1 + Math.floor((player.spiritPetLevel - 1) / 2)); },
  },
  {
    id: "flyingSword", icon: "剑", name: "万剑匣", description: "蕴养护身飞剑，攻击时追加追魂剑气", max: 8, cultivationOnly: true,
    apply: (player) => { player.swordCount += 1; },
  },
  {
    id: "righteousWard", icon: "阵", name: "浩然护体阵", description: "展开正气法阵，减免伤害并持续恢复气血", max: 7, cultivationOnly: true,
    apply: (player) => { player.wardLevel += 1; game.maxHealth += 18; game.health = Math.min(game.maxHealth, game.health + 32); },
  },
  {
    id: "tribulation", icon: "雷", name: "九天雷劫", description: "定期召下天雷，优先轰击高修为敌人", max: 7, cultivationOnly: true,
    apply: (player) => { player.tribulationLevel += 1; },
  },
  {
    id: "lotus", icon: "莲", name: "功德金莲", description: "击败敌人积攒功德，持续回复角色生命", max: 7, cultivationOnly: true,
    apply: (player) => { player.lotusLevel += 1; },
  },
  {
    id: "talisman", icon: "符", name: "两仪符域", description: "符箓环绕战场，提高爆破概率与法域范围", max: 7, cultivationOnly: true,
    apply: (player) => { player.talismanLevel += 1; player.explosionChance = Math.min(.82, player.explosionChance + .06); player.explosionRadius += 7; },
  },
];

const cultivationUpgradeNames = {
  power: { name: "真元淬体", description: "凝练真元，所有攻击伤害提高 28%" },
  haste: { name: "御剑行气", description: "周天运转加快，攻击间隔缩短 16%" },
  multi: { name: "剑影分光", description: "分化一道灵光，每次额外发射 1 枚投射物" },
  pierce: { name: "破罡剑意", description: "剑意洞穿护体罡气，额外贯穿 1 个目标" },
  grenade: { name: "九霄雷引", description: "攻击有更高概率引动范围天雷" },
  frost: { name: "玄冰封脉", description: "命中有 20% 概率冻结敌人经脉" },
  crit: { name: "灵台明鉴", description: "洞察气机破绽，暴击率提高 10%" },
  repair: { name: "青木回春", description: "生命上限 +35，并立即恢复生命" },
  bladeReach: { name: "横扫八荒", description: "刀罡范围 +28%，近战伤害 +18%" },
  hunter: { name: "百步穿杨", description: "暴击率 +14%，箭芒额外贯穿 1 个目标" },
  arcane: { name: "紫府星诀", description: "星咒范围 +18，封脉概率 +12%" },
};

const classUpgradeNames = {
  melee: {
    power: { name: "战意沸腾", description: "怒意灌注兵刃，近战伤害提高 28%" },
    haste: { name: "疾风连斩", description: "重整架势，攻击间隔缩短 16%" },
    multi: { name: "剑刃风暴", description: "每轮多斩出 1 道旋刃" },
    pierce: { name: "破甲重击", description: "剑锋额外贯穿 1 个目标" },
    grenade: { name: "震地余波", description: "斩击更易触发震荡范围伤害" },
    frost: { name: "寒铁压制", description: "命中有 20% 概率冻结敌人" },
    crit: { name: "处决洞察", description: "抓住破绽，暴击率提高 10%" },
    repair: { name: "不屈战魂", description: "生命上限 +35，并立即恢复生命" },
    bladeReach: { name: "环刃领域", description: "环斩距离 +28%，近战伤害 +18%" },
  },
  ranger: {
    power: { name: "超导弹芯", description: "更换超导弹芯，弹药伤害提高 28%" },
    haste: { name: "极速装填", description: "自动供弹，攻击间隔缩短 16%" },
    multi: { name: "分裂弹匣", description: "每轮额外发射 1 枚弹药" },
    pierce: { name: "钨芯穿甲", description: "弹药额外贯穿 1 个目标" },
    grenade: { name: "集束弹头", description: "提高爆破概率与杀伤半径" },
    frost: { name: "冷冻弹头", description: "命中有 20% 概率冻结目标" },
    crit: { name: "鹰眼校准", description: "锁定薄弱部位，暴击率提高 10%" },
    repair: { name: "战术医疗", description: "生命上限 +35，并立即恢复生命" },
    hunter: { name: "猎手专注", description: "暴击率 +14%，额外贯穿 1 个目标" },
  },
  mage: {
    power: { name: "魔力潮汐", description: "魔力涌动，法术伤害提高 28%" },
    haste: { name: "快速咏唱", description: "缩短咒式，攻击间隔缩短 16%" },
    multi: { name: "三相法球", description: "每轮额外凝聚 1 枚法球" },
    pierce: { name: "灵魂穿透", description: "法术额外贯穿 1 个目标" },
    grenade: { name: "星爆术", description: "扩大法术爆破概率与作用半径" },
    frost: { name: "霜缚咒", description: "命中有 20% 概率冻结目标" },
    crit: { name: "命运洞察", description: "窥见命运裂隙，暴击率提高 10%" },
    repair: { name: "生命汲取", description: "生命上限 +35，并立即恢复生命" },
    arcane: { name: "奥术共鸣", description: "法术范围 +18，封锁概率 +12%" },
  },
};

const sceneSpecialistUpgradeNames = {
  city: {
    power: ["电容增压", "提高电弧输出，所有攻击伤害提高 28%"], haste: ["脉冲超频", "缩短充能周期，攻击间隔缩短 16%"], multi: ["三相线圈", "每轮额外释放 1 道电弧"], pierce: ["跳跃传导", "电弧额外贯穿 1 个目标"], grenade: ["电网过载", "提高爆破概率与作用半径"], frost: ["低温电阻", "命中有 20% 概率冻结目标"], crit: ["弱点测算", "暴击率提高 10%"], repair: ["应急电源", "生命上限 +35，并立即恢复生命"], arcane: ["特斯拉共振", "电场范围 +18，控制概率 +12%"],
  },
  snow: {
    power: ["液氮增压", "冷凝攻击伤害提高 28%"], haste: ["极速冷凝", "攻击间隔缩短 16%"], multi: ["多管喷射", "每轮额外喷射 1 枚冷凝弹"], pierce: ["冰晶穿透", "冰弹额外贯穿 1 个目标"], grenade: ["低温爆裂", "提高爆破概率与作用半径"], frost: ["深度冷冻", "命中有 20% 概率冻结目标"], crit: ["温差测算", "暴击率提高 10%"], repair: ["恒温救生服", "生命上限 +35，并立即恢复生命"], arcane: ["零度共振", "冷冻范围 +18，冻结概率 +12%"],
  },
  hospital: {
    power: ["裂解浓度", "提升试剂浓度，攻击伤害提高 28%"], haste: ["快速配液", "自动混合试剂，攻击间隔缩短 16%"], multi: ["复合试剂组", "每轮额外发射 1 枚反应剂"], pierce: ["细胞穿透", "试剂额外穿透 1 个病原体"], grenade: ["扩散反应", "扩大裂解概率与净化半径"], frost: ["低温抑制", "命中有 20% 概率冻结病原体"], crit: ["毒株测序", "锁定病毒结构，暴击率提高 10%"], repair: ["应急血清", "生命上限 +35，并立即恢复生命"], arcane: ["反应域增幅", "净化范围 +18，抑制概率 +12%"],
  },
  orbit: {
    power: ["蜂群增幅", "无人机攻击伤害提高 28%"], haste: ["母舰超频", "无人机出舱间隔缩短 16%"], multi: ["多机编队", "每轮额外释放 1 架攻击机"], pierce: ["相位弹头", "攻击额外贯穿 1 个目标"], grenade: ["脉冲雷阵", "提高爆破概率与作用半径"], frost: ["滞速射线", "命中有 20% 概率冻结目标"], crit: ["轨道测算", "暴击率提高 10%"], repair: ["自愈装甲", "生命上限 +35，并立即恢复生命"], arcane: ["蜂群协议", "无人机覆盖范围 +18，控制概率 +12%"],
  },
  mars: {
    power: ["等离子增压", "热能攻击伤害提高 28%"], haste: ["磁约束超频", "攻击间隔缩短 16%"], multi: ["多核喷射", "每轮额外发射 1 枚等离子体"], pierce: ["熔穿射流", "射流额外贯穿 1 个目标"], grenade: ["热核爆裂", "提高爆破概率与作用半径"], frost: ["骤冷冲击", "命中有 20% 概率冻结目标"], crit: ["热斑定位", "暴击率提高 10%"], repair: ["装甲密封", "生命上限 +35，并立即恢复生命"], arcane: ["磁场共振", "等离子范围 +18，控制概率 +12%"],
  },
  moon: {
    power: ["重力增幅", "坍缩攻击伤害提高 28%"], haste: ["曲率超频", "攻击间隔缩短 16%"], multi: ["多重引力井", "每轮额外生成 1 枚引力核"], pierce: ["曲率穿透", "引力核额外贯穿 1 个目标"], grenade: ["坍缩爆发", "提高爆破概率与作用半径"], frost: ["时间迟滞", "命中有 20% 概率冻结目标"], crit: ["质量测算", "暴击率提高 10%"], repair: ["生命维持舱", "生命上限 +35，并立即恢复生命"], arcane: ["引力共振", "力场范围 +18，控制概率 +12%"],
  },
};

// Each world/class owns a three-piece growth path. The UI never exposes the
// recipe; taking the core and linked skill together awakens the named reaction.
const sceneSkillGroups = {
  city: {
    melee: { core: "bladeReach", link: "grenade", aux: "power", synergy: "超载破城", color: "#ff9a57", labels: { bladeReach: ["破障蓄能", "扩大动力刃横扫范围并强化近战压制"], grenade: ["震荡刃压", "斩击在接触点留下二次震荡"], power: ["反应堆增压", "稳定提高动力武装的基础输出"] } },
    ranger: { core: "hunter", link: "haste", aux: "pierce", synergy: "穿城弹链", color: "#70eaff", labels: { hunter: ["猎手专注", "校准感染体弱点并提高贯穿能力"], haste: ["极速装填", "压缩供弹周期，维持连续火力"], pierce: ["钨芯穿甲", "让磁轨弹继续穿过后排目标"] } },
    mage: { core: "arcane", link: "multi", aux: "crit", synergy: "电磁风暴", color: "#c8a2ff", labels: { arcane: ["高压线圈", "扩大电弧反应区与感应范围"], multi: ["三相电网", "额外并联一道高压电弧"], crit: ["短路测算", "锁定电阻最低的致命节点"] } },
  },
  snow: {
    melee: { core: "bladeReach", link: "frost", aux: "power", synergy: "永冻碎岳", color: "#dff9ff", labels: { bladeReach: ["冰川抡击", "扩大重锤挥舞半径与破冰伤害"], frost: ["霜甲侵蚀", "重击累积深寒并迟滞雪怪"], power: ["极寒蓄力", "强化每一次冰锤落点的冲击"] } },
    ranger: { core: "hunter", link: "multi", aux: "pierce", synergy: "极光贯星", color: "#8cecff", labels: { hunter: ["极地校准", "在风雪中锁定目标薄弱部位"], multi: ["冰矛分光", "一次投射分化额外冰晶长矛"], pierce: ["冰脊穿透", "长矛贯穿更多冻结目标"] } },
    mage: { core: "arcane", link: "frost", aux: "grenade", synergy: "绝对零域", color: "#a8c8ff", labels: { arcane: ["寒潮核心", "扩大冷凝场并稳定液氮反应"], frost: ["深度冷冻", "持续积累冻结强度"], grenade: ["冰晶爆裂", "冻裂时产生更大的碎晶范围"] } },
  },
  hospital: {
    melee: { core: "bladeReach", link: "grenade", aux: "repair", synergy: "无菌封锁", color: "#8dffe0", labels: { bladeReach: ["隔离推进", "扩大盾棍清扫范围与正面压制"], grenade: ["净化余波", "接触病原体时扩散消杀冲击"], repair: ["应急血清", "提高生命上限并补充应急状态"] } },
    ranger: { core: "hunter", link: "haste", aux: "pierce", synergy: "链式免疫", color: "#73eaff", labels: { hunter: ["抗体标记", "标记高危病原并提高精准贯穿"], haste: ["快速注射", "缩短抗体弹装填与注射周期"], pierce: ["细胞穿透", "抗体弹连续穿透多个病原体"] } },
    mage: { core: "arcane", link: "grenade", aux: "frost", synergy: "全域灭活", color: "#72ffd0", labels: { arcane: ["裂解反应", "扩大试剂反应区与抑制强度"], grenade: ["催化扩散", "触发更强的链式灭活爆发"], frost: ["低温封存", "延缓病原活动并延长反应窗口"] } },
  },
  orbit: {
    melee: { core: "bladeReach", link: "pierce", aux: "power", synergy: "群星潮汐", color: "#82dcff", labels: { bladeReach: ["星核环轨", "扩大星系球公转轨道与撞击范围"], pierce: ["引力贯穿", "星体沿轨道连续碾过虫群"], power: ["恒星增质", "提高环绕星体的质量与伤害"] } },
    ranger: { core: "hunter", link: "haste", aux: "pierce", synergy: "光速贯阵", color: "#77eeff", labels: { hunter: ["磁轨校准", "锁定虫群阵列的结构缺口"], haste: ["超导装填", "降低舰炮冷却并连续齐射"], pierce: ["相位弹芯", "炮弹继续贯穿后续编队"] } },
    mage: { core: "arcane", link: "multi", aux: "grenade", synergy: "指数蜂群", color: "#bda0ff", labels: { arcane: ["蜂群协议", "扩大无人机协同与锁敌半径"], multi: ["并行机库", "额外释放一组攻击无人机"], grenade: ["脉冲雷阵", "无人机命中后展开脉冲爆破"] } },
  },
  mars: {
    melee: { core: "bladeReach", link: "grenade", aux: "power", synergy: "行星裂解", color: "#ff9d69", labels: { bladeReach: ["熔斧蓄热", "扩大热能战斧挥砍范围"], grenade: ["断层余震", "斧刃落点引发赤砂震爆"], power: ["聚变刃芯", "提高战斧温度与基础伤害"] } },
    ranger: { core: "hunter", link: "pierce", aux: "haste", synergy: "赤砂贯星", color: "#ffd276", labels: { hunter: ["荒原猎标", "标记装甲缝隙并提高暴击"], pierce: ["钨核熔穿", "合金弹贯穿更多火星敌军"], haste: ["磁轨复位", "缩短炮轨复位与供弹时间"] } },
    mage: { core: "arcane", link: "grenade", aux: "multi", synergy: "日冕失控", color: "#ff8fc7", labels: { arcane: ["等离子共振", "扩大高热磁约束反应区"], grenade: ["日冕爆裂", "等离子命中后引发二次爆燃"], multi: ["多核喷射", "额外投射一枚不稳定等离子核"] } },
  },
  moon: {
    melee: { core: "bladeReach", link: "grenade", aux: "power", synergy: "月震奇点", color: "#e9e8ff", labels: { bladeReach: ["重力蓄势", "扩大重锤引力场与挥击范围"], grenade: ["坍缩半径", "锤击后形成短暂局部奇点"], power: ["月核增重", "提高重锤质量与基础伤害"] } },
    ranger: { core: "hunter", link: "haste", aux: "crit", synergy: "寂静光轨", color: "#aeeaff", labels: { hunter: ["静海瞄准", "在真空中校正弹道弱点"], haste: ["真空装填", "缩短脉冲枪的散热周期"], crit: ["月影测距", "提高远距离致命命中率"] } },
    mage: { core: "arcane", link: "frost", aux: "grenade", synergy: "永夜坍缩", color: "#c4b7ff", labels: { arcane: ["引力共振", "扩大引力井并延长牵引"], frost: ["冻结时域", "让坍缩区内的时间进一步迟滞"], grenade: ["奇点爆发", "引力核终结时造成范围坍缩"] } },
  },
  cultivation: {
    melee: { core: "bladeReach", link: "grenade", aux: "power", synergy: "一剑镇九州", color: "#ffd27a", labels: { bladeReach: ["镇岳剑势", "重剑横扫更广，剑势愈发沉雄"], grenade: ["山河震气", "剑锋落处震开第二重罡气"], power: ["真元淬锋", "以真元持续温养镇岳重剑"] } },
    ranger: { core: "hunter", link: "haste", aux: "pierce", synergy: "飞虹连天", color: "#a9ffe0", labels: { hunter: ["剑心通明", "洞察气机，以剑气追索破绽"], haste: ["御剑行气", "周天流转加快，连续挥出剑气"], pierce: ["破罡剑意", "飞虹剑气洞穿更多护体罡气"] } },
    mage: { core: "arcane", link: "frost", aux: "tribulation", synergy: "星霜天劫", color: "#d5b4ff", labels: { arcane: ["紫府星诀", "扩大星咒法域与灵力共鸣"], frost: ["玄冰封脉", "冻结经脉，为雷法留下天劫印记"], tribulation: ["九天雷劫", "定期引雷轰击高修为敌人"] } },
  },
};

const derivedThemeNames = {
  city: ["霓虹", "暗巷", "磁暴"], snow: ["踏雪", "雪隐", "极光"], hospital: ["无菌", "静默", "细胞"],
  orbit: ["星跃", "相位", "星环"], mars: ["赤砂", "荒猎", "日冕"], moon: ["月影", "寂静", "潮汐"], cultivation: ["御风", "无影", "两仪"],
};

function getDerivedSkillGroup(sceneId = game?.scene?.id, classId = game?.player?.combatClass?.id) {
  const theme = derivedThemeNames[sceneId] || derivedThemeNames.city;
  if (classId === "melee") return { core: "flow", link: "crescent", aux: "crit", synergy: `${theme[0]}剑气·游龙`, color: "#8ff7ff", style: "bladeWave" };
  if (classId === "ranger") return { core: "shadowstep", link: "assassinate", aux: "haste", synergy: `${theme[1]}刺客·瞬狱`, color: "#ff7fd1", style: "assassin" };
  return { core: "spellEcho", link: "ritualField", aux: "multi", synergy: `${theme[2]}法域·回响`, color: "#c99cff", style: "ritualSwarm" };
}

function getDerivedUpgradePresentation(definition, sceneId, classId) {
  const theme = derivedThemeNames[sceneId] || derivedThemeNames.city;
  const names = classId === "melee"
    ? { flow: `${theme[0]}灵动`, crescent: `${theme[0]}半月剑气` }
    : classId === "ranger"
      ? { shadowstep: `${theme[1]}潜行`, assassinate: `${theme[1]}近距绝杀` }
      : { spellEcho: `${theme[2]}咒式回响`, ritualField: `${theme[2]}仪式法域` };
  if (!names[definition.id]) return null;
  return { name: names[definition.id], description: definition.description };
}

function getSceneSkillGroup(sceneId = game?.scene?.id, classId = game?.player?.combatClass?.id) {
  return sceneSkillGroups[sceneId]?.[classId] || null;
}

function getUpgradePresentation(definition) {
  const derivedCopy = getDerivedUpgradePresentation(definition, game.scene.id, game.player.combatClass.id);
  if (derivedCopy) return derivedCopy;
  const group = getSceneSkillGroup();
  const pathCopy = group?.labels?.[definition.id];
  if (pathCopy) return { name: pathCopy[0], description: pathCopy[1] };
  const specialistCopy = game.player.combatClass.id === "mage" ? sceneSpecialistUpgradeNames[game.scene.id]?.[definition.id] : null;
  const scenePresentation = specialistCopy ? { name: specialistCopy[0], description: specialistCopy[1] } : null;
  const classPresentation = scenePresentation || classUpgradeNames[game.player.combatClass.id]?.[definition.id];
  return game.scene.endless ? cultivationUpgradeNames[definition.id] || classPresentation || definition : classPresentation || definition;
}

function getProjectileEvolutionLabel(tier) {
  return ["制式", "聚能", "超载", "质变"][Math.max(0, Math.min(3, tier))];
}

function getProjectileEvolutionState(player = game.player) {
  const primary = getSceneSkillGroup(game.scene.id, player.combatClass.id);
  const derived = getDerivedSkillGroup(game.scene.id, player.combatClass.id);
  const ids = [...new Set([
    primary?.core, primary?.link, primary?.aux,
    derived?.core, derived?.link, derived?.aux,
  ].filter(Boolean))];
  const score = ids.reduce((total, id) => total + (player.upgrades[id] || 0), 0);
  const awakened = Boolean(player.activeSynergy?.synergy);
  const tier = awakened ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;
  const pathColor = player.branchFocus === "derived" ? derived?.color : primary?.color;
  const derivedIdentityColor = player.derivedStyle ? derivedEvolutionSignatureProfiles[game.scene.id]?.[player.combatClass.id]?.color : null;
  return {
    tier,
    score,
    label: getProjectileEvolutionLabel(tier),
    color: derivedIdentityColor || player.activeSynergy?.color || pathColor || player.combatClass.color || game.scene.colors.shot,
    awakened,
  };
}

function captureUpgradeStats(player = game.player) {
  return {
    damage: player.damage,
    attackRate: 1 / player.fireInterval,
    bulletCount: player.bulletCount,
    pierce: player.pierce,
    explosionChance: player.explosionChance,
    explosionRadius: player.explosionRadius,
    slowChance: player.slowChance,
    critChance: player.critChance,
    range: player.projectileLife,
    moveSpeed: player.moveSpeed,
    maxHealth: game.maxHealth,
    health: game.health,
    spiritPetLevel: player.spiritPetLevel,
    spiritPets: player.spiritPets,
    swordCount: player.swordCount,
    wardLevel: player.wardLevel,
    tribulationLevel: player.tribulationLevel,
    lotusLevel: player.lotusLevel,
    talismanLevel: player.talismanLevel,
    visualTier: getProjectileEvolutionState(player).tier,
  };
}

function buildUpgradeDeltas(before, after) {
  const deltas = [];
  if (after.visualTier > before.visualTier) deltas.push({ label: "攻击形态", value: getProjectileEvolutionLabel(after.visualTier) });
  const addPercent = (key, label) => {
    if (after[key] > before[key] + .0001) deltas.push({ label, value: `+${Math.round((after[key] / Math.max(.0001, before[key]) - 1) * 100)}%` });
  };
  const addPoints = (key, label) => {
    const delta = after[key] - before[key];
    if (delta > .0001) deltas.push({ label, value: `+${Math.round(delta * 100)}%` });
  };
  const addWhole = (key, label) => {
    const delta = Math.round(after[key] - before[key]);
    if (delta > 0) deltas.push({ label, value: `+${delta}` });
  };
  addPercent("damage", "伤害");
  addPercent("attackRate", "攻速");
  addWhole("bulletCount", "弹道");
  addWhole("pierce", "穿透");
  addPoints("explosionChance", "爆破率");
  addWhole("explosionRadius", "爆破半径");
  addPoints("slowChance", "控制率");
  addPoints("critChance", "暴击率");
  addPercent("range", "攻击距离");
  addPercent("moveSpeed", "移动速度");
  addWhole("maxHealth", "生命上限");
  addWhole("health", "即时生命");
  addWhole("spiritPetLevel", "御兽修为");
  addWhole("spiritPets", "灵宠数量");
  addWhole("swordCount", "护体飞剑");
  addWhole("wardLevel", "护体阵阶");
  addWhole("tribulationLevel", "雷劫层数");
  addWhole("lotusLevel", "金莲层数");
  addWhole("talismanLevel", "符域层数");
  return deltas.slice(0, 4);
}

function getUpgradePathFeedback(definition) {
  const primary = getSceneSkillGroup();
  const derived = getDerivedSkillGroup();
  if (definition.cultivationOnly) return { label: "仙途奇术", color: "#efc8ff" };
  if (primary && [primary.core, primary.link, primary.aux].includes(definition.id)) return { label: "主题主路线", color: primary.color };
  if (derived && [derived.core, derived.link, derived.aux].includes(definition.id)) return { label: "衍生路线", color: derived.color };
  return { label: "通用战术", color: game.player.combatClass.color || game.scene.colors.shot };
}

function createUpgradeFeedback(definition, rank, before, after, awakenedSynergy = null) {
  const presentation = getUpgradePresentation(definition);
  const path = getUpgradePathFeedback(definition);
  const feedback = {
    id: definition.id,
    icon: definition.icon,
    name: presentation.name,
    rank,
    path: path.label,
    color: path.color,
    deltas: buildUpgradeDeltas(before, after),
    awakenedSynergy,
    time: 2.45,
    maxTime: 2.45,
    rendered: false,
    auraRendered: false,
  };
  game.upgradeFeedback = feedback;
  game.lastUpgradeFeedback = feedback;
  game.flash = Math.max(game.flash, .22);
  game.shockwaves.push({ x: game.player.x, y: game.player.y, radius: 10, maxRadius: 112, life: .78, color: path.color, lineWidth: 4 });
  makeDirectionalParticles(game.player.x, game.player.y + 15, path.color, LOW_POWER_DEVICE ? 10 : 20, 145, -Math.PI / 2, 1.2, "spark");
  addFloater(game.player.x, game.player.y - 68, `${presentation.name} · ${rank} 重`, path.color, 12);
  tone(520, .12, "triangle", .035, 1.5);
  setTimeout(() => tone(780, .16, "sine", .025, 1.3), 70);
}

function saveMeta() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
}

function getLevelModifier(level) {
  return levelModifiers.find((modifier) => level <= modifier.max) || levelModifiers.at(-1);
}

function getMissionRewardCopy(level, scene) {
  if (scene.endless) return "境界突破 · 无限灵蕴";
  if (level === LEVELS_PER_SCENE) return "章节核心 · 高阶装备";
  if (level % 3 === 0) return "战备节点 · 品质加成";
  return "战备币 · 职业装备";
}

function isSceneUnlocked(index) {
  if (index <= 0 || QA_MODE || ADMIN_MODE) return true;
  if (scenes[index]?.endless) return true;
  const requirement = getSceneRequirement(index);
  return Boolean(requirement?.chapterReady && requirement?.skinReady);
}

function isLevelUnlocked(sceneIndex, level) {
  return isSceneUnlocked(sceneIndex) && (scenes[sceneIndex].endless || QA_MODE || ADMIN_MODE || level === 1 || meta.progress[scenes[sceneIndex].id] >= level - 1);
}

function makeGame(runType = "main") {
  const showcase = runType === "tutorialShowcase";
  const baseScene = scenes[selectedSceneIndex];
  const scene = (runType === "resource" || runType === "petDungeon") && baseScene.endless ? { ...baseScene, endless: false } : baseScene;
  const missionLevel = selectedLevel;
  const levelModifier = getLevelModifier(missionLevel);
  const combatClass = getSceneClassProfile(scene, selectedRunClass);
  const weapon = getClassWeaponVisual(combatClass);
  const combatModel = getSceneCombatModel(scene.id, combatClass.id);
  const gear = getEquippedBonuses(combatClass.id);
  const resonance = getGearResonance(combatClass.id);
  const divineState = getDivineGearState(combatClass.id);
  const divine = divineState.unlocked ? getDivineGearCombatStats(divineState.level, selectedSceneIndex) : { damage: 0, health: 0, crit: 0, pulse: 0 };
  const endlessNoviceGrace = scene.endless ? Math.max(0, Math.min(1, (360 - getCombatPower(combatClass.id)) / 260)) : 0;
  const maxHealth = Math.round((170 * (1 + meta.upgrades.wall * 0.08) + gear.health + divine.health) * combatClass.health * (1 + resonance.health) * (1 + endlessNoviceGrace * .45));
  const newPlayerRamp = !showcase && runType === "main" && selectedSceneIndex === 0 && missionLevel <= 2 && meta.wins < 2;
  const missionTarget = showcase ? 1 : runType === "petDungeon" ? 62 : runType === "resource" ? 45 : scene.endless ? Infinity : newPlayerRamp ? 22 + missionLevel * 3 : 26 + selectedSceneIndex * 6 + missionLevel * 3;
  const isDivineTutorialStage = selectedSceneIndex === 0 && missionLevel <= 2;
  const shouldDeliverDivineGear = !showcase && runType === "main" && isDivineTutorialStage && !divineState.unlocked;
  return {
    showcase,
    scene,
    sceneIndex: selectedSceneIndex,
    missionLevel,
    levelModifier,
    runType,
    difficulty: showcase ? 2.2 : runType === "petDungeon" ? 1.48 + meta.petDungeon.clears * .07 : runType === "resource" ? .88 + selectedSceneIndex * .07 : scene.endless ? 1 : 1 + selectedSceneIndex * 0.11 + (missionLevel - 1) * 0.055,
    endlessNoviceGrace,
    waveSeconds: showcase ? 999 : QA_MODE ? 2 : runType === "petDungeon" ? 9.5 : runType === "resource" ? 8.5 : newPlayerRamp ? 9.6 + missionLevel * .4 : 11.5 + Math.min(2.5, missionLevel * 0.22),
    elapsed: 0,
    wave: 1,
    maxHealth,
    health: maxHealth,
    enemies: [],
    enemyProjectiles: [],
    bossWarnings: [],
    bossAttackBridges: [],
    bossScars: [],
    corpses: [],
    bullets: [],
    impactBursts: [],
    lastEnemyMeleeImpact: null,
    airstrikes: [],
    lightnings: [],
    particles: [],
    floaters: [],
    shockwaves: [],
    groundMarks: [],
    derivedZones: [],
    xpDrops: [],
    medkits: [],
    missionTarget,
    missionBossDefeated: false,
    missionCompleteQueued: false,
    divineDelivery: shouldDeliverDivineGear ? { time: 0, dropped: false, collected: false, dropX: 0, dropY: 0 } : null,
    divineTrialActive: false,
    divineAwakening: 0,
    divineOverdrive: 0,
    pendingDivineRevive: false,
    petReviveUsed: false,
    petRescueOverdrive: false,
    ultimate: null,
    ultimatePresentation: null,
    world: { infinite: true, domainIndex: 0 },
    camera: { zoom: scene.id === "hospital" ? 1.19 : scene.endless ? 1.13 : 1.16 },
    move: { x: 0, y: 0 },
    director: 1,
    directorTimer: 0,
    newPlayerRamp,
    openingGrace: newPlayerRamp ? 8 : 0,
    pacingCueShown: false,
    openingSequence: {
      profile: getOpeningIncursionProfile(scene.id),
      time: 0,
      duration: newPlayerRamp ? 8 : 4.8,
      stage: "vector-lock",
      entryCount: 0,
      rendered: false,
      motifRendered: false,
      completed: false,
    },
    initialEnemyCount: showcase ? 12 : newPlayerRamp ? 3 : 5,
    spawnTimer: 0.45,
    shotTimer: 0.1,
    performance: {
      quality: PERFORMANCE_PROFILE.qualityCeiling,
      qualityCeiling: PERFORMANCE_PROFILE.qualityCeiling,
      qualityFloor: PERFORMANCE_PROFILE.qualityFloor,
      targetFps: PERFORMANCE_PROFILE.targetFps,
      slowFrames: 0,
      frameMs: 1000 / PERFORMANCE_PROFILE.targetFps,
      renderCostMs: 0,
      peakRenderCostMs: 0,
      ultimatePeakRenderMs: 0,
    },
    pulseTimer: 0,
    pulseMax: showcase ? 5 : Math.max(14, 22 * (1 - meta.upgrades.pulse * .035)),
    kills: 0,
    pickedXp: 0,
    coins: 0,
    loot: [],
    gearDrops: [],
    gearPickupFx: null,
    lastGearPickup: null,
    upgradeFeedback: null,
    lastUpgradeFeedback: null,
    projectileEvolutionRendered: 0,
    evolutionImpactRendered: 0,
    evolutionSignatureRenders: { attack: null, impact: null, projectile: null },
    lastDerivedMechanic: null,
    rangerFinisher: null,
    lastRangerFinisher: null,
    rangerFinisherCooldown: 0,
    lastEvolutionScarAt: -99,
    lastThemeScarAt: -99,
    combo: 0,
    comboTimer: 0,
    shake: 0,
    bossShock: 0,
    cinematicImpact: null,
    flash: 0,
    bossSpawned: false,
    lastBossWave: 0,
    boss: null,
    bossDemise: null,
    victorySequence: null,
    bossCinematic: null,
    bossPhaseOverlayRendered: false,
    combatMessageDirector: null,
    actorClarity: null,
    lives: scene.endless ? 3 : 1,
    invulnerable: 0,
    pendingLevels: 0,
    banner: { text: showcase ? "LV.MAX · 巅峰战力接入" : runType === "petDungeon" ? "灵宠试炼" : runType === "resource" ? "丰饶之境" : `${scene.shortName} ${String(missionLevel).padStart(2, "0")}`, sub: showcase ? "满级神装 · 顶级联动 · 最高视觉精度，仅限训练局" : runType === "petDungeon" ? `${combatClass.name} · 首次试炼强敌压境，救援复活可逆转战局` : runType === "resource" ? `${combatClass.name} · 击破补给兽群，夺取装备与补给币` : scene.endless && endlessNoviceGrace > 0 ? `${combatClass.name} · ${combatModel.weapon} · 初入仙域获得护道加持` : newPlayerRamp ? `${combatClass.name} · 先移动拾取经验，尸潮将在 8 秒后升压` : `${combatClass.name} · ${combatModel.weapon} · 靠近拾取经验`, time: showcase ? 3.8 : 2.3 },
    player: {
      weapon,
      combatClass,
      damage: 21 * (1 + meta.upgrades.damage * 0.07) * (1 + gear.damage) * (1 + resonance.damage) * (1 + divine.damage) * combatClass.damage * (scene.endless && combatClass.id === "ranger" ? 1.38 : 1) * (1 + endlessNoviceGrace * .35),
      fireInterval: 0.53 * combatClass.interval * (1 - Math.min(.35, gear.haste)) * (scene.endless && combatClass.id === "ranger" ? 1.58 : 1),
      bulletCount: combatClass.count,
      pierce: combatClass.pierce,
      explosionChance: combatClass.explosion,
      explosionRadius: combatClass.radius,
      slowChance: combatClass.slow,
      critChance: 0.08 + meta.upgrades.crit * 0.015 + gear.crit + divine.crit + combatClass.crit,
      coinBonus: gear.coins,
      pulseBonus: gear.pulse + resonance.pulse + divine.pulse,
      divineGearLevel: divineState.unlocked ? divineState.level : 0,
      projectileLife: combatClass.life,
      x: 0,
      y: 0,
      moveSpeed: combatClass.moveSpeed * (1 + meta.upgrades.mobility * .025),
      targetId: null,
      level: 1,
      xp: 0,
      xpNeeded: 34,
      upgrades: {},
      synergies: {},
      activeSynergy: null,
      branchFocus: null,
      derivedStyle: null,
      derivedAttackCount: 0,
      derivedCharge: 0,
      assassinReturns: 0,
      aimAngle: -Math.PI / 2,
      muzzle: 0,
      attackAnim: 0,
      attackSequence: 0,
      attackPoseRendered: false,
      attackFootPlantRendered: false,
      attackStageRendered: "idle",
      walkPhase: 0,
      lastFootstepPhase: 0,
      blockedPulse: 0,
      pickupRange: 96 + meta.upgrades.magnet * 12,
      supportDroneLevel: scene.id === "cultivation" ? 0 : meta.upgrades.drone,
      supportDroneTimer: .35,
      orbitCoreTimer: 0,
      staggerTimer: 0,
      damageFlash: 0,
      damageDirection: 0,
      lastDamage: 0,
      companionPet: getSelectedPet(),
      companionPetTimer: .45,
      spiritPetLevel: QA_MODE && scene.endless ? 3 : 0,
      spiritPets: QA_MODE && scene.endless ? 2 : 0,
      petTimer: .5,
      swordCount: QA_MODE && scene.endless ? 3 : 0,
      wardLevel: QA_MODE && scene.endless ? 2 : 0,
      tribulationLevel: QA_MODE && scene.endless ? 2 : 0,
      tribulationTimer: 2.5,
      lotusLevel: 0,
      talismanLevel: 0,
    },
  };
}

function configureShowcaseBuild(state) {
  const player = state.player;
  state.maxHealth = 18888;
  state.health = state.maxHealth;
  state.invulnerable = 2.8;
  state.pulseTimer = 0;
  state.pulseMax = 5;
  state.divineTrialActive = true;
  state.divineAwakening = 2.15;
  state.divineOverdrive = 180;
  // Maximum combat power must not disable the renderer's frame governor.
  // The previous quality=1 lock made the forced tutorial the heaviest scene.
  applyPerformanceEnvelope(state.performance, true);
  player.damage = LOW_POWER_DEVICE ? 3280 : 1280;
  player.fireInterval = LOW_POWER_DEVICE ? .18 : .14;
  player.bulletCount = LOW_POWER_DEVICE ? 3 : 6;
  player.showcaseProjectileScale = LOW_POWER_DEVICE ? 1.62 : 1;
  player.pierce = 9;
  player.explosionChance = .78;
  player.explosionRadius = 92;
  player.slowChance = .72;
  player.critChance = .92;
  player.pulseBonus = 3.2;
  player.projectileLife = Math.max(2.4, player.projectileLife);
  player.moveSpeed = Math.max(225, player.moveSpeed * 1.35);
  player.level = 99;
  player.xp = 0;
  player.xpNeeded = 999999;
  player.pickupRange = 260;
  player.supportDroneLevel = 10;
  player.supportDroneTimer = .05;
  player.companionPet = petDefinitions.find((pet) => pet.id === "warHound") || null;
  player.companionPetTimer = .08;
  player.divineGearLevel = 99;
  player.upgrades = { power: 5, haste: 5, multi: 3, pierce: 3, grenade: 3, frost: 3, crit: 5, hunter: 5 };
  player.synergies = { "穿城弹链": true };
  player.activeSynergy = sceneSkillGroups.city.ranger;
  player.branchFocus = "primary";
}

function igniteShowcaseArrival() {
  if (!game?.showcase) return;
  const player = game.player;
  const definition = divineGearDefinitions[player.combatClass.id];
  createTerrainDeformation(player.x, player.y + 52, 178, { source: "ultimate", intensity: 1.38, life: 62, color: definition.primary });
  for (let ring = 0; ring < 6; ring += 1) game.shockwaves.push({ x: player.x, y: player.y, radius: 8 + ring * 12, maxRadius: 150 + ring * 52, life: .86 + ring * .14, color: ring % 2 ? definition.secondary : definition.primary, lineWidth: 7 - ring * .6 });
  makeDirectionalParticles(player.x, player.y, definition.primary, 110, 390, -Math.PI / 2, Math.PI * 2, "spark");
  makeDirectionalParticles(player.x, player.y - 24, "#ffffff", 54, 260, -Math.PI / 2, Math.PI * 2, "glyph");
  game.flash = 1;
  game.shake = 20;
  vibrateFeedback([35, 22, 80]);
}

function beginShowcaseBossPhase() {
  if (!game?.showcase || mode !== "playing" || game.boss) return;
  game.tutorial.step = "boss";
  game.tutorial.active = true;
  const boss = spawnBoss();
  boss.skillTimer = .72;
  ui.bossName.textContent = "终焉暴君 · 训练体";
  game.invulnerable = Math.max(game.invulnerable, 1.4);
  game.banner = { text: "终焉暴君 · 120 万生命", sub: "躲开红区，使用满级火力击穿首领", time: 4.2 };
  createTerrainDeformation(boss.x, boss.y + 22, 138, { source: "boss", intensity: 1.42, life: 78, color: "#ff704f" });
  makeDirectionalParticles(boss.x, boss.y, "#ff7959", 92, 340, Math.PI / 2, Math.PI * 2, "chip");
  showTutorialCard({ step: 4, total: 5, section: "巅峰战力演练", icon: "BOSS", title: "压轴首领 · 终焉暴君", description: "这只训练首领拥有 1,200,000 生命与完整 AOE 地形破坏。红色区域必须躲避；你的满级神装、无人机、灵宠和穿城弹链会同时输出。", action: "击败首领完成训练…", waiting: true, combat: true, locked: true });
  setTimeout(() => {
    if (game?.showcase && game.tutorial?.step === "boss" && mode === "playing") hideTutorialCard();
  }, 2400);
}

function openLoadout(runType = "main") {
  if (runType !== "petDungeon" && !isLevelUnlocked(selectedSceneIndex, selectedLevel)) {
    showToast(getSceneLockedMessage());
    return;
  }
  refreshDailyState();
  const energyCost = getRunEnergyCost(runType);
  if (meta.energy.current < energyCost) { showToast("体力不足，点击顶部体力通过广告恢复"); return; }
  if (runType === "resource" && meta.dungeon.entries <= 0) { showToast("今日丰饶之境次数已用完"); return; }
  pendingRunType = runType;
  const scene = scenes[selectedSceneIndex];
  document.querySelector("#loadoutTitle").textContent = runType === "petDungeon" ? "选择灵宠试炼职业" : runType === "resource" ? "选择丰饶远征职业" : `选择${scene.name}职业`;
  document.querySelector(".loadout-hint").textContent = runType === "petDungeon" ? `零体力消耗 · 敌人按第三章通关战力上浮；首次倒下可观看广告获得强力救援。` : runType === "resource" ? `当前主题：${scene.name}；每个角色读取自己的装备方案。消耗 ${energyCost} 体力。` : `本场只提供符合「${scene.name}」世界观的职业；三名角色分别养成。消耗 ${energyCost} 体力。`;
  ui.classChoices.innerHTML = "";
  for (const combatClass of classDefinitions) {
    const themed = getSceneClassProfile(scene, combatClass.id);
    const model = getSceneCombatModel(scene.id, combatClass.id);
    const button = document.createElement("button");
    button.className = "class-card";
    button.style.setProperty("--class-color", themed.color);
    const orbitGlyph = combatClass.id === "melee" ? "◆" : combatClass.id === "ranger" ? "▷" : "⬢";
    const gearCount = Object.values(getClassGear(combatClass.id)).filter(Boolean).length;
    button.innerHTML = `<i class="class-portrait class-${combatClass.id}${scene.id === "orbit" ? " orbit-craft" : ""}" aria-hidden="true">${scene.id === "orbit" ? orbitGlyph : ""}</i><span><b>${themed.name}</b><p>${themed.description}<br>${model.icon} ${model.weapon} · ${model.attack}<br>战力 ${getCombatPower(combatClass.id)} · 装备 ${gearCount}/6</p></span><span>›</span>`;
    setHeroElementSprite(button.querySelector(".class-portrait"), scene.id, combatClass.id);
    button.addEventListener("click", () => startGame(combatClass.id, runType), { once: true });
    ui.classChoices.append(button);
  }
  ui.loadoutModal.classList.remove("hidden");
}

async function startGame(classId = selectedRunClass, runType = pendingRunType) {
  if (assetLaunchPending) return;
  const showcase = runType === "tutorialShowcase";
  if (runType !== "petDungeon" && !showcase && !isLevelUnlocked(selectedSceneIndex, selectedLevel)) {
    showToast(getSceneLockedMessage());
    return;
  }
  refreshDailyState();
  const energyCost = getRunEnergyCost(runType);
  if (meta.energy.current < energyCost) { ui.loadoutModal.classList.add("hidden"); showToast("体力不足，点击顶部体力恢复"); return; }
  assetLaunchPending = true;
  ui.loadoutModal.classList.add("asset-loading");
  ui.classChoices.querySelectorAll("button").forEach((button) => { button.disabled = true; });
  document.querySelector("#loadoutTitle").textContent = "正在装载战场素材";
  document.querySelector(".loadout-hint").textContent = "正在校验角色、敌人、背景与灵宠资源；弱网会自动切换兼容素材。";
  let assetsReady = false;
  try {
    assetsReady = await prepareSceneAssets(scenes[selectedSceneIndex].id);
  } catch (error) {
    assetsReady = false;
  }
  assetLaunchPending = false;
  ui.loadoutModal.classList.remove("asset-loading");
  if (!assetsReady) showToast("部分素材仍在加载，已启用兼容占位并后台重试");
  unlockAudio();
  rememberSceneClass(classId);
  if (!showcase) lastRunType = runType;
  if (runType === "resource") {
    if (meta.dungeon.entries <= 0) { showToast("今日丰饶之境次数已用完"); return; }
    meta.dungeon.entries -= 1;
  }
  if (runType === "petDungeon" && !ADMIN_MODE) {
    if (pendingPetEntryKind === "free") meta.petDungeon.freeEntries = Math.max(0, meta.petDungeon.freeEntries - 1);
    pendingPetEntryKind = null;
  }
  if (!QA_MODE && !ADMIN_MODE && !showcase) meta.energy.current -= energyCost;
  if (!showcase) {
    saveMeta();
  }
  game = makeGame(runType);
  if (showcase) configureShowcaseBuild(game);
  const launchTutorial = showcase || (runType === "main" && game.sceneIndex === 0 && game.missionLevel === 1
    && !meta.tutorial.completed && (tutorialFlow.battlePending || shouldAutoStartTutorial()));
  const openingProfile = game.openingSequence.profile;
  for (let index = 0; index < game.initialEnemyCount; index += 1) {
    const type = index === game.initialEnemyCount - 1 && !game.newPlayerRamp ? "runner" : "grunt";
    const lane = openingProfile.angles[index % openingProfile.angles.length];
    const formationOffset = Math.floor(index / openingProfile.angles.length) * .12 * (index % 2 ? 1 : -1);
    const enemy = spawnEnemy(type, null, null, lane + formationOffset);
    enemy.openingEntrant = true;
    enemy.openingEntryDelay = index * .14;
    enemy.openingEntryDuration = game.newPlayerRamp ? 1.35 : 1.05;
    enemy.openingEntryAngle = lane;
    enemy.openingEntryRendered = false;
    game.openingSequence.entryCount += 1;
  }
  document.querySelector("#app").dataset.scene = game.scene.id;
  document.querySelector("#app").dataset.showcase = String(showcase);
  // Render one complete battlefield frame behind the still-visible loading
  // modal. This pays the first Canvas texture upload and articulated-sprite
  // setup cost before the player receives control instead of hitching on step 1.
  render();
  ui.loadoutModal.classList.add("hidden");
  mode = "playing";
  paused = false;
  manuallyPaused = false;
  ui.home.classList.add("hidden");
  ui.result.classList.add("hidden");
  ui.retry.disabled = false;
  ui.upgrade.classList.add("hidden");
  ui.pauseOverlay.classList.add("hidden");
  ui.reviveModal.classList.add("hidden");
  ui.hud.classList.remove("hidden");
  ui.pause.textContent = "Ⅱ";
  const ultimate = game.player.combatClass;
  ui.pulseName.textContent = ultimate.ultimateName;
  ui.pulse.querySelector(".pulse-icon").textContent = ultimate.ultimateIcon;
  ui.pulse.dataset.classId = game.player.combatClass.id;
  ui.pulse.setAttribute("aria-label", `释放${ultimate.ultimateName}`);
  ui.bossName.textContent = game.scene.boss;
  syncHud();
  if (showcase) igniteShowcaseArrival();
  if (launchTutorial) beginCombatTutorial();
  else hideTutorialCard();
  tone(225, 0.11, "sawtooth", 0.045, 1.5);
}

function finishShowcaseTutorial(won) {
  hideTutorialCard();
  mode = "result";
  paused = true;
  manuallyPaused = false;
  if (won) {
    meta.tutorial = { version: 2, completed: true };
    tutorialFlow = { homeStep: 0, battlePending: false, featurePaused: false };
    selectedSceneIndex = 0;
    selectedLevel = 1;
    lastRunType = "main";
    saveMeta();
  } else {
    lastRunType = "tutorialShowcase";
  }
  ui.hud.classList.add("hidden");
  ui.upgrade.classList.add("hidden");
  ui.pauseOverlay.classList.add("hidden");
  ui.result.classList.remove("hidden");
  ui.resultBadge.textContent = won ? "巅峰战力演练 · 完成" : "巅峰战力演练 · 重试";
  ui.resultBadge.classList.toggle("fail", !won);
  ui.resultTitle.textContent = won ? "你已经见过这套游戏的巅峰火力" : "训练首领仍在等待";
  ui.resultSubtitle.textContent = won
    ? "临时满配权限已回收；正式第一关将回到 LV.1、初始属性、普通敌人和正常成长节奏。"
    : "训练不会消耗体力，也不会写入养成数据；重新进入即可继续体验。";
  ui.resultTime.textContent = formatTime(game.elapsed);
  ui.resultKills.textContent = game.kills;
  ui.resultCoins.textContent = "+0";
  ui.resultLevel.textContent = won ? "MAX → 1" : "MAX";
  ui.resultLoot.classList.remove("hidden");
  ui.resultLoot.innerHTML = won
    ? `<b>训练数据已隔离</b><span style="--rarity:#77f2ff">本局不发放金币、装备或通关进度</span><span style="--rarity:#d8ff7a">正式局：拾取经验 → 选择技能路径 → 击败首领</span><span style="--rarity:#ffd978">右侧功能：每日任务、活动、丰饶之境与商城</span>`
    : `<b>巅峰权限仍为临时状态</b><span style="--rarity:#77f2ff">再次训练不会消耗体力</span>`;
  ui.resultActionText.textContent = won ? "回归初始战力 · 正式出击" : "重新进入满配训练";
  ui.retry.disabled = false;
  tone(won ? 659 : 160, won ? .45 : .3, won ? "triangle" : "sawtooth", .065, won ? 1.45 : .7);
}

function finishGame(won) {
  if (mode !== "playing") return;
  if (game?.showcase) {
    finishShowcaseTutorial(won);
    return;
  }
  lastRunResult = { won: Boolean(won), runType: game.runType, sceneIndex: game.sceneIndex, missionLevel: game.missionLevel };
  hideTutorialCard();
  mode = "result";
  paused = true;
  const resourceRun = game.runType === "resource";
  const petRun = game.runType === "petDungeon";
  if (game.gearDrops.length) {
    for (const drop of game.gearDrops) if (!drop.collected) game.loot.push(drop.item);
    game.gearDrops.length = 0;
  }
  if (resourceRun && won) game.loot.push(createGuaranteedGear(game.sceneIndex >= 3 ? "epic" : "rare"));
  const clearBonus = petRun ? (won ? 90 : 15) : resourceRun ? (won ? 120 + getAccountProgress().level * 6 : 18) : won ? 38 + game.missionLevel * 4 + game.sceneIndex * 10 : 10;
  let salvageCoins = 0;
  if (!QA_MODE) {
    for (const item of game.loot) {
      if (meta.equipment.length < 60) meta.equipment.push(item);
      else salvageCoins += rarityDefinitions[item.rarity].multiplier * 12;
    }
  }
  const earned = game.coins + clearBonus + Math.round(salvageCoins);
  let unlockedScene = null;
  if (!QA_MODE) {
    const divineState = getDivineGearState(game.player.combatClass.id);
    if (won && !resourceRun && game.divineTrialActive && !divineState.unlocked) {
      const trialStage = `${game.scene.id}-${game.missionLevel}`;
      if (!divineState.trialStages.includes(trialStage)) divineState.trialStages.push(trialStage);
      divineState.trialRuns = Math.min(2, divineState.trialStages.length);
    }
    meta.coins += earned;
    meta.bestWave = Math.max(meta.bestWave, game.wave);
    meta.daily.runs += 1;
    meta.daily.kills += game.kills;
    meta.daily.xp += game.pickedXp || 0;
    if (resourceRun && won) meta.dungeon.clears += 1;
    if (petRun && won) {
      meta.petDungeon.clears += 1;
      const rewardPet = !meta.pet.owned.includes("warHound") ? "warHound" : !meta.pet.owned.includes("herbSprite") ? "herbSprite" : null;
      if (rewardPet) {
        meta.pet.owned.push(rewardPet);
        game.petReward = petDefinitions.find((pet) => pet.id === rewardPet);
      }
    }
    if (won && !game.scene.endless && !resourceRun && !petRun) meta.wins += 1;
    if (won && !game.scene.endless && !resourceRun && !petRun) {
      const previous = meta.progress[game.scene.id];
      meta.progress[game.scene.id] = Math.max(previous, game.missionLevel);
      if (game.missionLevel === LEVELS_PER_SCENE && previous < LEVELS_PER_SCENE && game.sceneIndex < scenes.length - 1 && !scenes[game.sceneIndex + 1].endless) {
        if (isSceneUnlocked(game.sceneIndex + 1)) unlockedScene = scenes[game.sceneIndex + 1];
      }
    }
    refreshPetProgression();
    saveMeta();
  }

  if (resourceRun || petRun) {
    selectedSceneIndex = game.sceneIndex;
    selectedLevel = game.missionLevel;
  } else if (won && game.missionLevel < LEVELS_PER_SCENE) {
    selectedSceneIndex = game.sceneIndex;
    selectedLevel = game.missionLevel + 1;
  } else {
    // Keep the map anchored to the chapter the player just finished. Advancing
    // here made the map appear to jump as soon as the final-stage result closed.
    selectedSceneIndex = game.sceneIndex;
    selectedLevel = game.missionLevel;
  }
  meta.currentScene = selectedSceneIndex;
  meta.currentLevel = selectedLevel;
  if (!QA_MODE) saveMeta();

  ui.hud.classList.add("hidden");
  ui.upgrade.classList.add("hidden");
  ui.pauseOverlay.classList.add("hidden");
  ui.result.classList.remove("hidden");
  ui.resultBadge.textContent = petRun ? (won ? "灵宠试炼 · 完成" : "灵宠试炼 · 失利") : resourceRun ? (won ? "丰饶远征 · 完成" : "丰饶远征 · 失利") : game.scene.endless ? `修行至 ${getRealmName(game.player.level)}` : won ? `${game.scene.shortName} ${String(game.missionLevel).padStart(2, "0")} · 完成` : "防线失守";
  ui.resultBadge.classList.toggle("fail", !won);
  ui.resultTitle.textContent = petRun ? (won ? (game.petReward ? `${game.petReward.name}加入队伍` : "灵宠获得成长") : "试炼暂未通过") : resourceRun ? (won ? "补给满载而归" : "整备后再出发") : game.scene.endless ? "本次修行结束" : won ? "区域已收复" : "防线被突破";
  ui.resultSubtitle.textContent = petRun ? (won ? game.petReward ? `${game.petReward.detail} · 已可在军械库选择` : "已获得灵宠培养资源与补给币" : "首次免费机会强度较高；观看救援广告复活后可获得本局增幅") : resourceRun ? `今日剩余 ${meta.dungeon.entries} 次 · 通关装备已送入军械库` : game.scene.endless ? `共跨越 ${game.wave} 重天，击败 ${game.kills} 名对手` : unlockedScene
    ? `新章节「${unlockedScene.name}」已经解锁`
    : won && game.missionLevel === LEVELS_PER_SCENE && game.sceneIndex < scenes.length - 1
      ? `${scenes[game.sceneIndex + 1].name}入口已发现 · ${getSceneLockedMessage(game.sceneIndex + 1)}`
    : won && game.missionLevel < LEVELS_PER_SCENE
      ? `${game.scene.boss}已被清除，下一关已经开放`
      : won ? "所有多元战区均已收复" : "强化基地后，再次夺回这个区域";
  ui.resultTime.textContent = formatTime(game.elapsed);
  ui.resultKills.textContent = game.kills;
  ui.resultCoins.textContent = `+${earned}`;
  ui.resultLevel.textContent = game.scene.endless ? getRealmName(game.player.level) : game.player.level;
  const divineState = getDivineGearState(game.player.combatClass.id);
  const divineReady = !divineState.unlocked && divineState.trialRuns >= 2;
  const lootMarkup = game.loot.length
    ? `<b>本局装备掉落${salvageCoins ? ` · 仓库已满，自动回收 ◆${Math.round(salvageCoins)}` : ""}</b>${game.loot.map((item) => `<span style="--rarity:${rarityDefinitions[item.rarity].color}">${item.icon} ${item.name}</span>`).join("")}`
    : "";
  const divineMarkup = divineReady ? `<b class="divine-result-title">神装试玩已完成</b><span style="--rarity:#ffd86b">${divineGearDefinitions[game.player.combatClass.id].icon} ${divineGearDefinitions[game.player.combatClass.id].name}可永久解锁</span><button id="resultDivineUnlock">▶ 看广告永久解锁</button>` : "";
  ui.resultLoot.classList.toggle("hidden", !lootMarkup && !divineMarkup);
  ui.resultLoot.innerHTML = lootMarkup + divineMarkup;
  ui.resultLoot.querySelector("#resultDivineUnlock")?.addEventListener("click", () => unlockDivineGearWithAd(game.player.combatClass.id));
  const autoOfferDivineUnlock = won && !resourceRun && game.sceneIndex === 0 && game.missionLevel === 2 && !divineState.unlocked;
  if (autoOfferDivineUnlock) {
    const classId = game.player.combatClass.id;
    setTimeout(() => {
      if (mode === "result" && !getDivineGearState(classId).unlocked) unlockDivineGearWithAd(classId, true, "stage2");
    }, 650);
  }
  const nextSceneIsLocked = won && !resourceRun && game.missionLevel === LEVELS_PER_SCENE && game.sceneIndex < scenes.length - 1 && !isSceneUnlocked(game.sceneIndex + 1);
  ui.resultActionText.textContent = petRun ? (meta.petDungeon.freeEntries > 0 || meta.petDungeon.adEntries > 0 || ADMIN_MODE ? "再次试炼" : "今日次数已用完") : resourceRun ? (meta.dungeon.entries > 0 ? "再次远征" : "今日次数已用完") : nextSceneIsLocked ? "前往解锁主题装扮" : game.scene.endless ? "再次修行" : won && (game.missionLevel < LEVELS_PER_SCENE || game.sceneIndex < scenes.length - 1) ? "进入下一关" : "再次挑战";
  ui.retry.disabled = petRun ? (!ADMIN_MODE && meta.petDungeon.freeEntries <= 0 && meta.petDungeon.adEntries <= 0) : resourceRun && meta.dungeon.entries <= 0;
  tone(won ? 523 : 120, won ? 0.35 : 0.5, won ? "triangle" : "sawtooth", 0.06, won ? 1.5 : 0.55);
}

function returnHome() {
  hideTutorialCard();
  mode = "home";
  paused = false;
  game = null;
  document.querySelector("#app").dataset.showcase = "false";
  ui.result.classList.add("hidden");
  ui.hud.classList.add("hidden");
  ui.pauseOverlay.classList.add("hidden");
  ui.home.classList.remove("hidden");
  renderHome();
  switchHomePanel("command");
}

function update(dt) {
  game.elapsed += dt;
  game.openingGrace = Math.max(0, game.newPlayerRamp ? 8 - game.elapsed : 0);
  if (game.openingSequence && !game.openingSequence.completed) {
    const opening = game.openingSequence;
    opening.time = Math.min(opening.duration, opening.time + dt);
    opening.stage = opening.time < .72 ? "vector-lock" : opening.time < 2.45 ? "first-contact" : opening.time < opening.duration ? "pressure" : "secured";
    opening.completed = opening.time >= opening.duration;
  }
  game.flash = Math.max(0, game.flash - dt);
  game.divineAwakening = Math.max(0, game.divineAwakening - dt);
  updateDivineOverdrive(dt);
  game.invulnerable = Math.max(0, game.invulnerable - dt);
  game.shake = Math.max(0, game.shake - dt * 15);
  game.bossShock = Math.max(0, game.bossShock - dt);
  game.player.staggerTimer = Math.max(0, game.player.staggerTimer - dt);
  game.player.damageFlash = Math.max(0, game.player.damageFlash - dt * 2.65);
  if (game.gearPickupFx) {
    game.gearPickupFx.time = Math.max(0, game.gearPickupFx.time - dt);
    if (game.gearPickupFx.time <= 0) game.gearPickupFx = null;
  }
  if (game.upgradeFeedback) {
    game.upgradeFeedback.time = Math.max(0, game.upgradeFeedback.time - dt);
    if (game.upgradeFeedback.time <= 0) game.upgradeFeedback = null;
  }
  game.player.muzzle = Math.max(0, game.player.muzzle - dt * 8);
  const attackPlaybackRate = game.player.combatClass.id === "melee" ? 2.5 : 3.8;
  game.player.attackAnim = Math.max(0, game.player.attackAnim - dt * attackPlaybackRate);
  if (game.banner?.time) game.banner.time = Math.max(0, game.banner.time - dt);
  updateBossCinematic(dt);
  game.comboTimer -= dt;
  if (game.comboTimer <= 0) game.combo = 0;
  if (game.victorySequence) {
    updateVictorySequence(dt);
    if (mode !== "playing") return;
    updateXpDrops(dt);
    updateGearDrops(dt);
    updateEffects(dt);
    syncHud();
    return;
  }
  updatePlayerMovement(dt);
  updateDivineDelivery(dt);
  updateCultivationAbilities(dt);
  updateCompanionPet(dt);
  updateSupportDrones(dt);
  updateOrbitGalaxyDefense(dt);
  updateDirector(dt);

  if (game.newPlayerRamp && !game.pacingCueShown && game.elapsed >= 8) {
    game.pacingCueShown = true;
    game.banner = { text: "尸潮升压", sub: "保持移动，利用刚获得的强化撕开包围", time: 2.25 };
    game.shockwaves.push({ x: game.player.x, y: game.player.y, radius: 20, maxRadius: 170, life: .58, maxLife: .58, color: game.scene.palette.accent });
    game.flash = Math.max(game.flash, .12);
    tone(126, .09, "sawtooth", .035, 1.32);
  }

  const nextWave = game.scene.endless ? Math.floor(game.elapsed / game.waveSeconds) + 1 : Math.min(TOTAL_WAVES, Math.floor(game.elapsed / game.waveSeconds) + 1);
  if (nextWave !== game.wave) {
    game.wave = nextWave;
    if (game.scene.endless) game.world.domainIndex = Math.floor((nextWave - 1) / 4) % cultivationDomains.length;
    announceWave(nextWave);
  }

  if (!game.scene.endless && game.wave === TOTAL_WAVES && !game.bossSpawned) spawnBoss();
  if (game.scene.endless && game.wave % 5 === 0 && game.lastBossWave !== game.wave && !game.boss) {
    game.lastBossWave = game.wave;
    spawnBoss();
  }

  game.spawnTimer -= dt;
  const dynamicEnemyCap = Math.max(26, Math.round(PERFORMANCE_PROFILE.enemyCap * (.78 + game.performance.quality * .22)));
  if (game.spawnTimer <= 0 && game.enemies.length < dynamicEnemyCap) {
    const reinforcementChance = 0.13 + (game.levelModifier.spawn - 1) * 1.6;
    const amount = game.wave >= 4 && Math.random() < reinforcementChance * game.director ? 2 : 1;
    for (let i = 0; i < amount; i += 1) spawnEnemy(pickEnemyType());
    const pressure = (0.98 - game.wave * 0.092 - Math.min(game.elapsed / 800, 0.1)) / game.levelModifier.spawn;
    const openingSpawnScale = game.newPlayerRamp ? 1.28 - Math.min(1, game.elapsed / 24) * .28 : 1;
    game.spawnTimer = Math.max(0.24, pressure / game.director) * openingSpawnScale * rand(0.8, 1.2);
  }

  game.shotTimer -= dt;
  if (game.shotTimer <= 0) {
    shoot();
    game.shotTimer = game.player.fireInterval;
  }

  game.pulseTimer = Math.max(0, game.pulseTimer - dt);
  updateBullets(dt);
  updateDerivedCombatMechanics(dt);
  updateEnemies(dt);
  updateEnemyProjectiles(dt);
  updateBossWarnings(dt);
  updateXpDrops(dt);
  updateGearDrops(dt);
  updateMedkits(dt);
  updateEffects(dt);
  updateCombatTutorial();
  syncHud();
}

function updateXpDrops(dt) {
  const player = game.player;
  for (const drop of game.xpDrops) {
    drop.age += dt;
    const dx = player.x - drop.x;
    const dy = player.y - drop.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    if (drop.age > .22 && distance < player.pickupRange) {
      const pull = Math.min(720, 170 + (player.pickupRange - distance) * 7.5);
      drop.x += dx / distance * pull * dt;
      drop.y += dy / distance * pull * dt;
    }
    if (distance < 17) {
      drop.collected = true;
      game.pickedXp += 1;
      gainXp(drop.value);
      makeParticles(drop.x, drop.y, drop.color, 5, 70);
      if (game.victorySequence) {
        game.victorySequence.pickupToneCount += 1;
        if (game.victorySequence.pickupToneCount % 6 === 1) tone(520 + Math.min(220, drop.value * 7), .045, "sine", .012, 1.3);
      } else {
        tone(520 + Math.min(220, drop.value * 7), .045, "sine", .012, 1.3);
      }
    }
  }
  retainInPlace(game.xpDrops, keepUncollected);
}

function updateMedkits(dt) {
  const player = game.player;
  for (const kit of game.medkits) {
    kit.age += dt;
    kit.pulse += dt * 4;
    const dx = player.x - kit.x;
    const dy = player.y - kit.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    if (game.health < game.maxHealth && distance < player.pickupRange * .7) {
      const pull = Math.min(540, 130 + (player.pickupRange - distance) * 5);
      kit.x += dx / distance * pull * dt;
      kit.y += dy / distance * pull * dt;
    }
    if (game.health < game.maxHealth && distance < 19) {
      kit.collected = true;
      const heal = Math.max(1, Math.round(game.maxHealth * .2));
      game.health = Math.min(game.maxHealth, game.health + heal);
      addFloater(player.x, player.y - 48, `血包 +${heal}`, "#7dffac", 13);
      game.shockwaves.push({ x: player.x, y: player.y, radius: 4, maxRadius: 52, life: .48, color: "#68ff9d" });
      makeParticles(kit.x, kit.y, "#78ffac", 14, 115);
      tone(640, .12, "sine", .03, 1.45);
    }
  }
  retainInPlace(game.medkits, keepActiveMedkit);
}

function spawnGearDrop(item, x, y) {
  if (!game || !item) return null;
  if (game.gearDrops.length >= 12) {
    const oldest = game.gearDrops.shift();
    if (oldest?.item) game.loot.push(oldest.item);
  }
  const drop = {
    item,
    x,
    y,
    age: 0,
    pulse: rand(0, Math.PI * 2),
    seed: Math.random() * Math.PI * 2,
    collected: false,
    rendered: false,
  };
  game.gearDrops.push(drop);
  return drop;
}

function collectGearDrop(drop) {
  if (!drop || drop.collected) return;
  drop.collected = true;
  game.loot.push(drop.item);
  const rarity = rarityDefinitions[drop.item.rarity] || rarityDefinitions.common;
  const tier = Math.max(0, ["common", "rare", "epic", "legendary"].indexOf(drop.item.rarity));
  const rings = 2 + tier;
  game.gearPickupFx = {
    time: 1.45 + tier * .12,
    maxTime: 1.45 + tier * .12,
    item: drop.item,
    color: rarity.color,
    tier,
    rings,
    rendered: false,
  };
  game.lastGearPickup = { name: drop.item.name, rarity: drop.item.rarity, rings, collectedAt: game.elapsed };
  game.banner = { text: `${rarity.name}装备已获取`, sub: `${drop.item.name} · ${formatGearStat(drop.item)}`, time: 2.15 };
  addFloater(game.player.x, game.player.y - 64, `${drop.item.icon} ${rarity.name}装备接入`, rarity.color, 13 + tier);
  for (let ring = 0; ring < rings; ring += 1) game.shockwaves.push({ x: game.player.x, y: game.player.y, radius: 5 + ring * 8, maxRadius: 72 + ring * 28, life: .58 + ring * .1, maxLife: .58 + ring * .1, color: ring % 2 ? "#ffffff" : rarity.color, lineWidth: 2 + Math.min(3, tier) });
  makeDirectionalParticles(game.player.x, game.player.y - 12, rarity.color, 18 + tier * 12, 145 + tier * 35, -Math.PI / 2, Math.PI * 1.8, tier >= 2 ? "shard" : "spark");
  game.shake = Math.max(game.shake, preferences.reduceMotion ? 2 : 4 + tier * 2.2);
  game.flash = Math.max(game.flash, preferences.reduceMotion ? .08 : .14 + tier * .08);
  tone(410 + tier * 90, .12, "triangle", .035, 1.45);
  setTimeout(() => tone(620 + tier * 95, .17, "sine", .028, 1.32), 80);
  if (tier >= 2) vibrateFeedback(tier === 3 ? [28, 22, 55] : [22, 18, 34]);
}

function updateGearDrops(dt) {
  const player = game.player;
  for (const drop of game.gearDrops) {
    drop.age += dt;
    drop.pulse += dt * (2.8 + (drop.item.rarity === "legendary" ? 1.4 : 0));
    const dx = player.x - drop.x;
    const dy = player.y - drop.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const victoryPull = game.victorySequence && game.victorySequence.time >= 1.55;
    if (victoryPull || (drop.age > .25 && distance < player.pickupRange * .85)) {
      const pull = victoryPull ? Math.min(900, 260 + game.victorySequence.time * 190 + distance) : Math.min(620, 160 + (player.pickupRange - distance) * 7);
      drop.x += dx / distance * pull * dt;
      drop.y += dy / distance * pull * dt;
    }
    if (distance < 24) collectGearDrop(drop);
  }
  retainInPlace(game.gearDrops, keepUncollected);
}

function activateDivineGearTrial() {
  if (game.divineTrialActive) return;
  const player = game.player;
  const stats = getDivineTrialStats(game.sceneIndex, game.missionLevel);
  const definition = divineGearDefinitions[player.combatClass.id];
  const healthGain = Math.round(stats.health * player.combatClass.health * (1 + getGearResonance(player.combatClass.id).health));
  player.damage *= 1 + stats.damage;
  player.critChance += stats.crit;
  player.pulseBonus += stats.pulse;
  player.divineGearLevel = 1;
  game.maxHealth += healthGain;
  game.health = Math.min(game.maxHealth, game.health + healthGain);
  game.pulseTimer = 0;
  game.invulnerable = Math.max(game.invulnerable, 1.45);
  game.divineTrialActive = true;
  game.divineAwakening = 2.15;
  game.banner = { text: `${definition.name} · 神器降临`, sub: `伤害 +${Math.round(stats.damage * 100)}% · 生命 +${healthGain} · 暴击 +${Math.round(stats.crit * 100)}%`, time: 3.8 };
  addFloater(player.x, player.y - 58, `超神装备接入 · ${definition.attack}`, "#fff2a5", 14);
  for (let ring = 0; ring < 5; ring += 1) game.shockwaves.push({ x: player.x, y: player.y, radius: 8 + ring * 10, maxRadius: 110 + ring * 46, life: .85 + ring * .16, color: ring % 2 ? definition.secondary : definition.primary });
  makeDirectionalParticles(player.x, player.y, definition.primary, 76, 260, -Math.PI / 2, Math.PI * 2, player.combatClass.id === "mage" ? "glyph" : "spark");
  makeDirectionalParticles(player.x, player.y - 25, "#ffffff", 34, 185, -Math.PI / 2, 1.8, "glyph");
  game.shake = Math.max(game.shake, 16);
  game.flash = Math.max(game.flash, .82);
  tone(330, .18, "triangle", .05, 1.8);
  setTimeout(() => tone(660, .24, "sine", .045, 1.55), 100);
  vibrateFeedback([32, 24, 78]);
}

function updateDivineOverdrive(dt) {
  if (!game?.divineOverdrive) return;
  game.divineOverdrive = Math.max(0, game.divineOverdrive - dt);
  game.divineOverdriveFx = (game.divineOverdriveFx || 0) - dt;
  if (game.divineOverdriveFx > 0) return;
  game.divineOverdriveFx = .085;
  const player = game.player;
  const angle = rand(0, Math.PI * 2);
  const radius = rand(22, 64);
  makeDirectionalParticles(player.x + Math.cos(angle) * radius, player.y + Math.sin(angle) * radius * .45, Math.random() < .5 ? "#fff5b0" : "#6ffff1", 3, 90, angle, .8, "spark");
}

function activateDivineRescueOverdrive() {
  if (!game) return;
  const player = game.player;
  game.health = game.maxHealth;
  game.invulnerable = 3.2;
  game.pulseTimer = 0;
  game.divineOverdrive = 18;
  player.damage *= 4.8;
  player.fireInterval *= .42;
  player.bulletCount += 2;
  player.pierce += 4;
  player.critChance = Math.max(player.critChance, .72);
  for (const enemy of [...game.enemies]) {
    if (enemy.type === "boss") {
      enemy.hp = Math.max(1, enemy.hp * .42);
      enemy.shield = 0;
    } else damageEnemy(enemy, enemy.maxHp * 2, true, true);
  }
  game.banner = { text: "神器完全解放 · 横推模式", sub: "本局神威：火力 ×4.8 · 极速连击 · 无限贯穿", time: 4.2 };
  for (let ring = 0; ring < 5; ring += 1) game.shockwaves.push({ x: player.x, y: player.y, radius: 12 + ring * 14, maxRadius: 180 + ring * 62, life: .9 + ring * .14, color: ring % 2 ? "#71fff0" : "#ffe177" });
  makeDirectionalParticles(player.x, player.y, "#fff0a0", 96, 360, -Math.PI / 2, Math.PI * 2, "spark");
  game.shake = 22;
  game.flash = 1;
}

function updateDivineDelivery(dt) {
  const delivery = game.divineDelivery;
  if (!delivery || delivery.collected) return;
  delivery.time += dt;
  if (!delivery.announced && delivery.time > .2) {
    delivery.announced = true;
    const state = getDivineGearState(game.player.combatClass.id);
    game.banner = {
      text: "战略无人机正在投送超神装备",
      sub: state.trialRuns >= 2 ? "未永久解锁，将继续为本局投送" : `限时体验进度 ${state.trialRuns}/2 · 靠近补给箱拾取`,
      time: 2.8,
    };
  }
  if (!delivery.dropped && delivery.time >= 1.65) {
    delivery.dropped = true;
    delivery.dropX = game.player.x + Math.cos(game.player.aimAngle + .7) * 76;
    delivery.dropY = game.player.y + Math.sin(game.player.aimAngle + .7) * 54;
    game.shockwaves.push({ x: delivery.dropX, y: delivery.dropY, radius: 3, maxRadius: 44, life: .62, color: "#ffd66b" });
    makeDirectionalParticles(delivery.dropX, delivery.dropY, "#bcecff", 15, 100, Math.PI / 2, .8, "spark");
    tone(190, .12, "square", .025, .72);
  }
  if (!delivery.dropped) return;
  let dx = game.player.x - delivery.dropX;
  let dy = game.player.y - delivery.dropY;
  let distance = Math.max(1, Math.hypot(dx, dy));
  if (delivery.time > 4 && distance > 32) {
    const pull = Math.min(230, 85 + (delivery.time - 4) * 42);
    delivery.dropX += dx / distance * pull * dt;
    delivery.dropY += dy / distance * pull * dt;
    dx = game.player.x - delivery.dropX;
    dy = game.player.y - delivery.dropY;
    distance = Math.hypot(dx, dy);
  }
  if (distance <= 32) {
    delivery.collected = true;
    activateDivineGearTrial();
  }
}

function updatePlayerMovement(dt) {
  const keyboardX = (movementKeys.has("ArrowRight") || movementKeys.has("KeyD") ? 1 : 0) - (movementKeys.has("ArrowLeft") || movementKeys.has("KeyA") ? 1 : 0);
  const keyboardY = (movementKeys.has("ArrowDown") || movementKeys.has("KeyS") ? 1 : 0) - (movementKeys.has("ArrowUp") || movementKeys.has("KeyW") ? 1 : 0);
  let moveX = keyboardX || game.move.x;
  let moveY = keyboardY || game.move.y;
  const length = Math.hypot(moveX, moveY);
  if (length > 0) {
    moveX /= Math.max(1, length);
    moveY /= Math.max(1, length);
    const staggerScale = game.player.staggerTimer > 0 ? .38 : 1;
    const nextX = game.player.x + moveX * game.player.moveSpeed * staggerScale * dt;
    const nextY = game.player.y + moveY * game.player.moveSpeed * staggerScale * dt;
    const canMoveBoth = !isWorldPositionBlocked(nextX, nextY);
    const canMoveX = !isWorldPositionBlocked(nextX, game.player.y);
    const canMoveY = !isWorldPositionBlocked(game.player.x, nextY);
    if (canMoveBoth) { game.player.x = nextX; game.player.y = nextY; }
    else if (canMoveX) game.player.x = nextX;
    else if (canMoveY) game.player.y = nextY;
    else game.player.blockedPulse = .18;
    game.player.walkPhase += dt * (8 + Math.min(4, length * 4));
    if (Math.floor(game.player.walkPhase / Math.PI) !== Math.floor(game.player.lastFootstepPhase / Math.PI)) {
      const side = Math.floor(game.player.walkPhase / Math.PI) % 2 ? -1 : 1;
      game.groundMarks.push({ x: game.player.x - moveY * side * 7, y: game.player.y + 25 + moveX * side * 7, angle: Math.atan2(moveY, moveX), life: game.scene.id === "snow" ? 5 : 1.7, maxLife: game.scene.id === "snow" ? 5 : 1.7 });
    }
    game.player.lastFootstepPhase = game.player.walkPhase;
  }
  game.player.blockedPulse = Math.max(0, game.player.blockedPulse - dt);
}

function isWorldPositionBlocked(x, y) {
  if (game.scene.id === "orbit") return false;
  const tile = game.scene.endless ? 1080 : 980;
  const localX = ((x + tile / 2) % tile + tile) % tile - tile / 2;
  const localY = ((y + tile / 2) % tile + tile) % tile - tile / 2;
  const edge = game.scene.id === "hospital" ? 390 : 405;
  const lane = game.scene.id === "city" ? 150 : game.scene.id === "hospital" ? 190 : 175;
  return (Math.abs(localX) > edge && Math.abs(localY) > lane) || (Math.abs(localY) > edge && Math.abs(localX) > lane);
}

function launchCultivationShot(x, y, target, damage, color, style = "orb") {
  const angle = Math.atan2(target.y - y, target.x - x);
  game.bullets.push({
    x, y, vx: Math.cos(angle) * 520, vy: Math.sin(angle) * 520,
    damage, pierceLeft: style === "blade" ? 2 : 0, explosive: false,
    color, accent: "#ffffff", visual: style === "blade" ? "pulse" : "magic", attackStyle: style,
    fx: style === "blade" ? "spiritSword" : "spiritPet", trail: [], age: 0,
    size: style === "blade" ? 4 : 5, hits: new Set(), dead: false, life: 1.5,
  });
}

function updateCultivationAbilities(dt) {
  if (!game.scene.endless) return;
  const player = game.player;
  if (player.wardLevel > 0) game.health = Math.min(game.maxHealth, game.health + game.maxHealth * (.00035 + player.wardLevel * .00008) * dt * 60);
  if (player.spiritPetLevel > 0) {
    player.petTimer -= dt;
    if (player.petTimer <= 0) {
      const targets = game.enemies.filter((enemy) => !enemy.dead).sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y));
      for (let i = 0; i < Math.min(player.spiritPets, targets.length); i += 1) {
        const angle = ambienceTime * 1.7 + i / player.spiritPets * Math.PI * 2;
        launchCultivationShot(player.x + Math.cos(angle) * 48, player.y + Math.sin(angle) * 24 - 12, targets[i], player.damage * (.42 + player.spiritPetLevel * .055), "#ffd88a", "orb");
      }
      player.petTimer = Math.max(.34, 1.15 - player.spiritPetLevel * .055);
    }
  }
  if (player.tribulationLevel > 0) {
    player.tribulationTimer -= dt;
    if (player.tribulationTimer <= 0) {
      const targets = game.enemies.filter((enemy) => !enemy.dead).sort((a, b) => b.realm - a.realm || b.hp - a.hp).slice(0, Math.min(5, 1 + Math.floor(player.tribulationLevel / 2)));
      for (const enemy of targets) {
        damageEnemy(enemy, player.damage * (1.75 + player.tribulationLevel * .22), true, true);
        game.lightnings.push({ x: enemy.x, y: enemy.y, life: .28, maxLife: .28, seed: rand(0, 99) });
        game.shockwaves.push({ x: enemy.x, y: enemy.y, radius: 3, maxRadius: 44, life: .3, color: "#dfffa8" });
      }
      player.tribulationTimer = Math.max(1.55, 5.2 - player.tribulationLevel * .28);
      game.shake = Math.max(game.shake, 5);
      tone(105, .12, "sawtooth", .035, 2.6);
    }
  }
}

function getCompanionPetPosition() {
  const angle = ambienceTime * .9 + Math.PI * .72;
  return { x: game.player.x + Math.cos(angle) * 46, y: game.player.y + Math.sin(angle) * 24 + 8 };
}

function updateCompanionPet(dt) {
  const player = game.player;
  const pet = player.companionPet;
  if (!pet) return;
  player.companionPetTimer -= dt;
  if (player.companionPetTimer > 0) return;
  const origin = getCompanionPetPosition();
  const target = game.enemies.filter((enemy) => !enemy.dead).sort((a, b) => Math.hypot(a.x - origin.x, a.y - origin.y) - Math.hypot(b.x - origin.x, b.y - origin.y))[0];
  if (target && Math.hypot(target.x - origin.x, target.y - origin.y) < 390) {
    launchCultivationShot(origin.x, origin.y - 8, target, player.damage * pet.damage, pet.color, pet.style);
    makeDirectionalParticles(origin.x, origin.y - 8, pet.color, 4, 72, Math.atan2(target.y - origin.y, target.x - origin.x), .7, "spark");
    player.companionPetTimer = pet.interval;
  } else player.companionPetTimer = .18;
}

function drawCompanionPet() {
  const pet = game.player.companionPet;
  if (!pet) return;
  const position = getCompanionPetPosition();
  const bob = Math.sin(ambienceTime * 5.2) * 2.5;
  ctx.save(); ctx.translate(position.x, position.y + bob);
  ctx.fillStyle = "rgba(0,0,0,.34)"; ctx.beginPath(); ctx.ellipse(0, 19 - bob, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = "lighter";
  const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 37);
  aura.addColorStop(0, colorAlpha(pet.color, .22)); aura.addColorStop(1, colorAlpha(pet.color, 0));
  ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, 37, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  let spriteRendered = false;
  if (isAssetRenderable(companionAtlas)) {
    const sourceWidth = companionAtlas.naturalWidth / 3;
    const facing = Math.cos(ambienceTime * .9 + Math.PI * .72) < 0 ? -1 : 1;
    const attackPulse = game.player.companionPetTimer > pet.interval - .16 ? Math.sin((pet.interval - game.player.companionPetTimer) / .16 * Math.PI) : 0;
    ctx.scale(facing, 1);
    ctx.rotate(Math.sin(ambienceTime * 3.1) * .025 - attackPulse * .07);
    if (allowExpensiveGlow()) { ctx.shadowColor = pet.color; ctx.shadowBlur = 14 + attackPulse * 12; }
    const width = pet.id === "warHound" ? 78 : 72;
    const height = pet.id === "herbSprite" ? 63 : 66;
    spriteRendered = drawImageSafe(companionAtlas, sourceWidth * pet.spriteIndex, 0, sourceWidth, companionAtlas.naturalHeight, -width / 2, -height * .69, width, height);
  }
  if (!spriteRendered) {
    if (allowExpensiveGlow()) { ctx.shadowColor = pet.color; ctx.shadowBlur = 12; }
    ctx.fillStyle = colorAlpha(pet.color, .92);
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 10, -.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -7, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = pet.color; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-11, 1, 18, 1.7, 4.8); ctx.stroke();
  }
  ctx.restore();
}

function updateDirector(dt) {
  game.directorTimer -= dt;
  if (game.directorTimer > 0) return;
  game.directorTimer = 1.2;
  const healthRatio = game.health / game.maxHealth;
  const crowd = game.enemies.length;
  let desired = .7 + healthRatio * .68;
  if (crowd > 34) desired -= .2;
  if (crowd < 10 && healthRatio > .65) desired += .06;
  if (game.newPlayerRamp) {
    const openingRamp = .68 + Math.min(1, game.elapsed / 28) * .32;
    desired *= openingRamp;
    if (game.elapsed < 10) desired = Math.min(desired, .88);
  }
  desired = Math.max(.66, Math.min(1.48, desired));
  game.director += (desired - game.director) * .22;
  game.director = Math.max(.66, Math.min(1.48, game.director));
}

function pickEnemyType() {
  const r = Math.random();
  const heavyBonus = game.missionLevel >= 7 ? 0.07 : 0;
  if (game.wave >= 4 && r < 0.12 + heavyBonus) return "tank";
  if (game.wave >= 3 && r < 0.17 + heavyBonus) return "caster";
  if (game.wave >= 2 && r < 0.24 + heavyBonus) return "ranged";
  if (game.wave >= 3 && r < 0.43 + heavyBonus) return "splitter";
  if (game.wave >= 2 && r < 0.66) return "runner";
  return "grunt";
}

function enemyStats(type) {
  const pressureScale = game.scene.endless ? 1 + (game.wave - 1) * .085 + game.elapsed * .0006 : 1 + (game.wave - 1) * 0.18 + game.elapsed * 0.0015;
  const endlessOpeningScale = game.scene.endless ? (.72 + Math.min(.28, (game.wave - 1) * .04)) * (1 - game.endlessNoviceGrace * .1) : 1;
  const hpScale = pressureScale * game.difficulty * game.levelModifier.hp * endlessOpeningScale;
  const palette = game.scene.palette;
  const entries = {
    grunt: { hp: 68, speed: 38, size: 21, damage: 8, reward: 2, xp: 8, color: palette[0] },
    runner: { hp: 46, speed: 62, size: 17, damage: 7, reward: 2, xp: 7, color: palette[1] },
    tank: { hp: 235, speed: 24, size: 31, damage: 16, reward: 7, xp: 20, color: palette[2] },
    splitter: { hp: 108, speed: 34, size: 24, damage: 10, reward: 4, xp: 12, color: palette[3] },
    mini: { hp: 28, speed: 68, size: 12, damage: 5, reward: 1, xp: 4, color: palette[4] },
    ranged: { hp: 72, speed: 32, size: 20, damage: 8, reward: 3, xp: 9, color: palette[1] },
    caster: { hp: 96, speed: 27, size: 23, damage: 12, reward: 5, xp: 13, color: palette[4] },
    boss: { hp: QA_MODE ? 320 : 1320 + game.missionLevel * 52, speed: QA_MODE ? 76 : 25, size: 74, damage: 28, reward: 65 + game.missionLevel * 3, xp: 80, color: palette[5] },
  };
  const base = entries[type];
  if (type === "boss" && game.showcase) {
    return { ...base, hp: 1200000, maxHp: 1200000, speed: 22, size: 94, damage: 220, reward: 0, xp: 0, realm: 1, divineFinaleGate: false };
  }
  const divineFinaleGate = type === "boss" && game.sceneIndex === 0 && game.missionLevel === LEVELS_PER_SCENE && !getDivineGearState(game.player.combatClass.id).unlocked;
  const bossScale = game.difficulty * (game.missionLevel === LEVELS_PER_SCENE ? 1.28 : 1) * (divineFinaleGate ? 2.55 : 1);
  const realmOffset = game.scene.endless
    ? type === "boss" ? (game.wave <= 5 ? 1 : Math.floor(rand(1, 4))) : game.wave >= 6 && Math.random() < .07 ? Math.floor(rand(2, 5)) : Math.floor(rand(-1, 2))
    : 0;
  const realm = game.scene.endless ? Math.max(1, game.player.level + realmOffset) : 1;
  const realmGap = game.scene.endless ? realm - game.player.level : 0;
  const realmScale = game.scene.endless
    ? (1 + (realm - 1) * .075) * Math.pow(1.48, Math.max(0, realmGap)) * Math.pow(.87, Math.max(0, -realmGap))
    : 1;
  const adaptiveScale = .62 + game.director * .46;
  const health = Math.round(base.hp * (type === "boss" ? bossScale : hpScale) * realmScale * adaptiveScale * (game.scene.endless && type === "boss" ? endlessOpeningScale : 1));
  const damageScale = game.scene.endless ? Math.pow(1.3, Math.max(0, realmGap)) : Math.sqrt(realmScale);
  const minionDamageBoost = type === "boss" ? 1 : 1.14;
  const damage = Math.round(base.damage * damageScale * (.68 + game.director * .38) * (divineFinaleGate ? 1.55 : 1) * endlessOpeningScale * minionDamageBoost);
  return { ...base, realm, divineFinaleGate, speed: base.speed * game.levelModifier.speed * (game.scene.endless ? Math.min(1.36, 1 + Math.max(0, realmGap) * .055) : 1), damage, hp: health, maxHp: health };
}

function spawnEnemy(type, x, y, forcedAngle) {
  if (x == null || y == null) {
    const angle = forcedAngle ?? rand(0, Math.PI * 2);
    const zoom = game.camera?.zoom || 1;
    const halfWidth = W / (2 * zoom);
    const halfHeight = H / (2 * zoom);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const edgeDistance = 1 / Math.max(Math.abs(cos) / halfWidth, Math.abs(sin) / halfHeight);
    const radius = edgeDistance + rand(14, 54);
    x = game.player.x + cos * radius;
    y = game.player.y + sin * radius;
  }
  const stats = enemyStats(type);
  const enemy = {
    id: nextId++,
    type,
    x,
    y,
    sway: rand(0, Math.PI * 2),
    curveSign: Math.random() < .5 ? -1 : 1,
    pursuitPhase: rand(0, Math.PI * 2),
    walkPhase: rand(0, Math.PI * 2),
    motionSpeed: 0,
    isMoving: false,
    locomotionPoseRendered: false,
    footPlantRendered: false,
    meleeAttackPoseRendered: false,
    meleeAttackStageRendered: "idle",
    meleeCueRendered: false,
    meleeActionRendered: false,
    attackTimer: rand(0.2, 0.8),
    attackWindup: 0,
    attackWindupMax: 0,
    attackRecovery: 0,
    attackRecoveryMax: 0,
    attackTargetX: game.player.x,
    attackTargetY: game.player.y,
    attackAngle: 0,
    skillTimer: rand(2.4, 4.5),
    bossSkillIndex: 0,
    bossPhase: type === "boss" ? 1 : 0,
    phaseTransition: 0,
    bossActionAnim: 0,
    bossActionDuration: 0,
    bossActionImpactDelay: 0,
    bossReaction: 0,
    bossReactionSide: 1,
    bossDamageStage: 0,
    bossDamagePulse: 0,
    bossDamageRendered: false,
    dashTimer: 0,
    slowTimer: 0,
    flash: 0,
    hitAngle: 0,
    hitKick: 0,
    hitReaction: null,
    hitReactionTimer: 0,
    hitReactionMax: 0,
    hitReactionStrength: 0,
    hitReactionRendered: false,
    dead: false,
    ...stats,
  };
  if (type === "tank") enemy.shield = Math.round(enemy.maxHp * .28);
  game.enemies.push(enemy);
  return enemy;
}

function spawnBoss() {
  game.bossSpawned = true;
  game.boss = spawnEnemy("boss", game.player.x, game.player.y - (game.scene.endless ? 225 : 360));
  const bossName = game.scene.endless ? cultivationDomains[game.world.domainIndex].boss : game.scene.boss;
  ui.bossName.textContent = bossName;
  game.boss.bossPhase = 1;
  game.boss.phaseTransition = 1.15;
  beginBossCinematic(game.boss, "entrance", 1.15);
  game.banner = game.boss.divineFinaleGate
    ? { text: "神性装甲 · 极限战力墙", sub: `${bossName}已完成终章进化，永久神器可击穿其核心`, time: 4.2 }
    : { text: "警告 · 首领来袭", sub: `${bossName}正在接近`, time: 3.2 };
  game.shake = 9;
  tone(85, 0.5, "sawtooth", 0.06, 0.65);
  return game.boss;
}

function beginBossCinematic(enemy, type, duration = 1.35) {
  if (!enemy || enemy.dead) return;
  game.bossCinematic = {
    bossId: enemy.id,
    type,
    phase: enemy.bossPhase || 1,
    theme: game.scene.id,
    motif: getBossCinematicMotif(game.scene.id),
    time: 0,
    duration,
    cameraRendered: false,
    overlayRendered: false,
    motifRendered: false,
    groundRendered: false,
    bossRendered: false,
    focusBlend: 0,
  };
}

function getBossCinematicMotif(sceneId = game?.scene?.id) {
  return ({
    city: "breached-asphalt",
    snow: "glacier-crown",
    hospital: "bio-pulse",
    orbit: "carrier-lock",
    mars: "magma-fault",
    moon: "gravity-well",
    cultivation: "ink-sword-seal",
  })[sceneId] || "threat-vector";
}

function updateBossCinematic(dt) {
  const cinematic = game.bossCinematic;
  if (!cinematic) return;
  if (!game.boss || game.boss.dead || game.boss.id !== cinematic.bossId) {
    game.bossCinematic = null;
    return;
  }
  cinematic.time = Math.min(cinematic.duration, cinematic.time + dt);
  if (cinematic.time >= cinematic.duration && !(game.boss.phaseTransition > 0)) game.bossCinematic = null;
}

function announceWave(wave) {
  const names = ["前沿接触", "快速单位来袭", "敌群扩散", "重型目标出现", "最后防线", game.scene.boss];
  const domain = game.scene.endless ? cultivationDomains[game.world.domainIndex] : null;
  const enteringDomain = game.scene.endless && (wave - 1) % 4 === 0;
  const sub = game.scene.endless ? `${domain.name} · 修为 ${game.player.level} · 灵压继续增强` : names[wave - 1];
  game.banner = { text: enteringDomain ? `踏入 · ${domain.name}` : game.scene.endless ? `无尽 · 第 ${wave} 重天` : `第 ${wave} 波`, sub, time: enteringDomain ? 3 : 2.25 };
  tone(175 + wave * 28, 0.12, "triangle", 0.035, 1.4);
}

function launchSupportDroneShot(x, y, target, damage) {
  const angle = Math.atan2(target.y - y, target.x - x);
  game.bullets.push({
    x, y, vx: Math.cos(angle) * 610, vy: Math.sin(angle) * 610,
    damage, pierceLeft: 1, explosive: false, color: "#9ef4ff", accent: "#ffffff",
    visual: "pulse", attackStyle: "shot", contactAttack: false, attackId: nextId++,
    fx: "supportDrone", size: 3, hitRadius: 6, trail: [], age: 0, hits: new Set(), dead: false, life: 1.4,
  });
}

function updateSupportDrones(dt) {
  const player = game.player;
  if (!player.supportDroneLevel || game.scene.id === "cultivation") return;
  player.supportDroneTimer -= dt;
  if (player.supportDroneTimer > 0) return;
  const count = Math.min(5, 1 + Math.floor((player.supportDroneLevel - 1) / 2));
  const targets = game.enemies.filter((enemy) => !enemy.dead).sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y)).slice(0, count);
  for (let index = 0; index < targets.length; index += 1) {
    const angle = ambienceTime * 1.35 + index / count * Math.PI * 2;
    launchSupportDroneShot(player.x + Math.cos(angle) * 52, player.y + Math.sin(angle) * 25 - 13, targets[index], player.damage * (.28 + player.supportDroneLevel * .035));
  }
  player.supportDroneTimer = Math.max(.42, 1.35 - player.supportDroneLevel * .085);
}

function getOrbitGalaxyState() {
  const overdrive = game.ultimate?.type === "galaxyOverdrive";
  const breathe = .5 + .5 * Math.sin(game.elapsed * (overdrive ? 3.8 : 1.25));
  return {
    overdrive,
    count: Math.min(6, 3 + Math.floor((game.player.level - 1) / 3)),
    radius: (overdrive ? 128 : 82) + breathe * (overdrive ? 96 : 48),
    speed: overdrive ? 4.8 : 1.35,
  };
}

function updateOrbitGalaxyDefense(dt) {
  const player = game.player;
  if (game.scene.id !== "orbit" || player.combatClass.id !== "melee") return;
  player.orbitCoreTimer -= dt;
  if (player.orbitCoreTimer > 0) return;
  const state = getOrbitGalaxyState();
  for (const enemy of game.enemies) {
    if (enemy.dead) continue;
    for (let index = 0; index < state.count; index += 1) {
      const angle = game.elapsed * state.speed + index / state.count * Math.PI * 2;
      const planetX = player.x + Math.cos(angle) * state.radius;
      const planetY = player.y + Math.sin(angle) * state.radius * .52;
      if (Math.hypot(enemy.x - planetX, enemy.y - planetY) > enemy.size + (state.overdrive ? 20 : 14)) continue;
      game.ultimateDamageActive = state.overdrive;
      damageEnemy(enemy, player.damage * (state.overdrive ? 1.15 : .58), false, true);
      game.ultimateDamageActive = false;
      enemy.slowTimer = Math.max(enemy.slowTimer, .45);
      makeParticles(planetX, planetY, index % 2 ? "#bca8ff" : "#73e9ff", 5, 82);
      break;
    }
  }
  player.orbitCoreTimer = state.overdrive ? .16 : .32;
}

function getDerivedProcInterval(style) {
  return style === "assassin" ? 3 : style === "bladeWave" || style === "ritualSwarm" ? 4 : 0;
}

function getDerivedProcName(style) {
  return style === "bladeWave" ? "归鞘蓄势 · 重斩" : style === "assassin" ? "折影 · 处决" : "回响法域 · 共振";
}

function performAssassinShadowstep(angle, maximumDistance = 42) {
  const player = game.player;
  const startX = player.x;
  const startY = player.y;
  let travelled = 0;
  while (travelled + 6 <= maximumDistance) {
    const nextDistance = travelled + 6;
    const nextX = startX + Math.cos(angle) * nextDistance;
    const nextY = startY + Math.sin(angle) * nextDistance;
    if (isWorldPositionBlocked(nextX, nextY)) break;
    player.x = nextX;
    player.y = nextY;
    travelled = nextDistance;
  }
  if (travelled > 0) {
    const signature = getActiveEvolutionSignatureProfile(game.scene.id, player.combatClass.id, player);
    for (let index = 0; index < 3; index += 1) {
      const progress = index / 2;
      game.groundMarks.push({
        x: startX + Math.cos(angle) * travelled * progress,
        y: startY + Math.sin(angle) * travelled * progress,
        angle,
        kind: "shadowstep",
        color: signature?.color || "#ff85d2",
        life: .48 - index * .06,
        maxLife: .48,
      });
    }
    game.invulnerable = Math.max(game.invulnerable, .14);
  }
  return travelled;
}

function prepareDerivedAttack(player, angle) {
  const style = player.derivedStyle;
  const interval = getDerivedProcInterval(style);
  if (!interval) return { proc: false, interval: 0, damageMultiplier: 1, dashDistance: 0 };
  player.derivedAttackCount += 1;
  player.derivedCharge = player.derivedAttackCount % interval;
  const proc = player.derivedCharge === 0;
  const damageMultiplier = proc ? (style === "bladeWave" ? 1.65 : style === "assassin" ? 1.45 : .9) : 1;
  if (!proc) return { proc, interval, damageMultiplier, dashDistance: 0 };

  const signature = getActiveEvolutionSignatureProfile(game.scene.id, player.combatClass.id, player);
  const dashDistance = style === "assassin" ? performAssassinShadowstep(angle, 42) : 0;
  game.lastDerivedMechanic = {
    style,
    name: getDerivedProcName(style),
    interval,
    attackCount: player.derivedAttackCount,
    damageMultiplier,
    dashDistance,
    projectileRendered: false,
    impactRendered: false,
    zoneRendered: false,
    returnTriggered: false,
    triggeredAt: game.elapsed,
  };
  addFloater(player.x, player.y - 53, game.lastDerivedMechanic.name, signature?.color || "#ffffff", 12);
  game.shockwaves.push({ x: player.x, y: player.y, radius: 6, maxRadius: style === "ritualSwarm" ? 74 : 52, life: .36, maxLife: .36, color: signature?.color || "#ffffff", ellipse: style === "assassin" ? .42 : .72 });
  makeDirectionalParticles(player.x, player.y - 8, signature?.color || "#ffffff", LOW_POWER_DEVICE ? 4 : 8, 125, angle + Math.PI, style === "ritualSwarm" ? 1.4 : .65, style === "ritualSwarm" ? "glyph" : "spark");
  tone(style === "bladeWave" ? 176 : style === "assassin" ? 310 : 430, .055, style === "ritualSwarm" ? "sine" : "triangle", .018, 1.42);
  return { proc, interval, damageMultiplier, dashDistance };
}

function shoot() {
  const player = game.player;
  const maxRange = player.combatClass.speed * player.projectileLife;
  const zoom = game.camera?.zoom || 1;
  const visibleHalfWidth = W / (2 * zoom) + 32;
  const visibleHalfHeight = H / (2 * zoom) + 34;
  let target = null;
  let targetDistance = maxRange * maxRange;
  for (const enemy of game.enemies) {
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    if (enemy.dead || Math.abs(dx) > visibleHalfWidth || Math.abs(dy) > visibleHalfHeight) continue;
    const distance = dx * dx + dy * dy;
    if (distance <= targetDistance) { target = enemy; targetDistance = distance; }
  }
  if (!target) return;
  const originX = player.x;
  const originY = player.y;
  const baseAngle = Math.atan2(target.y - originY, target.x - originX);
  player.targetId = target.id;
  player.aimAngle = baseAngle;
  player.muzzle = 1;
  player.attackAnim = 1;
  player.attackSequence = (player.attackSequence || 0) + 1;
  player.attackPoseRendered = false;
  player.attackFootPlantRendered = false;
  player.attackStageRendered = "windup";
  if (game.scene.id === "orbit" && player.combatClass.id === "melee" && player.derivedStyle !== "bladeWave") return;

  const count = game.player.bulletCount;
  const weapon = game.player.weapon;
  const combatClass = game.player.combatClass;
  const divineActive = game.divineTrialActive || game.divineOverdrive > 0;
  const divineDefinition = divineGearDefinitions[combatClass.id];
  const bladeWave = player.derivedStyle === "bladeWave" && combatClass.id === "melee";
  const assassin = player.derivedStyle === "assassin" && combatClass.id === "ranger";
  const ritualSwarm = player.derivedStyle === "ritualSwarm" && combatClass.id === "mage";
  const evolution = getProjectileEvolutionState(player);
  const evolutionSignature = getActiveEvolutionSignatureProfile(game.scene.id, combatClass.id, player);
  const derivedAttack = prepareDerivedAttack(player, baseAngle);
  const attackId = nextId++;
  const identityPierce = { icicle: 1, laser: 2, rail: 3, flyingSword: 2, spell: 1 }[combatClass.fx] || 0;
  for (let i = 0; i < count; i += 1) {
    const angle = baseAngle + (i - (count - 1) / 2) * combatClass.spread;
    game.bullets.push({
      x: originX + Math.cos(angle) * 27,
      y: originY + Math.sin(angle) * 27,
      vx: Math.cos(angle) * combatClass.speed,
      vy: Math.sin(angle) * combatClass.speed,
      damage: game.player.damage * (assassin && targetDistance < 155 * 155 ? 1.28 : 1) * derivedAttack.damageMultiplier,
      pierceLeft: game.player.pierce + identityPierce + (derivedAttack.proc && bladeWave ? 2 : 0),
      explosive: ritualSwarm || Math.random() < game.player.explosionChance,
      color: divineActive ? divineDefinition.primary : bladeWave ? "#b9fff1" : assassin ? "#ff85d2" : combatClass.color,
      accent: divineActive ? divineDefinition.secondary : bladeWave ? "#ffffff" : weapon.color,
      visual: bladeWave ? "pulse" : weapon.visual,
      attackStyle: bladeWave ? "blade" : game.scene.endless ? (combatClass.id === "mage" ? "orb" : "blade") : combatClass.style,
      contactAttack: combatClass.id === "melee" && !bladeWave,
      attackId,
      fx: bladeWave ? "flyingSword" : assassin ? "shadowBlade" : ritualSwarm ? "ritualOrb" : combatClass.fx,
      size: (bladeWave ? 21 : combatClass.fx === "flyingSword" ? 18 : weapon.id === "starbreaker" ? 8 : weapon.visual === "magic" ? 5 : 3) * (divineActive ? 1.24 : 1) * (player.showcaseProjectileScale || 1) * (derivedAttack.proc && bladeWave ? 1.34 : 1),
      hitRadius: ((bladeWave ? 28 : combatClass.fx === "flyingSword" ? 24 : ritualSwarm ? 10 : 5) + (divineActive ? 4 : 0) + ((player.showcaseProjectileScale || 1) - 1) * 4) * (derivedAttack.proc && bladeWave ? 1.3 : 1),
      divineWeapon: divineActive,
      divineClass: divineActive ? combatClass.id : null,
      evolutionTier: evolution.tier,
      evolutionLabel: evolution.label,
      evolutionColor: evolution.color,
      evolutionPrimary: i === Math.floor(count / 2),
      evolutionSignature: evolutionSignature?.id || null,
      evolutionSignatureName: evolutionSignature?.name || null,
      evolutionMotif: evolutionSignature?.motif || null,
      derivedStyle: player.derivedStyle || null,
      derivedProc: derivedAttack.proc,
      derivedProcName: derivedAttack.proc ? getDerivedProcName(player.derivedStyle) : null,
      derivedProcInterval: derivedAttack.interval,
      classId: combatClass.id,
      themeId: game.scene.id,
      trail: [],
      age: 0,
      hits: new Set(),
      dead: false,
      life: game.player.projectileLife,
    });
  }
  if (game.scene.endless && player.swordCount > 0) {
    const swords = Math.min(6, 1 + Math.floor(player.swordCount / 2));
    for (let i = 0; i < swords; i += 1) {
      const orbit = ambienceTime * 2.1 + i / swords * Math.PI * 2;
      launchCultivationShot(originX + Math.cos(orbit) * 42, originY + Math.sin(orbit) * 22 - 14, target, player.damage * (.3 + player.swordCount * .035), "#dffff0", "blade");
    }
  }
  const muzzleX = originX + Math.cos(baseAngle) * 38;
  const muzzleY = originY + Math.sin(baseAngle) * 38;
  if (combatClass.id !== "melee") {
    const theme = getThemeCombatProfile();
    game.impactBursts.push({
      x: muzzleX, y: muzzleY, color: theme.primary, accent: theme.secondary,
      fx: "themeMuzzle", angle: baseAngle, sceneId: game.scene.id,
      classId: combatClass.id, muzzle: true, life: .24, maxLife: .24,
      critical: false, seed: game.elapsed + attackId * .17,
    });
    makeDirectionalParticles(muzzleX, muzzleY, theme.secondary, weapon.id === "starbreaker" ? 10 : 4, weapon.id === "starbreaker" ? 150 : 85, baseAngle + Math.PI, .62, theme.motif === "frost" ? "shard" : theme.motif === "ink" || theme.motif === "helix" ? "glyph" : "spark");
  }
  if (divineActive) spawnDivineMuzzleFx(muzzleX, muzzleY, baseAngle, combatClass.id, divineDefinition);
  game.shake = Math.max(game.shake, combatClass.id === "melee" ? 2.4 : weapon.id === "starbreaker" ? 3.2 : 1.1);
  tone(weapon.id === "starbreaker" ? 92 : combatClass.id === "mage" ? 410 : 245, weapon.id === "starbreaker" ? .11 : 0.026, combatClass.id === "mage" ? "sine" : "square", weapon.id === "starbreaker" ? .035 : 0.012, weapon.id === "starbreaker" ? .52 : .72);
}

function spawnDivineMuzzleFx(x, y, angle, classId, definition) {
  const count = game.performance.quality > .58 ? 9 : 5;
  game.shockwaves.push({ x, y, radius: 2, maxRadius: classId === "mage" ? 34 : 25, life: .22, color: definition.primary });
  makeDirectionalParticles(x, y, definition.secondary, count, classId === "ranger" ? 185 : 125, angle + Math.PI, classId === "mage" ? 1.25 : .52, classId === "mage" ? "glyph" : "spark");
  if (classId === "melee") {
    game.impactBursts.push({ x, y, color: definition.primary, accent: definition.secondary, fx: "divineSlash", angle, sceneId: game.scene.id, classId, divineWeapon: true, divineClass: classId, life: .2, maxLife: .2, critical: false });
  }
}

function buildEnemySpatialIndex() {
  const buckets = new Map();
  for (const enemy of game.enemies) {
    if (enemy.dead) continue;
    const gx = Math.floor(enemy.x / ENEMY_GRID_SIZE);
    const gy = Math.floor(enemy.y / ENEMY_GRID_SIZE);
    const key = enemyGridKey(gx, gy);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(enemy);
    else buckets.set(key, [enemy]);
  }
  game.enemySpatialIndex = buckets;
}

function queryNearbyEnemies(x, y, radius) {
  const buckets = game.enemySpatialIndex;
  if (!buckets) return game.enemies;
  const minX = Math.floor((x - radius) / ENEMY_GRID_SIZE);
  const maxX = Math.floor((x + radius) / ENEMY_GRID_SIZE);
  const minY = Math.floor((y - radius) / ENEMY_GRID_SIZE);
  const maxY = Math.floor((y + radius) / ENEMY_GRID_SIZE);
  const results = [];
  for (let gx = minX; gx <= maxX; gx += 1) {
    for (let gy = minY; gy <= maxY; gy += 1) {
      const bucket = buckets.get(enemyGridKey(gx, gy));
      if (bucket) results.push(...bucket);
    }
  }
  return results;
}

function findClosestLivingEnemy(x, y) {
  let closest = null;
  let closestDistance = Infinity;
  const nearby = queryNearbyEnemies(x, y, 320);
  const candidates = nearby.length ? nearby : game.enemies;
  for (const enemy of candidates) {
    if (enemy.dead) continue;
    const dx = enemy.x - x;
    const dy = enemy.y - y;
    const distance = dx * dx + dy * dy;
    if (distance < closestDistance) { closest = enemy; closestDistance = distance; }
  }
  return closest;
}

function getEnemyHitReactionType(bullet) {
  const fx = bullet?.fx || "tracer";
  if (bullet?.contactAttack || ["powerArc", "flameArc", "qiArc", "flyingSword", "spiritSword", "shadowBlade"].includes(fx)) return "slash";
  if (["snowball", "gravityArc", "graviton", "drone"].includes(fx)) return "crush";
  if (["icicle", "cryo", "plasma", "tesla", "ionArc", "spell", "ritualOrb", "serum", "disinfectant"].includes(fx)) return "elemental";
  return "ballistic";
}

function applyEnemyHitReaction(enemy, bullet, angle, critical = false) {
  const reaction = getEnemyHitReactionType(bullet);
  const duration = reaction === "crush" ? .34 : reaction === "slash" ? .3 : reaction === "elemental" ? .28 : .22;
  const bossScale = enemy.type === "boss" ? .58 : enemy.type === "tank" ? .78 : 1;
  enemy.hitAngle = angle;
  enemy.hitReaction = reaction;
  enemy.hitReactionTimer = duration;
  enemy.hitReactionMax = duration;
  enemy.hitReactionStrength = (critical ? 1.34 : 1) * bossScale;
  enemy.hitMaterial = getImpactMaterialProfile().material;
  enemy.hitReactionRendered = false;
  enemy.hitKick = Math.max(enemy.hitKick || 0, (bullet?.contactAttack ? 10 : critical ? 7 : reaction === "crush" ? 6 : 4) * bossScale);
}

function spawnDerivedRitualZone(x, y, bullet) {
  if (bullet.derivedStyle !== "ritualSwarm" || !bullet.derivedProc || bullet.derivedProcTriggered) return;
  bullet.derivedProcTriggered = true;
  if (game.derivedZones.some((zone) => zone.attackId === bullet.attackId)) return;
  const maximumZones = LOW_POWER_DEVICE ? 2 : 3;
  if (game.derivedZones.length >= maximumZones) game.derivedZones.shift();
  const profile = getActiveEvolutionSignatureProfile(game.scene.id, game.player.combatClass.id, game.player);
  const zone = {
    x,
    y,
    attackId: bullet.attackId,
    radius: 72 + Math.min(24, game.player.explosionRadius * .16),
    color: profile?.color || bullet.color,
    motif: profile?.motif || bullet.evolutionMotif,
    sourceDamage: bullet.damage,
    pulseTimer: .06,
    pulses: 0,
    time: 3.2,
    maxTime: 3.2,
    rendered: false,
  };
  game.derivedZones.push(zone);
  game.shockwaves.push({ x, y, radius: 8, maxRadius: zone.radius, life: .42, maxLife: .42, color: zone.color, ellipse: .62 });
  if (game.lastDerivedMechanic?.style === "ritualSwarm") game.lastDerivedMechanic.zoneCount = game.derivedZones.length;
}

function updateDerivedCombatMechanics(dt) {
  for (const zone of game.derivedZones) {
    zone.time -= dt;
    zone.pulseTimer -= dt;
    if (zone.pulseTimer > 0) continue;
    zone.pulseTimer += .7;
    zone.pulses += 1;
    for (const enemy of queryNearbyEnemies(zone.x, zone.y, zone.radius + 72)) {
      if (enemy.dead || Math.hypot(enemy.x - zone.x, enemy.y - zone.y) > zone.radius + enemy.size) continue;
      damageEnemy(enemy, zone.sourceDamage * .18, false, true);
      if (!enemy.dead) enemy.slowTimer = Math.max(enemy.slowTimer, .62);
    }
    game.shockwaves.push({ x: zone.x, y: zone.y, radius: zone.radius * .32, maxRadius: zone.radius, life: .3, maxLife: .3, color: zone.color, ellipse: .52 });
    makeDirectionalParticles(zone.x, zone.y, zone.color, LOW_POWER_DEVICE ? 3 : 5, 78, zone.pulses * 1.7, 1.5, "glyph");
    if (game.lastDerivedMechanic?.style === "ritualSwarm") game.lastDerivedMechanic.pulses = zone.pulses;
  }
  retainInPlace(game.derivedZones, keepTimedZone);
}

function updateBullets(dt) {
  buildEnemySpatialIndex();
  for (const bullet of game.bullets) {
    if (bullet.visual === "swarm" || bullet.fx === "drone") {
      const target = findClosestLivingEnemy(bullet.x, bullet.y);
      if (target) {
        const speed = Math.hypot(bullet.vx, bullet.vy);
        const angle = Math.atan2(target.y - bullet.y, target.x - bullet.x);
        bullet.vx += (Math.cos(angle) * speed - bullet.vx) * Math.min(1, dt * 4.5);
        bullet.vy += (Math.sin(angle) * speed - bullet.vy) * Math.min(1, dt * 4.5);
      }
    }
    bullet.trail ||= [];
    bullet.trailTimer = (bullet.trailTimer || 0) - dt;
    if (!bullet.contactAttack && bullet.fx !== "flyingSword" && bullet.trailTimer <= 0 && game.performance.quality > .43) {
      bullet.trail.unshift({ x: bullet.x, y: bullet.y });
      const trailLimit = Math.min(PERFORMANCE_PROFILE.trailLength, bullet.fx === "laser" || bullet.fx === "rail" ? 14 : 9);
      if (bullet.trail.length > trailLimit) bullet.trail.pop();
      bullet.trailTimer = MOBILE_DEVICE ? .045 : .026;
    }
    bullet.age = (bullet.age || 0) + dt;
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
    bullet.life -= dt;
    if (bullet.life <= 0) bullet.dead = true;

    for (const enemy of queryNearbyEnemies(bullet.x, bullet.y, 112)) {
      if (bullet.dead || enemy.dead || bullet.hits.has(enemy.id)) continue;
      if (bullet.contactAttack && enemy.lastContactAttackId === bullet.attackId) continue;
      const dx = enemy.x - bullet.x;
      const dy = enemy.y - bullet.y;
      if (dx * dx + dy * dy > (enemy.size + (bullet.hitRadius || 5)) ** 2) continue;

      bullet.hits.add(enemy.id);
      if (bullet.contactAttack) enemy.lastContactAttackId = bullet.attackId;
      const derivedCriticalBonus = bullet.derivedProc && bullet.derivedStyle === "assassin" ? .35 : 0;
      const critical = Math.random() < Math.min(.92, game.player.critChance + derivedCriticalBonus);
      const dealt = bullet.damage * (critical ? 2 : 1);
      const impactAngle = Math.atan2(bullet.vy, bullet.vx);
      const surfaceDistance = enemy.size * (game.scene.endless ? 1.05 : .76);
      const impactX = enemy.x - Math.cos(impactAngle) * surfaceDistance;
      const impactY = enemy.y - Math.sin(impactAngle) * surfaceDistance;
      applyEnemyHitReaction(enemy, bullet, impactAngle, critical);
      damageEnemy(enemy, dealt, critical);
      if (enemy.dead && bullet.derivedStyle === "assassin" && (bullet.derivedProc || critical)) {
        game.shotTimer = Math.min(game.shotTimer, game.player.fireInterval * .32);
        game.player.assassinReturns += 1;
        if (game.lastDerivedMechanic?.style === "assassin") {
          game.lastDerivedMechanic.returnTriggered = true;
          game.lastDerivedMechanic.returnCount = game.player.assassinReturns;
        }
        if (bullet.derivedProc) addFloater(enemy.x, enemy.y - enemy.size - 7, "影袭回转", bullet.color, 10);
      }
      if (enemy.dead && critical && bullet.classId === "ranger" && bullet.evolutionTier >= 3) {
        triggerRangerFinisher(enemy, bullet, impactX, impactY);
      }
      const piercingThrough = bullet.pierceLeft > 0;
      spawnImpactBurst(impactX, impactY, bullet, critical, enemy, piercingThrough && !critical);
      spawnDerivedRitualZone(impactX, impactY, bullet);
      if (!enemy.dead) {
        const knockback = bullet.contactAttack ? (enemy.type === "boss" ? 3 : 9) : critical ? 3 : 0;
        enemy.x += Math.cos(impactAngle) * knockback;
        enemy.y += Math.sin(impactAngle) * knockback;
      }
      applyAttackIdentity(bullet, enemy, impactX, impactY, impactAngle);
      if (Math.random() < game.player.slowChance) enemy.slowTimer = Math.max(enemy.slowTimer, 2.5);
      if (bullet.explosive) explode(impactX, impactY, enemy);

      if (bullet.pierceLeft > 0) bullet.pierceLeft -= 1;
      else bullet.dead = true;
    }
  }
  retainInPlace(game.bullets, keepNotDead);
  const bulletLimit = getDynamicEffectLimit("bullets");
  if (game.bullets.length > bulletLimit) game.bullets.splice(0, game.bullets.length - bulletLimit);
}

function applyAttackIdentity(bullet, enemy, x, y, angle) {
  const livingNearby = (radius) => queryNearbyEnemies(x, y, radius + 82).filter((entry) => entry !== enemy && !entry.dead && Math.hypot(entry.x - x, entry.y - y) <= radius + entry.size);
  const splash = (radius, multiplier, color = bullet.color) => {
    for (const entry of livingNearby(radius)) damageEnemy(entry, bullet.damage * multiplier, false, true);
    game.shockwaves.push({ x, y, radius: 2, maxRadius: radius, life: .22, color });
  };
  const pull = (radius, strength) => {
    for (const entry of livingNearby(radius)) {
      const pullAngle = Math.atan2(y - entry.y, x - entry.x);
      const amount = entry.type === "boss" ? strength * .25 : strength;
      entry.x += Math.cos(pullAngle) * amount;
      entry.y += Math.sin(pullAngle) * amount;
      entry.slowTimer = Math.max(entry.slowTimer, 1.2);
    }
  };

  if (["snowball", "icicle", "cryo"].includes(bullet.fx) && !enemy.dead) {
    enemy.slowTimer = Math.max(enemy.slowTimer, bullet.fx === "cryo" ? 3.2 : 1.8);
  }

  switch (bullet.fx) {
    case "powerArc":
      if (!enemy.dead) enemy.hitKick = Math.max(enemy.hitKick || 0, enemy.type === "boss" ? 7 : 13);
      break;
    case "tesla":
    case "ionArc": {
      const chained = livingNearby(bullet.fx === "tesla" ? 128 : 82).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      if (chained) {
        damageEnemy(chained, bullet.damage * (bullet.fx === "tesla" ? .42 : .28), false, true);
        const chainAngle = Math.atan2(chained.y - y, chained.x - x);
        makeDirectionalParticles(x, y, bullet.color, 7, 150, chainAngle, .16, "spark");
        game.shockwaves.push({ x: chained.x, y: chained.y, radius: 2, maxRadius: 15, life: .17, color: bullet.color });
      }
      break;
    }
    case "disinfectant":
      splash(42, .18, "#89ffe1");
      break;
    case "antibody":
      game.health = Math.min(game.maxHealth, game.health + Math.max(.35, bullet.damage * .018));
      break;
    case "serum":
      splash(58, .3, "#72ffd0");
      for (const entry of livingNearby(58)) entry.slowTimer = Math.max(entry.slowTimer, 1.35);
      break;
    case "flameArc":
      splash(47, .24, "#ff9d55");
      break;
    case "plasma":
      splash(68, .38, "#ff7fc7");
      makeDirectionalParticles(x, y, "#ffd28a", 9, 135, angle, 1.15, "spark");
      break;
    case "gravityArc":
      pull(70, 11);
      break;
    case "lunarBolt":
      if (!enemy.dead) {
        const push = enemy.type === "boss" ? 2 : 7;
        enemy.x += Math.cos(angle) * push;
        enemy.y += Math.sin(angle) * push;
      }
      break;
    case "graviton":
      pull(96, 16);
      splash(54, .2, "#c4b7ff");
      break;
    case "qiArc":
      if (!enemy.dead) enemy.slowTimer = Math.max(enemy.slowTimer, .55);
      makeDirectionalParticles(x, y, "#ffe6a2", 6, 105, angle, .38, "glyph");
      break;
    case "flyingSword":
      splash(62, .28, "#b9ffe5");
      break;
    case "spell":
      splash(44, .2, "#d5b4ff");
      break;
    default:
      break;
  }

  const synergy = game.player.activeSynergy;
  if (!synergy || bullet.synergyTriggered) return;
  bullet.synergyTriggered = true;
  const classId = game.player.combatClass.id;
  if (classId === "melee") {
    const radius = 58 + game.player.explosionRadius * .18;
    splash(radius, .3, synergy.color);
    for (const entry of livingNearby(radius)) {
      const pushAngle = Math.atan2(entry.y - y, entry.x - x);
      const push = entry.type === "boss" ? 3 : 12;
      entry.x += Math.cos(pushAngle) * push;
      entry.y += Math.sin(pushAngle) * push;
    }
    makeDirectionalParticles(x, y, synergy.color, 10, 145, angle, 1.05, "shard");
  } else if (classId === "ranger") {
    const chained = livingNearby(125).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    if (chained) {
      damageEnemy(chained, bullet.damage * .46, false, true);
      const chainAngle = Math.atan2(chained.y - y, chained.x - x);
      makeDirectionalParticles(x, y, synergy.color, 8, 190, chainAngle, .22, "spark");
      game.shockwaves.push({ x: chained.x, y: chained.y, radius: 2, maxRadius: 20, life: .2, color: synergy.color });
    }
  } else {
    const radius = 72 + game.player.explosionRadius * .16;
    splash(radius, .34, synergy.color);
    for (const entry of livingNearby(radius)) entry.slowTimer = Math.max(entry.slowTimer, 2.1);
    makeDirectionalParticles(x, y, synergy.color, 12, 125, angle, 1.4, "glyph");
  }
}

function getBossImpactSpec(sceneId = game.scene.id) {
  return {
    city: { name: "楼体坍塌", scar: "ruins", color: "#ff744f", particle: "chip", telegraph: "collapseGrid" },
    snow: { name: "冰原崩陷", scar: "snowCrater", color: "#9cecff", particle: "shard", telegraph: "frostFracture" },
    hospital: { name: "污染爆破", scar: "bioBreach", color: "#ff5d78", particle: "shard", telegraph: "bioSeal" },
    orbit: { name: "舰体贯穿", scar: "hullBreach", color: "#ff8a62", particle: "chip", telegraph: "bulkheadBreach" },
    mars: { name: "熔岩轰击", scar: "moltenCrater", color: "#ff743d", particle: "shard", telegraph: "magmaFault" },
    moon: { name: "月壤震爆", scar: "lunarCrater", color: "#d9d5ff", particle: "shard", telegraph: "lunarTarget" },
    cultivation: { name: "道场碎裂", scar: "spiritRift", color: "#ffd16f", particle: "glyph", telegraph: "swordMandala" },
  }[sceneId] || { name: "毁灭轰击", scar: "ruins", color: "#ff684f", particle: "shard", telegraph: "collapseGrid" };
}

function triggerCinematicImpact(x, y, color, intensity = 1, duration = .78) {
  if (preferences.reduceMotion) {
    intensity = Math.min(.42, intensity * .32);
    duration = Math.min(.42, duration * .55);
  }
  game.cinematicImpact = {
    x,
    y,
    color,
    sceneId: game.scene.id,
    motif: getBossImpactSpec(game.scene.id).telegraph,
    intensity: Math.max(.35, Math.min(1.45, intensity)),
    time: duration,
    maxTime: duration,
  };
  game.flash = Math.max(game.flash, (preferences.reduceMotion ? .08 : .2) * intensity);
  game.bossShock = Math.max(game.bossShock, (preferences.reduceMotion ? .12 : .48) * intensity);
  game.shake = Math.max(game.shake, preferences.reduceMotion ? 0 : 12 + intensity * 8);
}

function createTerrainDeformation(x, y, radius, options = {}) {
  const spec = getBossImpactSpec(options.sceneId || game.scene.id);
  const source = options.source || "ultimate";
  const intensity = options.intensity ?? 1;
  const requestedLife = options.life || (source === "weapon" ? 12 : source === "boss" ? 78 : 52);
  const life = game.performance.quality < .65 ? requestedLife * .58 : requestedLife;
  const minimumSpacing = source === "weapon" ? radius * .72 : radius * .38;
  const nearby = game.bossScars.find((scar) => scar.source === source && Math.hypot(scar.x - x, scar.y - y) < minimumSpacing);
  if (nearby) {
    nearby.radius = Math.min(radius * 1.24, Math.max(nearby.radius, radius) * 1.06);
    nearby.life = Math.max(nearby.life, life);
    nearby.age = Math.min(nearby.age, .32);
  } else {
    game.bossScars.push({
      x,
      y,
      radius: radius * rand(.92, 1.08),
      rotation: rand(-Math.PI, Math.PI),
      seed: rand(1, 999),
      type: options.type || spec.scar,
      sceneId: options.sceneId || game.scene.id,
      source,
      color: options.color || spec.color,
      intensity,
      age: 0,
      life,
      maxLife: life,
    });
  }
  const scarLimit = game.performance.quality < .65 ? 12 : 22;
  if (game.bossScars.length > scarLimit) game.bossScars.splice(0, game.bossScars.length - scarLimit);
  if (source !== "weapon") {
    const color = options.color || spec.color;
    const rings = options.ringCount ?? (intensity > 1.05 ? 4 : 3);
    for (let ring = 0; ring < rings; ring += 1) {
      game.shockwaves.push({
        x,
        y,
        radius: 8 + ring * 11,
        maxRadius: radius * (.68 + ring * .34),
        life: .5 + ring * .17,
        maxLife: .5 + ring * .17,
        color: ring === 1 ? "#ffffff" : color,
        lineWidth: Math.max(2, 8 - ring * 1.3),
        ellipse: .62 + ring * .07,
      });
    }
    if (options.cinematic !== false) {
      const cinematicIntensity = options.cinematicIntensity ?? intensity;
      triggerCinematicImpact(x, y, color, cinematicIntensity, .62 + cinematicIntensity * .15);
    }
  }
}

function beginEnemyAttack(enemy, duration) {
  const isRanged = enemy.type === "ranged" || enemy.type === "caster";
  const leadSeconds = enemy.type === "caster" ? .14 : enemy.type === "ranged" ? .09 : 0;
  enemy.attackWindup = duration;
  enemy.attackWindupMax = duration;
  enemy.attackRecovery = 0;
  enemy.attackRecoveryMax = 0;
  enemy.attackTargetX = game.player.x + game.move.x * game.player.moveSpeed * leadSeconds;
  enemy.attackTargetY = game.player.y + game.move.y * game.player.moveSpeed * leadSeconds;
  enemy.attackAngle = Math.atan2(enemy.attackTargetY - enemy.y, enemy.attackTargetX - enemy.x);
  if (isRanged) enemy.rangedFlash = Math.max(enemy.rangedFlash || 0, duration);
}

function resolveEnemyAttack(enemy) {
  const isRanged = enemy.type === "ranged" || enemy.type === "caster";
  if (isRanged) {
    fireEnemyProjectile(enemy, enemy.attackTargetX, enemy.attackTargetY);
    enemy.attackTimer = enemy.type === "caster" ? rand(3.1, 4.0) : rand(2.45, 3.25);
    enemy.attackRecovery = .2;
    enemy.attackRecoveryMax = .2;
    return;
  }
  const angle = enemy.attackAngle;
  const reach = enemy.size + (enemy.type === "boss" ? 38 : enemy.type === "tank" ? 29 : 24);
  const strikeX = enemy.x + Math.cos(angle) * reach * .72;
  const strikeY = enemy.y + Math.sin(angle) * reach * .72;
  const hit = Math.hypot(game.player.x - enemy.x, game.player.y - enemy.y) <= reach;
  const profile = getEnemyMeleeAttackProfile();
  const impactX = hit ? game.player.x : strikeX;
  const impactY = hit ? game.player.y : strikeY;
  const impact = {
    x: impactX,
    y: impactY,
    color: profile.color,
    accent: profile.accent,
    fx: profile.fx,
    angle,
    sceneId: game.scene.id,
    material: profile.material,
    enemyAttack: true,
    attackName: profile.name,
    life: enemy.type === "boss" ? .38 : .3,
    maxLife: enemy.type === "boss" ? .38 : .3,
    critical: false,
    heavyEnemyAttack: enemy.type === "boss",
    seed: enemy.sway + game.elapsed,
    rendered: false,
  };
  if (game.impactBursts.length < EFFECT_LIMITS.bursts) game.impactBursts.push(impact);
  game.lastEnemyMeleeImpact = impact;
  game.shockwaves.push({ x: impactX, y: impactY, radius: 2, maxRadius: enemy.type === "boss" ? 31 : 16, life: .2, color: profile.color, ellipse: .58 });
  makeDirectionalParticles(impactX, impactY, profile.color, enemy.type === "boss" ? 8 : 3, enemy.type === "boss" ? 125 : 72, angle, .52, profile.material === "ice" ? "shard" : profile.material === "spirit" ? "glyph" : "spark");
  if (hit) damagePlayer(enemy.damage, enemy.x, enemy.y, enemy.type === "boss");
  enemy.attackTimer = enemy.type === "boss" ? .82 : enemy.type === "runner" ? .92 : 1.08;
  enemy.attackRecovery = enemy.type === "boss" ? .28 : .18;
  enemy.attackRecoveryMax = enemy.attackRecovery;
}

function queueBossStrike(enemy, x, y, radius, delay, damage, impact, phase, strikeIndex = 0, strikeCount = 1) {
  const direction = Math.atan2(y - enemy.y, x - enemy.x);
  const profile = getBossAttackBridgeProfile(game.scene.id);
  game.bossWarnings.push({
    x, y, radius, delay, maxDelay: delay, life: 0, sourceId: enemy.id, damage,
    sourceX: enemy.x + Math.cos(direction) * enemy.size * .42,
    sourceY: enemy.y + Math.sin(direction) * enemy.size * .34,
    bridgeMotif: profile.motif,
    strikeIndex,
    strikeCount,
    warningRole: strikeIndex === 0 ? "primary" : "secondary",
    color: impact.color, impactName: impact.name, scarType: impact.scar,
    particleShape: impact.particle, telegraph: impact.telegraph, sceneId: game.scene.id, bossPhase: phase, detonated: false,
  });
}

function activateBossPhase(enemy, phase) {
  if (enemy.bossPhase >= phase) return;
  enemy.bossPhase = phase;
  enemy.bossDamageStage = Math.max(enemy.bossDamageStage || 0, phase - 1);
  enemy.bossDamagePulse = 1.15;
  enemy.phaseTransition = 1.35;
  beginBossCinematic(enemy, "phase", 1.35);
  enemy.skillTimer = Math.min(enemy.skillTimer, .65);
  const phaseName = getBossPhaseName(phase);
  const bossName = game.scene.endless ? cultivationDomains[game.world.domainIndex].boss : game.scene.boss;
  ui.bossName.textContent = `${bossName} · ${phaseName}`;
  game.banner = {
    text: `阶段 ${phase} · ${phaseName}`,
    sub: phase === 2 ? "首领技能扩展为双重打击，注意连续落点" : "终焉形态展开三重毁灭区，保持移动",
    time: 2.5,
  };
  game.shake = Math.max(game.shake, preferences.reduceMotion ? 3 : 9 + phase * 2);
  game.bossShock = Math.max(game.bossShock, preferences.reduceMotion ? .12 : .34 + phase * .05);
  game.shockwaves.push({ x: enemy.x, y: enemy.y, radius: 18, maxRadius: 135 + phase * 24, life: .72, maxLife: .72, color: game.scene.colors.hit, lineWidth: 7 });
  const reinforcements = phase === 2 ? ["ranged", "caster"] : ["tank", "ranged", "caster"];
  for (const [index, type] of reinforcements.entries()) {
    if (game.enemies.length >= PERFORMANCE_PROFILE.enemyCap) break;
    const angle = index / reinforcements.length * Math.PI * 2 + enemy.sway;
    const distance = 154 + index * 12;
    spawnEnemy(type, enemy.x + Math.cos(angle) * distance, enemy.y + Math.sin(angle) * distance * .72);
  }
  tone(phase === 2 ? 92 : 67, .42, "sawtooth", .055, .58);
}

function updateEnemies(dt) {
  for (const enemy of game.enemies) {
    if (enemy.dead) continue;
    const previousX = enemy.x;
    const previousY = enemy.y;
    enemy.isMoving = false;
    enemy.flash = Math.max(0, enemy.flash - dt);
    enemy.hitKick = Math.max(0, (enemy.hitKick || 0) - dt * 62);
    enemy.hitReactionTimer = Math.max(0, (enemy.hitReactionTimer || 0) - dt);
    if (enemy.hitReactionTimer <= 0) enemy.hitReaction = null;
    enemy.rangedFlash = Math.max(0, (enemy.rangedFlash || 0) - dt);
    enemy.attackRecovery = Math.max(0, (enemy.attackRecovery || 0) - dt);
    enemy.phaseTransition = Math.max(0, (enemy.phaseTransition || 0) - dt);
    enemy.bossActionAnim = Math.max(0, (enemy.bossActionAnim || 0) - dt);
    enemy.bossReaction = Math.max(0, (enemy.bossReaction || 0) - dt);
    enemy.bossDamagePulse = Math.max(0, (enemy.bossDamagePulse || 0) - dt);
    enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
    enemy.skillTimer -= dt;
    enemy.dashTimer = Math.max(0, enemy.dashTimer - dt);
    const playerDx = game.player.x - enemy.x;
    const playerDy = game.player.y - enemy.y;
    const playerDistance = Math.max(1, Math.hypot(playerDx, playerDy));
    if (enemy.type === "boss") {
      const healthRatio = Math.max(0, enemy.hp / Math.max(1, enemy.maxHp));
      const nextPhase = healthRatio <= .32 ? 3 : healthRatio <= .68 ? 2 : 1;
      enemy.bossDamageStage = Math.max(enemy.bossDamageStage || 0, nextPhase - 1);
      if (nextPhase > (enemy.bossPhase || 1)) activateBossPhase(enemy, nextPhase);
    }
    if (enemy.type === "runner" && enemy.skillTimer <= 0 && enemy.attackWindup <= 0 && playerDistance < 300) {
      enemy.dashTimer = .48;
      enemy.skillTimer = rand(2.8, 4.2);
      game.shockwaves.push({ x: enemy.x, y: enemy.y, radius: 2, maxRadius: 22, life: .25, color: enemy.color });
    }
    if (enemy.type === "boss" && enemy.skillTimer <= 0 && enemy.attackWindup <= 0 && playerDistance < 430) {
      const phase = enemy.bossPhase || 1;
      enemy.skillTimer = phase === 3 ? rand(3.45, 4.2) : phase === 2 ? rand(4, 5.05) : rand(4.8, 6.4);
      enemy.bossSkillIndex = (enemy.bossSkillIndex || 0) + 1;
      const radius = (game.scene.endless ? 118 : game.scene.id === "hospital" ? 104 : 112) + (phase - 1) * 9;
      const lead = Math.min(42, Math.hypot(game.move.x, game.move.y) * 38);
      const impact = getBossImpactSpec();
      const delay = phase === 3 ? .94 : phase === 2 ? 1.05 : 1.18;
      enemy.bossActionDuration = delay + .46;
      enemy.bossActionImpactDelay = delay;
      enemy.bossActionAnim = enemy.bossActionDuration;
      const damage = Math.max(50, Math.round(enemy.damage * (1.55 + phase * .1)));
      const targetX = game.player.x + game.move.x * lead;
      const targetY = game.player.y + game.move.y * lead;
      const attackAngle = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
      const sideX = -Math.sin(attackAngle);
      const sideY = Math.cos(attackAngle);
      queueBossStrike(enemy, targetX, targetY, radius, delay, damage, impact, phase, 0, phase);
      if (phase >= 2) queueBossStrike(enemy, targetX + sideX * radius * .94, targetY + sideY * radius * .94, radius * .82, delay + .12, damage, impact, phase, 1, phase);
      if (phase >= 3) queueBossStrike(enemy, targetX - sideX * radius * .94, targetY - sideY * radius * .94, radius * .82, delay + .24, damage, impact, phase, 2, phase);
      if (enemy.bossSkillIndex % 2 === 0) {
        const summonAngle = attackAngle + Math.PI + (enemy.bossSkillIndex % 4 - 1.5) * .42;
        spawnEnemy(Math.random() < .5 ? "ranged" : "caster", enemy.x + Math.cos(summonAngle) * 152, enemy.y + Math.sin(summonAngle) * 112);
      }
      const bossName = game.scene.endless ? cultivationDomains[game.world.domainIndex].boss : game.scene.boss;
      game.banner = { text: `${bossName} · ${getBossSignature().action}`, sub: `${getBossPhaseName(phase)} · ${phase} 重${impact.name}落点 · 命中损失 ${damage} 生命`, time: 1.45 };
    }
    if (enemy.attackWindup > 0) {
      enemy.attackWindup = Math.max(0, enemy.attackWindup - dt);
      if (enemy.attackWindup <= 0) resolveEnemyAttack(enemy);
      enemy.motionSpeed *= Math.exp(-dt * 14);
      continue;
    }
    const slow = enemy.slowTimer > 0 ? 0.5 : 1;
    const dash = enemy.dashTimer > 0 ? 2.7 : 1;
    const rage = enemy.type === "boss" ? (enemy.bossPhase === 3 ? 1.46 : enemy.bossPhase === 2 ? 1.23 : 1) : 1;
    const isRanged = enemy.type === "ranged" || enemy.type === "caster";
    const preferredRange = enemy.type === "caster" ? 238 : 188;
    const attackDistance = enemy.size + 22;

    if (isRanged) {
      const pressureRelief = game.health / game.maxHealth < .28 ? .78 : 1;
      const stride = enemy.speed * slow * rage * pressureRelief * dt;
      if (playerDistance > preferredRange + 28) {
        enemy.x += playerDx / playerDistance * stride;
        enemy.y += playerDy / playerDistance * stride;
      } else if (playerDistance < preferredRange - 42) {
        enemy.x -= playerDx / playerDistance * stride * .82;
        enemy.y -= playerDy / playerDistance * stride * .82;
      } else {
        const orbitDirection = Math.sin(enemy.sway) > 0 ? 1 : -1;
        enemy.x += -playerDy / playerDistance * stride * .62 * orbitDirection;
        enemy.y += playerDx / playerDistance * stride * .62 * orbitDirection;
      }
      enemy.attackTimer -= dt;
      if (enemy.attackTimer <= 0 && playerDistance < preferredRange + 90) {
        beginEnemyAttack(enemy, enemy.type === "caster" ? .72 : .48);
      }
    } else if (playerDistance > attackDistance) {
      const pressureRelief = game.health / game.maxHealth < .28 ? .78 : 1;
      const stride = enemy.speed * slow * dash * rage * pressureRelief * dt;
      enemy.pursuitPhase += dt * (enemy.type === "runner" ? 2.1 : 1.05);
      const arcStrength = (enemy.type === "runner" ? .38 : .22) * (playerDistance > 135 ? 1 : playerDistance / 135);
      const arc = (enemy.curveSign * .65 + Math.sin(enemy.pursuitPhase + enemy.sway) * .35) * arcStrength;
      const forward = Math.sqrt(Math.max(.68, 1 - arc * arc));
      enemy.x += (playerDx / playerDistance * forward + -playerDy / playerDistance * arc) * stride;
      enemy.y += (playerDy / playerDistance * forward + playerDx / playerDistance * arc) * stride;
    } else {
      enemy.attackTimer -= dt;
      if (enemy.attackTimer <= 0) {
        const windup = enemy.type === "boss" ? .52 : enemy.type === "tank" ? .44 : enemy.type === "runner" ? .2 : .3;
        beginEnemyAttack(enemy, windup);
      }
    }
    const distanceMoved = Math.hypot(enemy.x - previousX, enemy.y - previousY);
    const measuredSpeed = distanceMoved / Math.max(.001, dt);
    enemy.motionSpeed += (measuredSpeed - enemy.motionSpeed) * Math.min(1, dt * 12);
    enemy.isMoving = distanceMoved > .025 && enemy.attackWindup <= 0;
    if (enemy.isMoving) enemy.walkPhase += distanceMoved * (enemy.type === "runner" ? .43 : .3);
  }
  retainInPlace(game.enemies, keepNotDead);
}

function fireEnemyProjectile(enemy, targetX = game.player.x, targetY = game.player.y) {
  const angle = Math.atan2(targetY - enemy.y, targetX - enemy.x);
  const caster = enemy.type === "caster";
  const theme = getEnemySkillTheme();
  const speed = caster ? 132 : 172;
  const damage = Math.round((caster ? 64 : 55) * (0.9 + game.difficulty * .1) * (.92 + game.director * .08));
  game.enemyProjectiles.push({
    x: enemy.x,
    y: enemy.y - enemy.size * .35,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    age: 0,
    life: 3.4,
    damage,
    radius: caster ? 9 : 5,
    style: caster ? theme.casterStyle : theme.rangedStyle,
    skillName: caster ? theme.casterName : theme.rangedName,
    effect: caster ? theme.effect : "impact",
    curve: caster ? theme.curve : 0,
    sceneId: game.scene.id,
    color: caster ? game.scene.colors.hit : game.scene.colors.shot,
    dead: false,
  });
  enemy.rangedFlash = .24;
}

function applyEnemyProjectileEffect(projectile) {
  const strong = projectile.radius >= 8;
  if (projectile.effect === "frost") {
    game.player.staggerTimer = Math.max(game.player.staggerTimer || 0, .3);
    game.shockwaves.push({ x: projectile.x, y: projectile.y, radius: 4, maxRadius: 38, life: .38, color: "#bdf5ff" });
  } else if (projectile.effect === "gravity") {
    game.player.staggerTimer = Math.max(game.player.staggerTimer || 0, .22);
    game.shockwaves.push({ x: projectile.x, y: projectile.y, radius: 12, maxRadius: 52, life: .44, color: projectile.color, ellipse: .7 });
  } else if (projectile.effect === "burn") {
    createTerrainDeformation(projectile.x, projectile.y, 34, { type: "scorch", sceneId: projectile.sceneId, color: "#ff7846", source: "weapon", intensity: .48, life: 12, cinematic: false });
  } else if (projectile.effect === "seal") {
    game.shockwaves.push({ x: projectile.x, y: projectile.y, radius: 5, maxRadius: 42, life: .42, color: "#ffe69a", lineWidth: 3 });
  }
  makeDirectionalParticles(projectile.x, projectile.y, projectile.color, strong ? 9 : 5, strong ? 105 : 72, projectile.angle + Math.PI, .72, projectile.effect === "contaminate" ? "spore" : "spark");
}

function updateEnemyProjectiles(dt) {
  for (const projectile of game.enemyProjectiles) {
    projectile.age = (projectile.age || 0) + dt;
    if (projectile.curve) {
      const turn = projectile.curve * Math.sin(projectile.age * 3.2) * dt;
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      const nextVx = projectile.vx * cos - projectile.vy * sin;
      projectile.vy = projectile.vx * sin + projectile.vy * cos;
      projectile.vx = nextVx;
      projectile.angle = Math.atan2(projectile.vy, projectile.vx);
    }
    projectile.x += projectile.vx * dt;
    projectile.y += projectile.vy * dt;
    projectile.life -= dt;
    if (projectile.life <= 0) projectile.dead = true;
    if (projectile.dead || Math.hypot(projectile.x - game.player.x, projectile.y - game.player.y) > 19 + projectile.radius) continue;
    projectile.dead = true;
    applyEnemyProjectileEffect(projectile);
    damagePlayer(projectile.damage, projectile.x, projectile.y, false);
  }
  retainInPlace(game.enemyProjectiles, keepNotDead);
}

function createBossScar(warning) {
  const primary = warning.warningRole !== "secondary";
  createTerrainDeformation(warning.x, warning.y, warning.radius, {
    type: warning.scarType,
    sceneId: warning.sceneId,
    color: warning.color,
    source: "boss",
    intensity: primary ? 1.24 : .78,
    life: 78,
    ringCount: primary ? 2 : 1,
    cinematic: primary,
    cinematicIntensity: .62,
  });
}

function updateBossWarnings(dt) {
  for (const warning of game.bossWarnings) {
    if (!warning.detonated) {
      warning.delay -= dt;
      if (warning.delay > 0) continue;
      const primary = warning.warningRole !== "secondary";
      warning.detonated = true;
      warning.life = preferences.reduceMotion ? .34 : primary ? .58 : .46;
      warning.maxLife = warning.life;
      warning.impactFxRole = primary ? "primary" : "secondary";
      warning.impactWeight = primary ? .78 : .2;
      createBossScar(warning);
      const source = game.enemies.find((enemy) => enemy.id === warning.sourceId && !enemy.dead);
      game.bossAttackBridges.push({
        ...warning,
        sourceX: source?.x ?? warning.sourceX,
        sourceY: source?.y ?? warning.sourceY,
        life: preferences.reduceMotion ? .3 : primary ? .72 : .48,
        maxLife: preferences.reduceMotion ? .3 : primary ? .72 : .48,
        impactConnected: true,
        afterimage: true,
      });
      if (game.bossAttackBridges.length > 6) game.bossAttackBridges.splice(0, game.bossAttackBridges.length - 6);
      const particleStart = game.particles.length;
      makeDirectionalParticles(warning.x, warning.y, warning.color, primary ? 30 : 9, primary ? 300 : 205, -Math.PI / 2, primary ? Math.PI : Math.PI * .66, warning.particleShape);
      for (let index = particleStart; index < game.particles.length; index += 1) game.particles[index].bossImpact = true;
      if (isPointInsideBossWarning({ ...warning, radius: warning.radius + 13 }, game.player.x, game.player.y)) damagePlayer(warning.damage, warning.x, warning.y, true);
      if (primary) {
        game.shake = Math.max(game.shake, preferences.reduceMotion ? 0 : 17);
        game.bossShock = Math.max(game.bossShock, preferences.reduceMotion ? .1 : .56);
        game.flash = Math.max(game.flash, preferences.reduceMotion ? .06 : .2);
        vibrateFeedback([48, 24, 82]);
        tone(62, .2, "sawtooth", .055, .38);
      } else {
        game.shake = Math.max(game.shake, preferences.reduceMotion ? 0 : 8);
        game.bossShock = Math.max(game.bossShock, preferences.reduceMotion ? .06 : .22);
        game.flash = Math.max(game.flash, preferences.reduceMotion ? .025 : .07);
      }
    } else warning.life -= dt;
  }
  retainInPlace(game.bossWarnings, keepBossWarning);
}

function damagePlayer(rawDamage, sourceX, sourceY, heavy = false) {
  if (game.invulnerable > 0 || game.health <= 0) return false;
  const wardReduction = game.scene.endless ? Math.min(.58, game.player.wardLevel * .065) : 0;
  const damage = Math.max(1, Math.round(rawDamage * (1 - wardReduction)));
  const healthFloor = game.showcase ? Math.round(game.maxHealth * .12) : 0;
  game.health = Math.max(healthFloor, game.health - damage);
  if (heavy) game.player.staggerTimer = Math.max(game.player.staggerTimer || 0, .62);
  game.player.damageFlash = Math.max(game.player.damageFlash || 0, heavy ? .92 : .64);
  game.player.damageDirection = Math.atan2(sourceY - game.player.y, sourceX - game.player.x);
  game.player.lastDamage = damage;
  game.invulnerable = Math.max(game.invulnerable, heavy ? .36 : .2);
  game.shake = Math.max(game.shake, heavy ? 11 : 4);
  game.flash = Math.max(game.flash, heavy ? .16 : .08);
  if (preferences.damageNumbers) addFloater(game.player.x, game.player.y - 34, `-${damage}`, "#ff7169", heavy ? 17 : 14);
  const angle = Math.atan2(game.player.y - sourceY, game.player.x - sourceX);
  makeDirectionalParticles(game.player.x, game.player.y, "#ff7a68", heavy ? 11 : 5, heavy ? 130 : 75, angle, .85, "spark");
  tone(heavy ? 82 : 105, heavy ? .09 : .055, "sawtooth", heavy ? .03 : .02, .65);
  if (game.health <= 0) handlePlayerDeath();
  return true;
}

function handlePlayerDeath() {
  if (game.runType === "petDungeon") {
    if (!game.petReviveUsed) {
      game.pendingPetRevive = true;
      paused = true;
      ui.reviveKicker.textContent = "COMPANION RESCUE";
      ui.reviveTitle.textContent = "试炼守护仍可响应";
      ui.reviveDescription.textContent = "观看一次演示广告，满血复活并获得伤害、攻速与大招循环强化，足以完成本次高强度试炼。";
      ui.reviveAdButton.querySelector("span").textContent = "▶ 呼叫灵宠救援并复活";
      ui.endEndlessButton.textContent = "结束试炼";
      ui.reviveModal.classList.remove("hidden");
      return;
    }
    finishGame(false);
    return;
  }
  if (!game.scene.endless) {
    const divineState = getDivineGearState(game.player.combatClass.id);
    const isLockedCityFinale = game.sceneIndex === 0 && game.missionLevel === LEVELS_PER_SCENE && !divineState.unlocked;
    if (isLockedCityFinale) {
      game.pendingDivineRevive = true;
      paused = true;
      ui.reviveKicker.textContent = "ARTIFACT AWAKENING";
      ui.reviveTitle.textContent = "神器权限尚未解锁";
      ui.reviveDescription.textContent = `观看广告永久解锁「${divineGearDefinitions[game.player.combatClass.id].name}」，立即满血复活并开启本局横推神威。`;
      ui.reviveAdButton.querySelector("span").textContent = "▶ 解锁神器并复活";
      ui.endEndlessButton.textContent = "放弃本局";
      ui.reviveModal.classList.remove("hidden");
      return;
    }
    finishGame(false);
    return;
  }
  game.lives -= 1;
  game.invulnerable = 1.8;
  if (game.lives > 0) {
    game.health = game.maxHealth;
    for (const enemy of game.enemies) {
      const angle = Math.atan2(enemy.y - game.player.y, enemy.x - game.player.x);
      enemy.x += Math.cos(angle) * 180;
      enemy.y += Math.sin(angle) * 180;
    }
    game.banner = { text: `命数重塑 · 余 ${game.lives}`, sub: "护山大阵已暂时击退近身敌人", time: 2.4 };
    game.shockwaves.push({ x: game.player.x, y: game.player.y, radius: 10, maxRadius: 360, life: .8, color: game.scene.colors.shot });
    return;
  }
  paused = true;
  ui.reviveKicker.textContent = "FATE INTERRUPTED";
  ui.reviveTitle.textContent = "三道命数已尽";
  ui.reviveDescription.textContent = "观看一次演示广告，可重塑一道命数并继续本次修行。";
  ui.reviveAdButton.querySelector("span").textContent = "▶ 看广告复活";
  ui.endEndlessButton.textContent = "结束本次修行";
  ui.reviveModal.classList.remove("hidden");
}

function damageEnemy(enemy, amount, critical = false, secondary = false) {
  if (enemy.dead) return;
  if (enemy.shield > 0) {
    const absorbed = Math.min(enemy.shield, amount);
    enemy.shield -= absorbed;
    amount -= absorbed;
    if (preferences.damageNumbers) addFloater(enemy.x, enemy.y - enemy.size, `盾 ${Math.round(absorbed)}`, "#79dfff", 9);
    if (amount <= 0) return;
  }
  enemy.hp -= amount;
  enemy.flash = 0.075;
  if (enemy.type === "boss") {
    enemy.bossReaction = Math.max(enemy.bossReaction || 0, critical ? .32 : secondary ? .12 : .21);
    enemy.bossReactionSide = -(enemy.bossReactionSide || 1);
  }
  const damageNumberReady = !game.showcase || !MOBILE_DEVICE || (enemy.nextDamageNumberAt || 0) <= game.elapsed;
  if (preferences.damageNumbers && damageNumberReady && (!secondary || Math.random() < 0.3)) {
    if (game.showcase && MOBILE_DEVICE) enemy.nextDamageNumberAt = game.elapsed + (LOW_POWER_DEVICE ? .16 : .1);
    addFloater(enemy.x + rand(-4, 4), enemy.y - enemy.size, Math.round(amount), critical ? "#fff46a" : "#eef6dc", critical ? 15 : 10);
  }
  if (critical) {
    makeParticles(enemy.x, enemy.y, "#fff36a", 3, 90);
    game.shake = Math.max(game.shake, 2.5);
  } else if (secondary) {
    makeParticles(enemy.x, enemy.y, game.scene.colors.hit, 2, 62);
  }
  if (enemy.hp <= 0) killEnemy(enemy);
}

function triggerRangerFinisher(enemy, bullet, x, y) {
  if (game.rangerFinisherCooldown > 0 || !bullet.evolutionSignature) return;
  const duration = LOW_POWER_DEVICE ? .42 : .62;
  const finisher = {
    x,
    y,
    enemySize: enemy.size,
    signature: bullet.evolutionSignature,
    name: bullet.evolutionSignatureName,
    motif: bullet.evolutionMotif,
    derivedStyle: bullet.derivedStyle,
    color: bullet.evolutionColor || bullet.color,
    time: duration,
    maxTime: duration,
    rendered: false,
  };
  game.rangerFinisher = finisher;
  game.lastRangerFinisher = finisher;
  game.rangerFinisherCooldown = LOW_POWER_DEVICE ? .72 : .42;
  game.shockwaves.push({ x, y, radius: 8, maxRadius: 78 + enemy.size, life: .32, maxLife: .32, color: finisher.color });
  makeParticles(x, y, finisher.color, LOW_POWER_DEVICE ? 4 : 9, 125);
  addFloater(x, y - enemy.size - 12, `处决 · ${finisher.name}`, "#ffffff", 11);
}

function beginBossVictorySequence(enemy) {
  if (game.victorySequence) return;
  const profile = getBossDefeatProfile();
  const drops = game.xpDrops;
  game.bossDemise = {
    ...enemy,
    dead: false,
    hp: enemy.maxHp,
    shield: 0,
    flash: 0,
    hitKick: 0,
    bossReaction: 0,
    attackWindup: 0,
    attackWindupMax: 0,
    bossActionAnim: 0,
    phaseTransition: 0,
    time: 3.5,
    maxTime: 3.5,
    defeatMode: profile.mode,
  };
  game.victorySequence = {
    time: 0,
    duration: 3.5,
    stage: "stagger",
    initialDrops: drops.length,
    absorbed: 0,
    xpValue: drops.reduce((sum, drop) => sum + drop.value, 0),
    particleTimer: 0,
    pickupToneCount: 0,
    completed: false,
    profile,
  };
  for (const drop of drops) drop.victorySeed = Math.random() * Math.PI * 2;
  game.enemies.length = 0;
  game.enemyProjectiles.length = 0;
  game.bossWarnings.length = 0;
  game.bossAttackBridges.length = 0;
  game.bullets.length = 0;
  game.missionCompleteQueued = true;
  game.boss = null;
  game.move.x = 0;
  game.move.y = 0;
  game.banner = { text: profile.title, sub: profile.detail, time: 3.4 };
  game.shake = preferences.reduceMotion ? 4 : 16;
  game.flash = Math.max(game.flash, .42);
  game.bossShock = Math.max(game.bossShock, preferences.reduceMotion ? .12 : .68);
  game.shockwaves.push({ x: enemy.x, y: enemy.y, radius: 12, maxRadius: 190, life: .9, maxLife: .9, color: profile.color, lineWidth: 7 });
  tone(74, .55, "sawtooth", .055, .48);
  vibrateFeedback([55, 35, 95]);
}

function updateVictorySequence(dt) {
  const sequence = game.victorySequence;
  if (!sequence || sequence.completed) return;
  sequence.time += dt;
  if (game.bossDemise) game.bossDemise.time = Math.max(0, game.bossDemise.maxTime - sequence.time);
  sequence.stage = sequence.time < .58 ? "stagger" : sequence.time < 1.65 ? "collapse" : sequence.time < 2.8 ? "absorb" : "summary";

  sequence.particleTimer -= dt;
  if (sequence.particleTimer <= 0 && game.bossDemise) {
    sequence.particleTimer = LOW_POWER_DEVICE ? .16 : .085;
    const demise = game.bossDemise;
    const angle = rand(0, Math.PI * 2);
    makeDirectionalParticles(demise.x + Math.cos(angle) * demise.size * .55, demise.y + Math.sin(angle) * demise.size * .42, sequence.profile.color, LOW_POWER_DEVICE ? 2 : 4, 118, angle, .8, ["shatter", "crumble", "wreck"].includes(sequence.profile.mode) ? "shard" : sequence.profile.mode === "ascend" ? "glyph" : "spark");
  }

  if (sequence.time >= .72) {
    const player = game.player;
    for (const drop of game.xpDrops) {
      const dx = player.x - drop.x;
      const dy = player.y - drop.y;
      const distance = Math.max(1, Math.hypot(dx, dy));
      const tangentX = -dy / distance;
      const tangentY = dx / distance;
      const spiral = Math.sin(sequence.time * 8 + drop.victorySeed) * Math.min(95, distance * .24);
      const speed = Math.min(980, 240 + sequence.time * 205 + distance * 1.15);
      drop.x += (dx / distance * speed + tangentX * spiral) * dt;
      drop.y += (dy / distance * speed + tangentY * spiral) * dt;
      drop.age = Math.max(drop.age, .23);
    }
  }
  sequence.absorbed = Math.max(0, sequence.initialDrops - game.xpDrops.length);

  if (sequence.time >= sequence.duration) {
    if (game.xpDrops.length) {
      const remainingXp = game.xpDrops.reduce((sum, drop) => sum + drop.value, 0);
      game.pickedXp += game.xpDrops.length;
      gainXp(remainingXp);
      sequence.absorbed = sequence.initialDrops;
      game.xpDrops.length = 0;
    }
    for (const drop of game.gearDrops) collectGearDrop(drop);
    game.gearDrops.length = 0;
    sequence.completed = true;
    finishGame(true);
  }
}

function killEnemy(enemy) {
  if (enemy.dead) return;
  enemy.dead = true;
  game.kills += 1;
  game.coins += Math.max(1, Math.round(enemy.reward * (1 + game.player.coinBonus)));
  game.combo = game.comboTimer > 0 ? game.combo + 1 : 1;
  game.comboTimer = 1.4;
  const bossVictoryReady = enemy.type === "boss" && !game.scene.endless && (game.showcase || game.kills >= game.missionTarget);
  const permanentRecovery = meta.upgrades.recovery || 0;
  if (permanentRecovery > 0) {
    const recovery = Math.max(1, Math.round(game.maxHealth * permanentRecovery * (enemy.type === "boss" ? .012 : .0011)));
    game.health = Math.min(game.maxHealth, game.health + recovery);
  }
  if (game.ultimateDamageActive) {
    const ultimateHeal = Math.max(1, Math.round(game.maxHealth * (enemy.type === "boss" ? .1 : .012)));
    game.health = Math.min(game.maxHealth, game.health + ultimateHeal);
    if (enemy.type === "boss" || game.combo % 8 === 0) addFloater(game.player.x, game.player.y - 48, `终极汲取 +${ultimateHeal}`, "#73ffd1", 10);
  }
  const shardCount = enemy.type === "boss" ? 6 : enemy.xp >= 18 ? 3 : 1;
  const xpColor = game.scene.id === "hospital" ? "#78ffd1" : game.scene.id === "mars" ? "#ffc26d" : game.scene.id === "cultivation" ? "#ffe6a2" : game.scene.colors.shot;
  if (game.xpDrops.length + shardCount > getDynamicEffectLimit("xpDrops")) {
    const pooled = game.xpDrops[game.kills % Math.max(1, game.xpDrops.length)];
    if (pooled) { pooled.value += enemy.xp; pooled.x = enemy.x; pooled.y = enemy.y; pooled.age = 0; pooled.color = xpColor; }
  } else {
    let remainingXp = enemy.xp;
    for (let index = 0; index < shardCount; index += 1) {
      const value = index === shardCount - 1 ? remainingXp : Math.max(1, Math.floor(enemy.xp / shardCount));
      remainingXp -= value;
      const angle = index / shardCount * Math.PI * 2 + enemy.sway;
      game.xpDrops.push({
        x: enemy.x + Math.cos(angle) * (8 + index * 3),
        y: enemy.y + Math.sin(angle) * (6 + index * 2),
        value,
        age: 0,
        seed: Math.random() * Math.PI * 2,
        color: xpColor,
        collected: false,
      });
    }
  }
  if (game.scene.endless && game.player.lotusLevel > 0) {
    const lotusHeal = Math.max(1, Math.round(game.maxHealth * (.0025 + game.player.lotusLevel * .0007)));
    game.health = Math.min(game.maxHealth, game.health + lotusHeal);
    if (enemy.type === "boss") addFloater(game.player.x, game.player.y - 47, `金莲 +${lotusHeal}`, "#ffe79a", 10);
  }
  const medkitChance = .1 + (game.player.companionPet?.medkitBonus || 0);
  if (game.medkits.length < EFFECT_LIMITS.medkits && (enemy.type === "boss" || Math.random() < medkitChance)) {
    game.medkits.push({ x: enemy.x + rand(-9,9), y: enemy.y + rand(-7,7), age: 0, pulse: rand(0, Math.PI * 2), collected: false });
    addFloater(enemy.x, enemy.y - enemy.size - 4, "急救血包", "#7dffac", 9);
  }
  if (!bossVictoryReady) {
    if (game.corpses.length >= getDynamicEffectLimit("corpses")) game.corpses.shift();
    const deathProfile = getCorpseDeathProfile();
    const impactAngle = Number.isFinite(enemy.hitAngle) ? enemy.hitAngle : Math.atan2(enemy.y - game.player.y, enemy.x - game.player.x);
    game.corpses.push({
      x: enemy.x,
      y: enemy.y,
      size: enemy.size,
      type: enemy.type,
      color: enemy.color,
      sceneId: game.scene.id,
      rotation: rand(-.45, .45),
      impactAngle,
      deathMode: deathProfile.mode,
      deathColor: deathProfile.color,
      poseRendered: false,
      residueRendered: false,
      model: { ...enemy, dead: false, hp: enemy.maxHp, shield: 0, flash: 0, hitKick: 0, bossReaction: 0, attackWindup: 0, attackWindupMax: 0, attackRecovery: 0 },
      life: enemy.type === "boss" ? 6 : 4.2,
      maxLife: enemy.type === "boss" ? 6 : 4.2,
      seed: Math.random() * 100,
    });
  }
  makeParticles(enemy.x, enemy.y, enemy.color, enemy.type === "boss" ? 36 : 10, enemy.type === "boss" ? 180 : 105);

  const stage = game.sceneIndex * LEVELS_PER_SCENE + game.missionLevel;
  const baseDropChance = enemy.type === "boss" ? Math.min(.92, .68 + stage * .004) : Math.min(.032, .009 + stage * .00034);
  const dropChance = game.runType === "resource" ? Math.min(.96, baseDropChance * (enemy.type === "boss" ? 1 : 3.5)) : baseDropChance;
  const lootCapacityAvailable = game.runType !== "resource" || game.loot.length + game.gearDrops.length < 1;
  if (lootCapacityAvailable && Math.random() < dropChance) {
    const item = createGear(enemy.type);
    spawnGearDrop(item, enemy.x + rand(-7, 7), enemy.y + rand(-5, 5));
    const rarity = rarityDefinitions[item.rarity];
    addFloater(enemy.x, enemy.y - enemy.size - 8, `${item.icon} ${rarity.name}装备掉落 · 靠近拾取`, rarity.color, 11);
    game.shockwaves.push({ x: enemy.x, y: enemy.y, radius: 3, maxRadius: 38, life: .55, color: rarity.color, lineWidth: 3 });
    makeDirectionalParticles(enemy.x, enemy.y, rarity.color, item.rarity === "legendary" ? 18 : 8, item.rarity === "legendary" ? 145 : 90, -Math.PI / 2, 1.4, "spark");
    tone(item.rarity === "legendary" ? 690 : 540, .13, "triangle", .025, 1.45);
  }

  if (enemy.type === "splitter") {
    spawnEnemy("mini", enemy.x - 8, enemy.y);
    spawnEnemy("mini", enemy.x + 8, enemy.y - 4);
  }

  if (enemy.type === "boss") {
    game.shake = 18;
    game.flash = 0.35;
    if (game.scene.endless) {
      game.boss = null;
      game.banner = { text: "宗主败退", sub: "更高阶的修士正在踏入战场", time: 2.6 };
      game.bossSpawned = false;
    } else {
      game.missionBossDefeated = true;
      if (bossVictoryReady) beginBossVictorySequence(enemy);
      else { game.boss = null; game.banner = { text: "首领已击败", sub: `继续完成任务：还需击杀 ${game.missionTarget - game.kills} 名敌人`, time: 3.1 }; }
    }
  } else if (!game.scene.endless && game.missionBossDefeated && !game.missionCompleteQueued && game.kills >= game.missionTarget) {
    game.missionCompleteQueued = true;
    setTimeout(() => finishGame(true), 450);
  } else if (game.combo % 15 === 0) {
    tone(420 + Math.min(game.combo, 60) * 3, 0.06, "triangle", 0.022, 1.3);
  }
}

function explode(x, y, directTarget) {
  const radius = game.player.explosionRadius;
  const burstColor = game.scene.id === "city" || game.scene.id === "mars" ? "#ffb34f" : game.scene.colors.shot;
  const impactAngle = Math.atan2(y - game.player.y, x - game.player.x);
  game.shockwaves.push({ x, y, radius: 3, maxRadius: radius, life: 0.3, color: burstColor });
  if (radius >= 62 && Math.random() < .38) createTerrainDeformation(x, y, Math.min(48, radius * .52), { source: "weapon", intensity: .32, life: 10, color: burstColor });
  makeDirectionalParticles(x, y, burstColor, 15, 190, impactAngle, 1.28, game.scene.id === "snow" ? "shard" : "spark");
  game.shake = Math.max(game.shake, 4);
  for (const enemy of queryNearbyEnemies(x, y, radius + 82)) {
    if (enemy.dead || enemy === directTarget) continue;
    const distance = Math.hypot(enemy.x - x, enemy.y - y);
    if (distance <= radius + enemy.size) damageEnemy(enemy, game.player.damage * 0.62, false, true);
  }
  tone(90, 0.06, "sawtooth", 0.024, 0.6);
}

function spawnImpactBurst(x, y, bullet, critical = false, enemy = null, lightweight = false) {
  const angle = Math.atan2(bullet.vy, bullet.vx);
  const materialProfile = getImpactMaterialProfile();
  if (!lightweight || game.impactBursts.length < EFFECT_LIMITS.bursts * .65) game.impactBursts.push({
    x,
    y,
    color: critical ? "#fff47a" : bullet.color,
    accent: bullet.accent || bullet.color,
    fx: bullet.fx || "tracer",
    angle,
    sceneId: game.scene.id,
    material: materialProfile.material,
    materialColor: materialProfile.color,
    classId: game.player.combatClass.id,
    seed: (enemy?.sway || 0) + (bullet.id || 0) * .173,
    contactAttack: Boolean(bullet.contactAttack),
    targetId: enemy?.id ?? null,
    offsetX: enemy ? x - enemy.x : 0,
    offsetY: enemy ? y - enemy.y : 0,
    life: critical ? .38 : bullet.contactAttack ? .32 : .27,
    maxLife: critical ? .38 : bullet.contactAttack ? .32 : .27,
    critical,
    divineWeapon: Boolean(bullet.divineWeapon),
    divineClass: bullet.divineClass || null,
    evolutionTier: bullet.evolutionTier || 0,
    evolutionColor: bullet.evolutionColor || bullet.color,
    evolutionPrimary: bullet.evolutionPrimary !== false,
    evolutionSignature: bullet.evolutionSignature || null,
    evolutionSignatureName: bullet.evolutionSignatureName || null,
    evolutionMotif: bullet.evolutionMotif || null,
    derivedStyle: bullet.derivedStyle || null,
    derivedProc: Boolean(bullet.derivedProc),
    derivedProcName: bullet.derivedProcName || null,
  });
  const evolutionTier = bullet.evolutionTier || 0;
  if (!lightweight && evolutionTier >= 3 && game.elapsed - game.lastEvolutionScarAt >= (LOW_POWER_DEVICE ? 2.4 : 1.45)) {
    game.lastEvolutionScarAt = game.elapsed;
    createTerrainDeformation(x, y, bullet.contactAttack ? 31 : 24, {
      source: "weapon",
      intensity: .22,
      life: LOW_POWER_DEVICE ? 4 : 6.5,
      color: bullet.evolutionColor || bullet.color,
      cinematic: false,
    });
  }
  const theme = getThemeCombatProfile(bullet.themeId || game.scene.id);
  const themeScarReady = critical || bullet.contactAttack || bullet.explosive || bullet.derivedProc;
  if (!lightweight && themeScarReady && game.elapsed - game.lastThemeScarAt >= (LOW_POWER_DEVICE ? 1.45 : .68)) {
    game.lastThemeScarAt = game.elapsed;
    createTerrainDeformation(x, y, bullet.contactAttack ? 38 : critical ? 32 : 27, {
      source: "weapon",
      type: theme.scar,
      intensity: critical ? .42 : .29,
      life: LOW_POWER_DEVICE ? 4.5 : 8.5,
      color: theme.secondary,
      cinematic: false,
    });
  }
  if (!lightweight) playCombatImpactSound(getEnemyHitReactionType(bullet), materialProfile.material, critical, enemy?.type === "boss");
  const particleShape = ["snowball", "icicle", "cryo"].includes(bullet.fx) ? "shard"
    : ["powerArc", "flameArc", "flyingSword", "spiritSword", "spiritPet", "rail", "tracer"].includes(bullet.fx) ? "spark"
      : ["spell", "serum"].includes(bullet.fx) ? "glyph" : materialProfile.debris;
  const debrisColor = bullet.fx === "flameArc" || bullet.fx === "plasma" ? "#ffb04f" : critical ? "#fff47a" : bullet.color;
  makeDirectionalParticles(x, y, debrisColor, lightweight ? 2 : critical ? 10 : bullet.contactAttack ? 7 : 5, critical ? 185 : 125, angle, .95, particleShape);
  if (!lightweight && (critical || ["serum", "plasma", "tesla", "graviton", "cryo"].includes(bullet.fx))) {
    game.shockwaves.push({ x, y, radius: 2, maxRadius: critical ? 34 : 22, life: .25, color: critical ? "#fff47a" : bullet.color });
  }
  if (critical && !lightweight) createTerrainDeformation(x, y, 28, { source: "weapon", intensity: .28, life: 7, color: "#fff47a" });
  if (bullet.divineWeapon && (!lightweight || Math.random() < .34)) {
    const definition = divineGearDefinitions[bullet.divineClass] || divineGearDefinitions.ranger;
    makeDirectionalParticles(x, y, definition.primary, lightweight ? 2 : 7, 155, angle, bullet.divineClass === "mage" ? 1.8 : .72, bullet.divineClass === "mage" ? "glyph" : "spark");
    if (!lightweight) game.shockwaves.push({ x, y, radius: 2, maxRadius: bullet.divineClass === "melee" ? 46 : 31, life: .24, color: definition.primary });
  }
}

function damageUltimateArea(x, y, radius, normalMultiplier, bossMultiplier, knockback = 0) {
  for (const enemy of game.enemies) {
    if (enemy.dead) continue;
    const distance = Math.hypot(enemy.x - x, enemy.y - y);
    if (distance > radius + enemy.size) continue;
    game.ultimateDamageActive = true;
    damageEnemy(enemy, game.player.damage * (enemy.type === "boss" ? bossMultiplier : normalMultiplier) * (1 + game.player.pulseBonus), false, true);
    game.ultimateDamageActive = false;
    if (knockback > 0 && !enemy.dead) {
      const angle = Math.atan2(enemy.y - y, enemy.x - x);
      enemy.x += Math.cos(angle) * (enemy.type === "boss" ? knockback * .3 : knockback);
      enemy.y += Math.sin(angle) * (enemy.type === "boss" ? knockback * .3 : knockback);
      enemy.slowTimer = Math.max(enemy.slowTimer, 2.8);
    }
  }
}

function detonateAirstrike(strike) {
  if (strike.exploded) return;
  strike.exploded = true;
  strike.life = .7;
  const type = game.ultimate?.type;
  const radius = type === "railSalvo" ? 138 : type === "swarmProtocol" ? 82 : 112;
  damageUltimateArea(strike.x, strike.y, radius, type === "railSalvo" ? 7.1 : 6.1, type === "railSalvo" ? 3.8 : 3.2, 38);
  const color = type === "antibodyRain" ? "#72ffd0" : type === "marsBarrage" ? "#ff8350" : type === "auroraSpears" ? "#bdefff" : game.player.combatClass.color;
  const terrainIntensity = type === "railSalvo" || type === "marsBarrage" ? .88 : .62;
  if (game.performance.quality > .62 || Math.random() < .52) createTerrainDeformation(strike.x, strike.y, radius * .72, { source: "barrage", intensity: terrainIntensity, life: 28, color, cinematic: !game.cinematicImpact });
  game.shockwaves.push({ x: strike.x, y: strike.y, radius: 8, maxRadius: radius + 24, life: .64, color, lineWidth: 6, ellipse: .7 });
  makeParticles(strike.x, strike.y, color, LOW_POWER_DEVICE ? 12 : 28, 320);
  makeParticles(strike.x, strike.y, type === "antibodyRain" ? "#effff9" : type === "swordRain" ? "#efffea" : "#ffdb7a", LOW_POWER_DEVICE ? 7 : 16, 245);
  if (type === "auroraSpears") for (const enemy of game.enemies) if (Math.hypot(enemy.x - strike.x, enemy.y - strike.y) < radius) enemy.slowTimer = Math.max(enemy.slowTimer, 3.5);
  game.shake = Math.max(game.shake, type === "railSalvo" || type === "marsBarrage" ? 17 : 11);
  tone(88, .09, "sawtooth", .035, .55);
}

function activatePulse() {
  if (mode !== "playing" || paused || game.pulseTimer > 0) return;
  game.pulseTimer = game.pulseMax;
  const player = game.player;
  const type = player.combatClass.ultimateType;
  const presentation = getUltimatePresentationProfile(game.scene.id, player.combatClass.id);
  game.ultimatePresentation = { ...presentation, time: 1.7, maxTime: 1.7, rendered: false, stage: "cutIn" };
  game.performance.ultimatePeakRenderMs = 0;
  const impactTypes = new Set(["breach", "avalanche", "deconRush", "faultline", "moonQuake", "heavenBlade"]);
  const fieldTypes = new Set(["teslaStorm", "blizzard", "sterilePurge", "solarCore", "gravityCollapse", "thunderTribulation"]);
  const subtitles = {
    breach: "动力外骨骼超载 · 三段破阵", droneBarrage: "四机编队升空 · 交叉封锁尸潮", teslaStorm: "城市电网重启 · 高压节点连锁",
    avalanche: "冰镐震裂冻土 · 雪崩正面推进", auroraSpears: "极光定位完成 · 冰矛覆盖全场", blizzard: "低温设备满载 · 暴风眼形成",
    deconRush: "防爆盾推进 · 高压消杀走廊", antibodyRain: "医疗无人机编队 · 抗体精准投送", sterilePurge: "裂解试剂雾化 · 病区全面净化",
    galaxyOverdrive: "星系球自由收缩 · 潮汐轨道全速运转", railSalvo: "主炮阵列充能 · 贯穿射界开放", swarmProtocol: "无人机全舱释放 · 自主猎杀协议",
    faultline: "热能战斧过载 · 熔岩裂谷撕开", marsBarrage: "殖民地炮群响应 · 饱和火力覆盖", solarCore: "磁约束解除 · 等离子核心临界",
    moonQuake: "重力锤蓄满 · 月壤冲击环扩散", lunarSupport: "环月卫星响应 · 光矛坐标锁定", gravityCollapse: "引力透镜展开 · 区域质量坍缩",
    heavenBlade: "法天象地 · 镇岳剑势落成", swordRain: "剑开天门 · 万锋听令", thunderTribulation: "九霄云门洞开 · 雷劫锁定群敌",
  };
  if (type === "galaxyOverdrive") {
    game.ultimate = { type, family: "orbit", variant: player.combatClass.fx, x: player.x, y: player.y, time: 4.5, maxTime: 4.5 };
    createTerrainDeformation(player.x, player.y, 170, { source: "ultimate", intensity: 1.12, life: 42, color: player.combatClass.color });
    tone(86, .42, "sine", .07, 3.2);
  } else if (impactTypes.has(type)) {
    const target = game.enemies.find((enemy) => enemy.type === "boss" && !enemy.dead)
      || game.enemies.filter((enemy) => !enemy.dead).sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0];
    const distance = target ? Math.min(260, Math.hypot(target.x - player.x, target.y - player.y)) : 120;
    const angle = target ? Math.atan2(target.y - player.y, target.x - player.x) : player.aimAngle;
    game.ultimate = { type, family: "impact", variant: player.combatClass.fx, angle, x: player.x + Math.cos(angle) * distance, y: player.y + Math.sin(angle) * distance, time: 2.15, maxTime: 2.15, triggered: false };
    tone(120, .28, "sawtooth", .06, 1.8);
  } else if (fieldTypes.has(type)) {
    game.ultimate = { type, family: "field", variant: player.combatClass.fx, x: player.x, y: player.y, time: 2.8, maxTime: 2.8, triggered: false };
    tone(330, .38, "sine", .06, 2.2);
  } else {
    const enemies = game.enemies.filter((enemy) => !enemy.dead).sort((a, b) => b.maxHp - a.maxHp);
    const strikeCount = LOW_POWER_DEVICE
      ? (type === "swordRain" || type === "swarmProtocol" ? 9 : 7)
      : (type === "swordRain" || type === "swarmProtocol" ? 16 : 12);
    const targets = Array.from({ length: strikeCount }, (_, index) => {
      const enemy = enemies[index % Math.max(1, enemies.length)];
      const angle = index / strikeCount * Math.PI * 2;
      return {
        x: enemy ? enemy.x + rand(-38, 38) : player.x + Math.cos(angle) * rand(110, 300),
        y: enemy ? enemy.y + rand(-38, 38) : player.y + Math.sin(angle) * rand(110, 300),
        delay: .48 + index * .095,
        exploded: false,
        life: 0,
      };
    });
    game.airstrikes = targets;
    game.ultimate = { type, family: "barrage", variant: player.combatClass.fx, x: player.x, y: player.y, time: 3.1, maxTime: 3.1 };
    tone(155, .22, "square", .045, 1.5);
  }
  game.banner = { text: player.combatClass.ultimateName, sub: subtitles[type] || "终极系统已启动", time: 2.65 };
  game.shake = Math.max(game.shake, 7);
  game.flash = .18;
  vibrateFeedback([45, 35, 80]);
  if (game.tutorial?.active && game.tutorial.step === "ultimate") {
    if (game.showcase) {
      game.tutorial.step = "bossPending";
      showTutorialCard({ step: 3, total: 5, section: "巅峰战力演练", icon: "MAX", title: "终极火力已释放", description: "地形冲击和终极技能正在清场。训练首领即将落地，准备观察 BOSS 血条、AOE 红区与地图破坏反馈。", action: "首领降临中…", waiting: true, combat: true, locked: true });
      setTimeout(beginShowcaseBossPhase, 850);
    } else {
      game.tutorial.active = false;
      completeTutorial(true);
    }
  }
}

function gainXp(amount) {
  const player = game.player;
  player.xp += amount;
  let levelsGained = 0;
  while (player.xp >= player.xpNeeded) {
    player.xp -= player.xpNeeded;
    player.level += 1;
    player.xpNeeded = Math.round(34 + player.level * 18 + player.level ** 1.32);
    game.pendingLevels += 1;
    levelsGained += 1;
  }
  if (levelsGained > 0) {
    game.pulseTimer = 0;
    game.flash = Math.max(game.flash, .34);
    addFloater(player.x, player.y - 62, `突破 LV.${player.level}`, "#e5fff2", 14);
    addFloater(player.x, player.y - 39, "大招立即就绪 · 寻找血包恢复生命", "#72ffb8", 10);
    game.shockwaves.push({ x: player.x, y: player.y, radius: 8, maxRadius: 88, life: .72, color: "#78ffd0" });
    game.shockwaves.push({ x: player.x, y: player.y, radius: 18, maxRadius: 54, life: .48, color: "#ffffff" });
    makeDirectionalParticles(player.x, player.y + 18, "#72ffb8", 24, 155, -Math.PI / 2, 1.15, "spark");
    tone(440, .16, "sine", .04, 1.7);
    setTimeout(() => tone(660, .2, "sine", .035, 1.45), 90);
  }
  if (game.pendingLevels > 0 && !paused && !game.victorySequence) showUpgradeChoices();
}

function showUpgradeChoices() {
  paused = true;
  ui.tutorial.classList.add("tutorial-suspended");
  ui.upgrade.classList.remove("hidden");
  const available = upgradeDefinitions.filter((entry) =>
    (!entry.cultivationOnly || game.scene.endless)
    && (!entry.classes || entry.classes.includes(game.player.combatClass.id))
    && (game.scene.endless || (game.player.upgrades[entry.id] || 0) < entry.max));
  const group = getSceneSkillGroup();
  const derivedGroup = getDerivedSkillGroup();
  const pathIds = [...(group ? [group.core, group.link, group.aux] : []), ...(derivedGroup ? [derivedGroup.core, derivedGroup.link, derivedGroup.aux] : [])];
  const classPath = available.filter((entry) => entry.classes);
  const cultivationPath = available.filter((entry) => entry.cultivationOnly).sort(() => Math.random() - 0.5);
  const commonPath = available.filter((entry) => !entry.classes && !entry.cultivationOnly).sort(() => Math.random() - 0.5);
  const primaryPriority = !group ? []
    : game.player.upgrades[group.core] ? (game.player.upgrades[group.link] ? [group.core, group.link, group.aux] : [group.link, group.core, group.aux])
    : [group.core, group.aux, group.link];
  const derivedPriority = !derivedGroup ? []
    : game.player.upgrades[derivedGroup.core] ? (game.player.upgrades[derivedGroup.link] ? [derivedGroup.core, derivedGroup.link, derivedGroup.aux] : [derivedGroup.link, derivedGroup.core, derivedGroup.aux])
    : [derivedGroup.core, derivedGroup.aux, derivedGroup.link];
  const selectedPriority = game.player.branchFocus === "derived" ? derivedPriority : primaryPriority;
  const alternatePriority = game.player.branchFocus === "derived" ? primaryPriority : derivedPriority;
  const pathChoice = selectedPriority.map((id) => available.find((entry) => entry.id === id)).find(Boolean);
  const alternateChoice = alternatePriority.map((id) => available.find((entry) => entry.id === id)).find(Boolean);
  const shuffled = [];
  if (pathChoice) shuffled.push(pathChoice);
  if (!game.player.branchFocus && alternateChoice && !shuffled.includes(alternateChoice)) shuffled.push(alternateChoice);
  if (game.scene.endless) {
    const cultivationChoice = cultivationPath.find((entry) => !shuffled.includes(entry));
    if (cultivationChoice) shuffled.push(cultivationChoice);
  } else {
    const classChoice = classPath.sort(() => Math.random() - 0.5).find((entry) => !shuffled.includes(entry));
    if (classChoice) shuffled.push(classChoice);
  }
  const secondaryPool = [...commonPath, ...cultivationPath, ...classPath].filter((entry) => !shuffled.includes(entry));
  for (const entry of secondaryPool) {
    if (shuffled.length >= 3) break;
    shuffled.push(entry);
  }
  ui.choices.innerHTML = "";

  for (const definition of shuffled) {
    const current = game.player.upgrades[definition.id] || 0;
    const presentation = getUpgradePresentation(definition);
    const visiblePips = Math.min(5, definition.max);
    const nextRank = current + 1;
    const button = document.createElement("button");
    button.className = "upgrade-card";
    if (pathIds.includes(definition.id)) button.dataset.pathSkill = "true";
    button.innerHTML = `
      <span class="upgrade-icon">${definition.icon}</span>
      <span>
        <h3>${presentation.name}</h3>
        <p>${presentation.description}</p>
        <span class="upgrade-level">${Array.from({ length: visiblePips }, (_, index) => `<i class="${index < Math.min(nextRank, visiblePips) ? "on" : ""}"></i>`).join("")}${game.scene.endless ? `<em>第 ${nextRank} 重</em>` : ""}</span>
      </span>`;
    button.addEventListener("click", () => chooseUpgrade(definition), { once: true });
    ui.choices.append(button);
  }
}

function chooseUpgrade(definition) {
  const player = game.player;
  const beforeStats = captureUpgradeStats(player);
  const synergyBefore = player.activeSynergy?.synergy || null;
  const nextRank = (player.upgrades[definition.id] || 0) + 1;
  player.upgrades[definition.id] = nextRank;
  const primary = getSceneSkillGroup();
  const derived = getDerivedSkillGroup();
  if (!player.branchFocus && definition.id === primary?.core) player.branchFocus = "primary";
  if (!player.branchFocus && definition.id === derived?.core) player.branchFocus = "derived";
  if (game.scene.endless && nextRank > definition.max && !definition.cultivationOnly) applyEndlessOverflow(definition.id, player);
  else definition.apply(player);
  activateHiddenSkillSynergy(player);
  const synergyAfter = player.activeSynergy?.synergy || null;
  createUpgradeFeedback(definition, nextRank, beforeStats, captureUpgradeStats(player), synergyAfter !== synergyBefore ? synergyAfter : null);
  game.pendingLevels -= 1;
  if (game.pendingLevels > 0) showUpgradeChoices();
  else {
    ui.upgrade.classList.add("hidden");
    paused = false;
    ui.tutorial.classList.remove("tutorial-suspended");
  }
}

function activateHiddenSkillSynergy(player) {
  const group = getSceneSkillGroup();
  const derived = getDerivedSkillGroup();
  if (derived && player.upgrades[derived.core] && player.upgrades[derived.link] && !player.synergies[derived.synergy]) {
    player.synergies[derived.synergy] = true;
    player.activeSynergy = derived;
    player.derivedStyle = derived.style;
    player.derivedAttackCount = 0;
    player.derivedCharge = 0;
    if (derived.style === "bladeWave") {
      player.damage *= 1.18; player.fireInterval *= 1.16; player.projectileLife *= 1.25; player.pierce += 2;
    } else if (derived.style === "assassin") {
      player.damage *= 1.22; player.critChance += .16; player.moveSpeed *= 1.08; player.projectileLife *= .72;
    } else {
      player.damage *= 1.12; player.explosionChance = Math.min(.9, player.explosionChance + .22); player.explosionRadius += 24;
    }
    game.banner = { text: derived.synergy, sub: "隐藏衍生职业已觉醒", time: 2.5 };
    game.flash = Math.max(game.flash, .38);
    game.shockwaves.push({ x: player.x, y: player.y, radius: 8, maxRadius: 128, life: .9, color: derived.color });
    makeParticles(player.x, player.y - 10, derived.color, 28, 205);
    tone(360, .14, "sine", .05, 1.8);
    return;
  }
  if (!group || !player.upgrades[group.core] || !player.upgrades[group.link] || player.synergies[group.synergy]) return;
  player.synergies[group.synergy] = true;
  player.activeSynergy = group;
  if (player.combatClass.id === "melee") {
    player.damage *= 1.12;
    player.explosionRadius += 16;
  } else if (player.combatClass.id === "ranger") {
    player.fireInterval = Math.max(.13, player.fireInterval * .78);
    player.pierce += 2;
    player.damage *= 1.08;
  } else {
    player.explosionChance = Math.min(.86, player.explosionChance + .2);
    player.explosionRadius += 20;
    player.slowChance = Math.min(.9, player.slowChance + .12);
  }
  game.banner = { text: group.synergy, sub: "技能共鸣已发生质变", time: 2.2 };
  game.flash = Math.max(game.flash, .34);
  game.shockwaves.push({ x: player.x, y: player.y, radius: 8, maxRadius: 108, life: .82, color: group.color });
  makeParticles(player.x, player.y - 10, group.color, 24, 190);
  tone(330, .12, "sine", .045, 1.7);
  setTimeout(() => tone(660, .18, "triangle", .04, 1.45), 90);
}

function applyEndlessOverflow(id, player) {
  if (["power", "multi", "pierce", "bladeReach", "hunter", "arcane"].includes(id)) player.damage *= 1.1;
  else if (id === "haste") player.fireInterval = Math.max(.12, player.fireInterval * .96);
  else if (id === "grenade") { player.explosionChance = Math.min(.85, player.explosionChance + .035); player.explosionRadius += 5; }
  else if (id === "frost") { player.slowChance = Math.min(.9, player.slowChance + .04); player.damage *= 1.035; }
  else if (id === "crit") { player.critChance = Math.min(.82, player.critChance + .025); player.damage *= 1.025; }
  else if (id === "repair") { game.maxHealth += 24; game.health = Math.min(game.maxHealth, game.health + 38); }
}

function updateEffects(dt) {
  game.rangerFinisherCooldown = Math.max(0, game.rangerFinisherCooldown - dt);
  if (game.ultimatePresentation) {
    game.ultimatePresentation.time -= dt;
    const progress = 1 - Math.max(0, game.ultimatePresentation.time) / game.ultimatePresentation.maxTime;
    game.ultimatePresentation.stage = progress < .22 ? "cutIn" : progress < .68 ? "release" : "aftermath";
    if (game.ultimatePresentation.time <= 0) game.ultimatePresentation = null;
  }
  if (game.rangerFinisher) {
    game.rangerFinisher.time -= dt;
    if (game.rangerFinisher.time <= 0) game.rangerFinisher = null;
  }
  if (game.ultimate) {
    game.ultimate.time -= dt;
    const ultimate = game.ultimate;
    if (ultimate.family === "orbit") { ultimate.x = game.player.x; ultimate.y = game.player.y; }
    const ultimateColor = getEquippedSkin().primary;
    if (ultimate.family === "impact" && !ultimate.triggered && ultimate.time <= 1.05) {
      ultimate.triggered = true;
      const radius = 215;
      damageUltimateArea(ultimate.x, ultimate.y, radius, 8.5, 4.35, 82);
      createTerrainDeformation(ultimate.x, ultimate.y, radius, { source: "ultimate", intensity: 1.35, life: 58, color: ultimateColor });
      makeParticles(ultimate.x, ultimate.y, ultimateColor, LOW_POWER_DEVICE ? 22 : 54, 410);
      game.shake = 24;
      tone(72, .22, "sawtooth", .07, .42);
    }
    if (ultimate.family === "field" && !ultimate.triggered && ultimate.time <= 1.45) {
      ultimate.triggered = true;
      damageUltimateArea(ultimate.x, ultimate.y, 420, 7.25, 3.85, 58);
      createTerrainDeformation(ultimate.x, ultimate.y, 285, { source: "ultimate", intensity: 1.28, life: 54, color: ultimateColor });
      for (const radius of [190, 320, 455]) game.shockwaves.push({ x: ultimate.x, y: ultimate.y, radius: 18, maxRadius: radius, life: 1.05, maxLife: 1.05, color: ultimateColor, lineWidth: 7, ellipse: .72 });
      makeParticles(ultimate.x, ultimate.y, ultimateColor, LOW_POWER_DEVICE ? 26 : 58, 430);
      if (ultimate.type === "thunderTribulation" || ultimate.type === "teslaStorm") {
        const lightningLimit = LOW_POWER_DEVICE ? 5 : 10;
        let lightningCount = 0;
        for (const enemy of game.enemies) {
          if (enemy.dead) continue;
          game.lightnings.push({ x: enemy.x, y: enemy.y, life: .45, maxLife: .45, seed: rand(0, 99) });
          lightningCount += 1;
          if (lightningCount >= lightningLimit) break;
        }
      }
      game.shake = 16;
      tone(92, .42, "sine", .075, 3.4);
    }
    if (ultimate.family === "barrage") {
      for (const strike of game.airstrikes) {
        if (!strike.exploded) {
          strike.delay -= dt;
          if (strike.delay <= 0) detonateAirstrike(strike);
        } else strike.life -= dt;
      }
      retainInPlace(game.airstrikes, keepAirstrike);
    }
    if (ultimate.time <= 0 && (ultimate.family !== "barrage" || game.airstrikes.length === 0)) game.ultimate = null;
  }
  for (const particle of game.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += (particle.gravity || 0) * dt;
    particle.rotation = (particle.rotation || 0) + (particle.spin || 0) * dt;
    particle.vx *= 0.96;
    particle.vy *= 0.96;
    particle.life -= dt;
  }
  for (const floater of game.floaters) {
    floater.y -= 31 * dt;
    floater.life -= dt;
  }
  for (const wave of game.shockwaves) {
    wave.life -= dt;
    wave.radius += (wave.maxRadius - wave.radius) * Math.min(1, dt * 9);
  }
  for (const corpse of game.corpses) corpse.life -= dt;
  for (const lightning of game.lightnings) lightning.life -= dt;
  for (const burst of game.impactBursts) {
    if (burst.targetId != null) {
      const target = game.enemies.find((enemy) => enemy.id === burst.targetId && !enemy.dead);
      if (target) { burst.x = target.x + burst.offsetX; burst.y = target.y + burst.offsetY; }
    }
    burst.life -= dt;
  }
  for (const mark of game.groundMarks) mark.life -= dt;
  for (const scar of game.bossScars) { scar.life -= dt; scar.age = (scar.age || 0) + dt; }
  for (const bridge of game.bossAttackBridges) bridge.life -= dt;
  if (game.cinematicImpact) {
    game.cinematicImpact.time -= dt;
    if (game.cinematicImpact.time <= 0) game.cinematicImpact = null;
  }
  retainInPlace(game.particles, keepAlive);
  retainInPlace(game.floaters, keepAlive);
  retainInPlace(game.shockwaves, keepAlive);
  retainInPlace(game.corpses, keepAlive);
  retainInPlace(game.lightnings, keepAlive);
  retainInPlace(game.impactBursts, keepAlive);
  retainInPlace(game.groundMarks, keepAlive);
  retainInPlace(game.bossScars, keepAlive);
  retainInPlace(game.bossAttackBridges, keepAlive);
  const particleLimit = getDynamicEffectLimit("particles");
  const burstLimit = getDynamicEffectLimit("bursts");
  const shockwaveLimit = getDynamicEffectLimit("shockwaves");
  if (game.particles.length > particleLimit) game.particles.splice(0, game.particles.length - particleLimit);
  if (game.impactBursts.length > burstLimit) game.impactBursts.splice(0, game.impactBursts.length - burstLimit);
  if (game.shockwaves.length > shockwaveLimit) game.shockwaves.splice(0, game.shockwaves.length - shockwaveLimit);
}

function makeParticles(x, y, color, count, speed) {
  const quality = game?.performance?.quality || 1;
  const allowed = Math.max(0, Math.min(Math.ceil(count * quality), getDynamicEffectLimit("particles") - game.particles.length));
  for (let i = 0; i < allowed; i += 1) {
    const angle = rand(0, Math.PI * 2);
    const velocity = rand(speed * 0.25, speed);
    game.particles.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      color,
      size: rand(1.2, 3.7),
      life: rand(0.18, 0.48),
      maxLife: 0.48,
    });
  }
}

function makeDirectionalParticles(x, y, color, count, speed, angle, spread = .9, shape = "spark") {
  const quality = game?.performance?.quality || 1;
  const allowed = Math.max(0, Math.min(Math.ceil(count * quality), getDynamicEffectLimit("particles") - game.particles.length));
  for (let i = 0; i < allowed; i += 1) {
    const particleAngle = angle + rand(-spread, spread);
    const velocity = rand(speed * .38, speed);
    game.particles.push({
      x,
      y,
      vx: Math.cos(particleAngle) * velocity,
      vy: Math.sin(particleAngle) * velocity,
      color,
      size: rand(1.4, shape === "shard" ? 4.8 : 3.4),
      shape,
      rotation: particleAngle,
      spin: rand(-9, 9),
      gravity: shape === "chip" || shape === "shard" ? 72 : 18,
      life: rand(.2, .44),
      maxLife: .44,
    });
  }
}

function addFloater(x, y, text, color, size) {
  const floaterLimit = getDynamicEffectLimit("floaters");
  if (game.floaters.length >= floaterLimit) game.floaters.splice(0, game.floaters.length - floaterLimit + 1);
  game.floaters.push({ x, y, text, color, size, life: 0.58 });
}

function syncHud() {
  if (!game) return;
  const player = game.player;
  const remaining = game.scene.endless ? game.elapsed : Math.max(0, TOTAL_WAVES * game.waveSeconds - game.elapsed);
  ui.mission.textContent = game.scene.endless ? `${game.scene.shortName} · 击杀 ${game.kills}` : `${game.scene.shortName} ${String(game.missionLevel).padStart(2, "0")} · 击杀 ${Math.min(game.kills, game.missionTarget)}/${game.missionTarget}`;
  ui.defenseLabel.textContent = "角色生命";
  ui.wave.textContent = game.scene.endless ? `${game.wave} / ∞` : `${game.wave} / ${TOTAL_WAVES}`;
  ui.timer.textContent = formatTime(remaining);
  ui.timer.previousElementSibling.textContent = game.scene.endless ? "本次修行" : "本轮结束";
  ui.livesText.classList.toggle("hidden", !game.scene.endless);
  ui.livesText.textContent = `命数 ${"♥".repeat(Math.max(0, game.lives))}${"♡".repeat(Math.max(0, 3 - game.lives))}`;
  ui.runCoins.textContent = game.coins;
  ui.healthFill.style.width = `${Math.max(0, game.health / game.maxHealth) * 100}%`;
  ui.healthText.textContent = `${Math.ceil(game.health)}/${game.maxHealth}`;
  ui.level.textContent = game.scene.endless ? getRealmName(player.level) : `LV.${player.level}`;
  ui.xpFill.style.width = `${Math.min(100, player.xp / player.xpNeeded * 100)}%`;
  ui.xpText.textContent = `${Math.floor(player.xp)}/${player.xpNeeded}`;
  ui.combo.classList.toggle("hidden", game.combo < 5);
  ui.comboText.textContent = game.combo;

  const bossAlive = game.boss && !game.boss.dead;
  ui.bossHud.classList.toggle("hidden", !bossAlive);
  if (bossAlive) ui.bossFill.style.width = `${Math.max(0, game.boss.hp / game.boss.maxHp) * 100}%`;

  const ratio = game.pulseTimer / game.pulseMax;
  ui.pulse.disabled = game.pulseTimer > 0;
  ui.pulse.classList.toggle("ready", game.pulseTimer <= 0);
  ui.pulseCooldown.style.height = `${ratio * 100}%`;
  ui.pulseHint.textContent = game.pulseTimer > 0 ? `${game.pulseTimer.toFixed(1)} 秒` : "点击 / SPACE";
  if (game.showcase) {
    ui.mission.textContent = game.boss && !game.boss.dead ? "巅峰演练 · 击破终焉暴君" : "巅峰演练 · 熟悉满级战力";
    ui.wave.textContent = "MAX";
    ui.timer.textContent = "训练中";
    ui.timer.previousElementSibling.textContent = "临时满配";
    ui.level.textContent = "LV.MAX";
    ui.xpFill.style.width = "100%";
    ui.xpText.textContent = "正式局重置";
  }
}

function togglePause(force) {
  if (mode !== "playing" || !ui.upgrade.classList.contains("hidden")) return;
  manuallyPaused = typeof force === "boolean" ? force : !manuallyPaused;
  paused = manuallyPaused;
  ui.pauseOverlay.classList.toggle("hidden", !manuallyPaused);
  ui.pause.textContent = manuallyPaused ? "▶" : "Ⅱ";
}

function renderMeta() {
  const totalCleared = Object.values(meta.progress).reduce((sum, value) => sum + value, 0);
  const unlockedCount = scenes.filter((_, index) => isSceneUnlocked(index)).length;
  ui.clearedLevels.textContent = totalCleared;
  const accountLevel = Math.max(1, 1 + Math.floor(totalCleared / 2));
  ui.wins.textContent = accountLevel;
  ui.bankCoins.textContent = ADMIN_MODE ? "∞" : meta.coins;
  ui.unlockedScenes.textContent = `${unlockedCount}/${scenes.length}`;
  ui.accountLevel.textContent = `LV.${accountLevel}`;
  ui.accountTitle.textContent = accountLevel >= 30 ? "多元防线统帅" : accountLevel >= 18 ? "跨界先锋" : accountLevel >= 8 ? "资深守卫者" : "新晋守卫者";
  ui.accountProgress.style.width = `${(totalCleared % 2) * 50 + 18}%`;
  ui.metaUpgrades.innerHTML = "";

  for (const definition of metaDefinitions) {
    const level = meta.upgrades[definition.id];
    const maxed = level >= definition.costs.length;
    const cost = maxed ? null : definition.costs[level];
    const card = document.createElement("div");
    card.className = "meta-card";
    card.innerHTML = `
      <span class="meta-icon">${definition.icon}</span>
      <span class="meta-copy">
        <b>${definition.name}</b>
        <small>${definition.detail}</small>
        <span class="level-pips">${Array.from({ length: definition.costs.length }, (_, index) => `<i class="${index < level ? "on" : ""}"></i>`).join("")}</span>
      </span>
      <button class="buy-button" ${maxed ? "disabled" : ""}>${maxed ? "已满级" : `◆ ${cost}`}</button>`;
    const button = card.querySelector("button");
    button.addEventListener("click", () => buyMetaUpgrade(definition));
    ui.metaUpgrades.append(card);
  }
}

function formatSupplyCost(value) {
  if (value >= 1e12) return `${(value / 1e12).toFixed(1)}万亿`;
  if (value >= 1e8) return `${(value / 1e8).toFixed(1)}亿`;
  if (value >= 1e4) return `${(value / 1e4).toFixed(1)}万`;
  return String(value);
}

function canAffordSupply(cost) {
  return ADMIN_MODE || meta.coins >= cost;
}

function spendSupply(cost) {
  if (ADMIN_MODE) return true;
  if (meta.coins < cost) return false;
  meta.coins -= cost;
  return true;
}

function grantDivineGearUnlock(classId = selectedRunClass) {
  const state = getDivineGearState(classId);
  const definition = divineGearDefinitions[classId];
  state.unlocked = true;
  state.level = Math.max(1, state.level || 1);
  saveMeta();
  const resultButton = document.querySelector("#resultDivineUnlock");
  if (resultButton) { resultButton.disabled = true; resultButton.textContent = "已永久解锁"; }
  showToast(`${definition.name}已永久解锁 · 可无限强化`);
}

function unlockDivineGearWithAd(classId = selectedRunClass, force = false, source = "manual") {
  const state = getDivineGearState(classId);
  const definition = divineGearDefinitions[classId];
  if (state.unlocked) return;
  if (!force && state.trialRuns < 2) {
    showToast(`还需完成 ${2 - state.trialRuns} 局神装体验`);
    return;
  }
  openAdDemo(() => {
    grantDivineGearUnlock(classId);
    renderHome();
  }, false, {
    title: source === "stage2" ? "第二关奖励 · 永久解锁" : "永久解锁神器",
    icon: definition.icon,
    headline: definition.name,
    detail: "完整观看后永久拥有；后续可使用补给币无限升阶",
    claimLabel: "永久解锁神器",
  });
}

function upgradeDivineGear(classId = selectedRunClass) {
  const state = getDivineGearState(classId);
  if (!state.unlocked) return;
  const cost = getDivineGearUpgradeCost(state.level);
  if (!canAffordSupply(cost)) {
    showToast(`神装强化还差 ${formatSupplyCost(cost - meta.coins)} 补给币`);
    return;
  }
  const before = getCombatPower(classId);
  spendSupply(cost);
  state.level += 1;
  saveMeta();
  renderHome();
  showToast(`${divineGearDefinitions[classId].name}升至 ${state.level} 阶 · 战力 +${getCombatPower(classId) - before}`);
  tone(720, .22, "triangle", .055, 1.7);
}

function renderDivineGearCard() {
  if (!ui.divineGearCard) return;
  const classId = selectedRunClass;
  const definition = divineGearDefinitions[classId];
  const state = getDivineGearState(classId);
  const level = Math.max(1, state.level || 1);
  const stats = getDivineGearStats(level);
  const combatStats = getDivineGearCombatStats(level, selectedSceneIndex);
  const syncNote = combatStats.synchronization < 1 ? `当前第 ${selectedSceneIndex + 1} 章同步率 ${Math.round(combatStats.synchronization * 100)}%，建议立即升阶。` : `当前章节同步率 100%。`;
  if (state.unlocked) {
    const cost = getDivineGearUpgradeCost(level);
    ui.divineGearCard.className = "divine-gear-card unlocked";
    ui.divineGearCard.innerHTML = `<span class="divine-gear-icon">${definition.icon}</span><span class="divine-gear-copy"><small>已永久解锁 · 无限成长神装</small><b>${definition.name} · ${level} 阶</b><p>伤害 +${Math.round(stats.damage * 100)}% · 生命 +${stats.health} · 暴击 +${(stats.crit * 100).toFixed(1)}%<br>推荐支撑至第 ${stats.supportedChapter} 章；${syncNote}</p></span><button>强化<br><small>${ADMIN_MODE ? "管理员免费" : `◆${formatSupplyCost(cost)}`}</small></button>`;
    ui.divineGearCard.querySelector("button").addEventListener("click", () => upgradeDivineGear(classId));
  } else {
    const ready = state.trialRuns >= 2;
    const trialStats = getDivineTrialStats(selectedSceneIndex, selectedLevel);
    ui.divineGearCard.className = `divine-gear-card trial${ready ? " ready" : ""}`;
    ui.divineGearCard.innerHTML = `<span class="divine-gear-icon">${definition.icon}</span><span class="divine-gear-copy"><small>战略无人机限时投送 · 每局继续推送</small><b>${definition.name}</b><p>本章体验：伤害 +${Math.round(trialStats.damage * 100)}% · 生命 +${trialStats.health}<br>试玩进度 ${Math.min(2, state.trialRuns)}/2，${ready ? "观看广告即可永久解锁" : `再完成 ${2 - state.trialRuns} 局体验`}</p></span><button ${ready ? "" : "disabled"}>${ready ? "▶ 永久解锁" : `${state.trialRuns}/2`}</button>`;
    ui.divineGearCard.querySelector("button").addEventListener("click", () => unlockDivineGearWithAd(classId));
  }
}

function renderPetRoster() {
  if (!ui.petRoster) return;
  refreshPetProgression();
  const owned = new Set(meta.pet.owned);
  ui.petRoster.innerHTML = petDefinitions.map((pet) => {
    const unlocked = owned.has(pet.id);
    const lockCopy = !meta.pet.unlocked ? "通关第三章后开放" : pet.id === "emberFox" ? "第三章通关赠送" : "前往灵宠试炼解锁";
    return `<button class="pet-card${meta.pet.selected === pet.id ? " active" : ""}${unlocked ? "" : " locked"}" data-pet="${pet.id}" style="--pet-color:${pet.color};--pet-x:${pet.spriteIndex * 50}%"><i class="pet-portrait pet-${pet.id}" aria-hidden="true"></i><b>${unlocked ? pet.name : "？？？"}</b><small>${unlocked ? pet.detail : lockCopy}</small></button>`;
  }).join("");
  ui.petRoster.querySelectorAll(".pet-portrait").forEach((portrait) => { portrait.style.backgroundImage = `url("${getResolvedAssetUrl("./assets/companions-v1.png")}")`; });
  for (const button of ui.petRoster.querySelectorAll(".pet-card")) {
    button.addEventListener("click", () => {
      if (!meta.pet.owned.includes(button.dataset.pet)) {
        showToast(meta.pet.unlocked ? "通关灵宠试炼后可解锁" : "通关第三章后解锁宠物系统并获赠灵狐");
        return;
      }
      meta.pet.selected = button.dataset.pet;
      saveMeta();
      renderPetRoster();
      showToast(`${getSelectedPet().name}已设为随行宠物`);
      tone(610, .1, "triangle", .025, 1.4);
    });
  }
  if (ui.petDungeonShortcut) {
    ui.petDungeonShortcut.querySelector("span").textContent = meta.pet.unlocked ? "每日首次免费 ›" : "第三章通关后开放 ›";
    ui.petDungeonShortcut.onclick = () => openRetentionPanel("petDungeon");
  }
}

function renderArmory() {
  refreshDailyAds();
  const classId = selectedRunClass;
  const classGear = getClassGear(classId);
  const bonuses = getEquippedBonuses(classId);
  const resonance = getGearResonance(classId);
  renderDivineGearCard();
  renderPetRoster();
  ui.gearPowerText.textContent = getCombatPower(classId);
  const bonusLabels = formatBonusSummary(bonuses);
  if (resonance.legendary > 0) bonusLabels.push(`红装共鸣 ${resonance.legendary}/6 · 伤害 +${Math.round(resonance.damage * 100)}%`);
  if (resonance.fullRedSet) bonusLabels.push("满红套装 · 生命/大招额外强化");
  ui.gearBonusList.innerHTML = bonusLabels.length ? bonusLabels.map((label) => `<i>${label}</i>`).join("") : "<i>尚未获得装备加成</i>";
  renderArmoryAvatarPreview();

  ui.equippedGear.innerHTML = gearSlots.map((slot) => {
    const definition = gearDefinitions[slot];
    const item = getGearById(classGear[slot]);
    const rarity = item ? rarityDefinitions[item.rarity] : null;
    return `<button class="gear-slot${item ? " filled" : ""}" data-slot="${slot}" style="--rarity:${rarity?.color || "#59645d"}" ${item ? "" : "disabled"}><span>${definition.icon} ${definition.name.replace(/战术|复合|增幅|相位|回响/, "")}</span><b>${item ? item.name : "未装备"}</b></button>`;
  }).join("");
  for (const slot of ui.equippedGear.querySelectorAll(".gear-slot.filled")) {
    slot.addEventListener("click", () => unequipGearSlot(slot.dataset.slot));
  }

  const classItems = meta.equipment.filter((item) => item.classId === classId);
  ui.inventoryCount.textContent = `${meta.equipment.length} / 60`;
  ui.gearInventory.innerHTML = "";
  if (!classItems.length) {
    ui.gearInventory.innerHTML = '<div class="empty-inventory">该角色还没有专属装备<br>使用这个角色战斗，掉落会自动绑定其职业</div>';
  } else {
    const items = [...classItems].sort((a, b) => rarityDefinitions[b.rarity].multiplier - rarityDefinitions[a.rarity].multiplier || (b.level || 0) - (a.level || 0));
    for (const item of items) {
      const rarity = rarityDefinitions[item.rarity];
      const equipped = classGear[item.slot] === item.id;
      const level = item.level || 0;
      const upgradeCost = getGearUpgradeCost(item);
      const row = document.createElement("div");
      row.className = `gear-item${equipped ? " equipped" : ""}`;
      row.style.setProperty("--rarity", rarity.color);
      row.innerHTML = `<span class="gear-item-icon">${item.icon}</span><span><b>${item.name} ${level ? `+${level}` : ""}</b><small>${formatGearStat(item)} · ${level >= 10 ? "强化已满" : ADMIN_MODE ? "强化 · 管理员免费" : `强化 ◆${upgradeCost}`}</small></span><span class="gear-item-actions"><button ${level >= 10 ? "disabled" : ""}>强化</button><button>${equipped ? "卸下" : "装备"}</button></span>`;
      const [upgradeButton, equipButton] = row.querySelectorAll("button");
      upgradeButton.addEventListener("click", () => upgradeGear(item));
      equipButton.addEventListener("click", () => toggleGear(item));
      ui.gearInventory.append(row);
    }
  }
}

function renderArmoryAvatarPreview() {
  const preview = ui.armoryAvatarPreview;
  if (!preview) return;
  const pctx = preview.getContext("2d");
  const scene = scenes[selectedSceneIndex];
  const combatClass = getSceneClassProfile(scene, selectedRunClass);
  const gradient = pctx.createLinearGradient(0, 0, 0, preview.height);
  gradient.addColorStop(0, scene.colors.mid); gradient.addColorStop(1, scene.colors.top);
  pctx.clearRect(0, 0, preview.width, preview.height); pctx.fillStyle = gradient; pctx.fillRect(0, 0, preview.width, preview.height);
  pctx.strokeStyle = colorAlpha(scene.colors.grid, .12); pctx.lineWidth = 1;
  for (let y = 34; y < preview.height; y += 32) { pctx.beginPath(); pctx.moveTo(0, y); pctx.lineTo(preview.width, y); pctx.stroke(); }
  const sprite = getHeroSprite(scene.id, selectedRunClass);
  if (sprite.complete && sprite.naturalWidth) {
    const width = scene.endless ? 120 : scene.id === "hospital" ? 106 : 92;
    const height = scene.endless ? 160 : scene.id === "hospital" ? 142 : 128;
    pctx.save(); pctx.shadowColor = combatClass.color; pctx.shadowBlur = 18;
    pctx.drawImage(sprite, 0, 0, sprite.naturalWidth, sprite.naturalHeight, 160 - width / 2, 8, width, height); pctx.restore();
  }
  const classGear = getClassGear(selectedRunClass);
  const gear = Object.fromEntries(gearSlots.map((slot) => [slot, getGearById(classGear[slot])]));
  const showGearCosmetics = false;
  const rarityColor = (item) => item ? rarityDefinitions[item.rarity].color : null;
  if (showGearCosmetics) {
  if (showGearCosmetics && gear.armor) {
    const color = rarityColor(gear.armor); const plate = pctx.createLinearGradient(139, 68, 181, 118); plate.addColorStop(0, colorAlpha("#ffffff", .38)); plate.addColorStop(.35, colorAlpha(scene.colors.shot, .44)); plate.addColorStop(1, colorAlpha(scene.colors.dark, .55));
    pctx.fillStyle = plate; pctx.strokeStyle = colorAlpha(scene.colors.shot, .84); pctx.lineWidth = 1.4; pctx.shadowColor = scene.colors.shot; pctx.shadowBlur = 5;
    for (const side of [-1, 1]) { pctx.beginPath(); pctx.moveTo(160 + side * 8, 73); pctx.lineTo(160 + side * 24, 76); pctx.lineTo(160 + side * 28, 85); pctx.lineTo(160 + side * 17, 89); pctx.lineTo(160 + side * 7, 83); pctx.closePath(); pctx.fill(); pctx.stroke(); }
    pctx.beginPath(); pctx.moveTo(148, 79); pctx.lineTo(149, 104); pctx.lineTo(160, 112); pctx.lineTo(171, 104); pctx.lineTo(172, 79); pctx.stroke();
    pctx.strokeStyle = colorAlpha(scene.colors.shot, .62); pctx.beginPath(); pctx.moveTo(152, 92); pctx.lineTo(168, 92); pctx.moveTo(151, 100); pctx.lineTo(169, 100); pctx.stroke(); pctx.shadowBlur = 0;
    if (scene.id === "hospital") { pctx.fillStyle = "#effff9"; pctx.fillRect(158.5, 86, 3, 12); pctx.fillRect(154, 90, 12, 3); }
  }
  if (showGearCosmetics && gear.helmet) {
    const color = rarityColor(gear.helmet); pctx.strokeStyle = color; pctx.fillStyle = colorAlpha(color, .27); pctx.lineWidth = 3; pctx.shadowColor = color; pctx.shadowBlur = 7;
    pctx.beginPath(); pctx.moveTo(141, 54); pctx.quadraticCurveTo(160, 25, 179, 54); pctx.lineTo(175, 63); pctx.quadraticCurveTo(160, 51, 145, 63); pctx.closePath(); pctx.fill(); pctx.stroke();
    pctx.strokeStyle = colorAlpha(scene.colors.shot, .95); pctx.lineWidth = 2; pctx.beginPath(); pctx.moveTo(147, 52); pctx.quadraticCurveTo(160, 60, 173, 52); pctx.stroke();
    if (scene.id === "hospital") { pctx.fillStyle = "#effff9"; pctx.fillRect(158, 34, 4, 14); pctx.fillRect(153, 39, 14, 4); }
    pctx.shadowBlur = 0;
  }
  if (gear.gloves) { const color = rarityColor(gear.gloves); pctx.fillStyle = colorAlpha(color, .66); pctx.strokeStyle = color; pctx.lineWidth = 1.5; for (const x of [129, 191]) { pctx.beginPath(); pctx.roundRect(x - 7, 86, 14, 18, 5); pctx.fill(); pctx.stroke(); pctx.strokeStyle = colorAlpha("#ffffff", .55); for (let y = 91; y < 100; y += 4) { pctx.beginPath(); pctx.moveTo(x - 5, y); pctx.lineTo(x + 5, y); pctx.stroke(); } pctx.strokeStyle = color; } }
  if (gear.boots) { pctx.strokeStyle = colorAlpha(scene.colors.shot, .86); pctx.lineWidth = 2.5; pctx.shadowColor = scene.colors.shot; pctx.shadowBlur = 5; for (const side of [-1, 1]) { pctx.beginPath(); pctx.moveTo(160 + side * 7, 145); pctx.lineTo(160 + side * 20, 146); pctx.lineTo(160 + side * 24, 150); pctx.stroke(); } pctx.shadowBlur = 0; }
  if (gear.relic) { const color = rarityColor(gear.relic); pctx.save(); pctx.translate(216, 76); pctx.fillStyle = colorAlpha(color, .78); pctx.strokeStyle = "#ffffff"; pctx.shadowColor = color; pctx.shadowBlur = 11; if (scene.id === "hospital") { pctx.roundRect(-8, -12, 16, 24, 5); pctx.fill(); pctx.stroke(); pctx.fillStyle = "#effff9"; pctx.fillRect(-2, -7, 4, 14); pctx.fillRect(-6, -3, 12, 4); } else { pctx.beginPath(); pctx.moveTo(0, -12); pctx.lineTo(9, -2); pctx.lineTo(5, 10); pctx.lineTo(-5, 10); pctx.lineTo(-9, -2); pctx.closePath(); pctx.fill(); pctx.stroke(); } pctx.restore(); }
  if (gear.chip) { const color = rarityColor(gear.chip); pctx.fillStyle = "rgba(5,12,15,.84)"; pctx.strokeStyle = color; pctx.lineWidth = 1.5; pctx.roundRect(151, 101, 18, 13, 3); pctx.fill(); pctx.stroke(); pctx.fillStyle = color; for (let x = 154; x <= 164; x += 5) pctx.fillRect(x, 105, 2, 5); }
  }
  ui.wardrobeHeroName.textContent = combatClass.name;
  ui.wardrobeGearSet.textContent = `装备 ${Object.values(classGear).filter(Boolean).length} / ${gearSlots.length}`;
  ui.wardrobeClassSwitch.innerHTML = "";
  for (const entry of classDefinitions) {
    const themedEntry = getSceneClassProfile(scene, entry.id);
    const button = document.createElement("button"); button.className = entry.id === selectedRunClass ? "active" : "";
    button.textContent = themedEntry.short;
    button.addEventListener("click", () => { rememberSceneClass(entry.id); saveMeta(); renderArmory(); renderCommandCenter(); renderCommandSidebar(); });
    ui.wardrobeClassSwitch.append(button);
  }
}

function getGearUpgradeCost(item) {
  const rarity = rarityDefinitions[item.rarity]?.multiplier || 1;
  return Math.round((32 + (item.level || 0) * 24) * rarity);
}

function upgradeGear(item) {
  const level = item.level || 0;
  if (level >= 10) return;
  const cost = getGearUpgradeCost(item);
  if (!canAffordSupply(cost)) { showToast(`强化还差 ${cost - meta.coins} 枚补给币`); return; }
  const beforePower = getCombatPower(item.classId);
  spendSupply(cost);
  item.level = level + 1;
  saveMeta();
  renderHome();
  showToast(`${item.name}强化至 +${item.level} · 战力 +${Math.max(1, getCombatPower(item.classId) - beforePower)}`);
  tone(610, .16, "triangle", .045, 1.8);
}

function toggleGear(item) {
  if (item.classId !== selectedRunClass) { showToast("这件装备属于其他角色"); return; }
  const classGear = getClassGear(item.classId);
  const beforePower = getCombatPower(item.classId);
  const equipping = classGear[item.slot] !== item.id;
  classGear[item.slot] = classGear[item.slot] === item.id ? null : item.id;
  saveMeta();
  renderArmory();
  renderCommandCenter();
  const delta = getCombatPower(item.classId) - beforePower;
  ui.gearPowerSummary.classList.remove("changed");
  requestAnimationFrame(() => ui.gearPowerSummary.classList.add("changed"));
  showToast(equipping ? `${item.name}已装备 · ${formatGearStat(item)} · 战力 +${Math.max(1, delta)}` : `${item.name}已卸下 · 战力 ${delta}`);
  tone(equipping ? 580 : 220, .13, "triangle", .035, equipping ? 1.7 : .75);
}

function unequipGearSlot(slot) {
  const classGear = getClassGear(selectedRunClass);
  const item = getGearById(classGear[slot]);
  if (!item) return;
  classGear[slot] = null;
  saveMeta();
  renderArmory();
  renderCommandCenter();
  showToast(`${item.name}已卸下 · ${formatGearStat(item)} 已移除`);
}

function unequipAllGear() {
  const classGear = getClassGear(selectedRunClass);
  const count = Object.values(classGear).filter(Boolean).length;
  if (!count) {
    showToast("当前没有已穿戴装备");
    return;
  }
  meta.classGear[selectedRunClass] = Object.fromEntries(gearSlots.map((slot) => [slot, null]));
  saveMeta();
  renderArmory();
  renderCommandCenter();
  showToast(`已卸下 ${count} 件装备`);
}

function renderCoinStore() {
  refreshDailyState();
  const packs = [
    { coins: 600, price: "¥6" },
    { coins: 3300, price: "¥30" },
    { coins: 6800, price: "¥60" },
  ];
  ui.coinPacks.innerHTML = "";
  for (const pack of packs) {
    const card = document.createElement("div");
    card.className = "coin-pack";
    card.innerHTML = `<span>◆</span><b>${pack.coins}</b><button>${pack.price} · 测试</button>`;
    card.querySelector("button").addEventListener("click", () => testPurchase(pack));
    ui.coinPacks.append(card);
  }
  const remaining = Math.max(0, 3 - meta.adState.watched);
  ui.freeCoinAdButton.disabled = remaining === 0;
  ui.freeCoinAdButton.querySelector("small").textContent = remaining ? `获得 80 补给币 · 今日剩余 ${remaining} 次` : "今日演示奖励已领完";
}

const dailyTaskDefinitions = [
  { id: "runs", icon: "⚔", name: "完成 1 场战斗", target: 1, reward: "◆40", value: () => meta.daily.runs, grant: () => { meta.coins += 40; } },
  { id: "kills", icon: "◎", name: "击破 80 名敌人", target: 80, reward: "◆60", value: () => meta.daily.kills, grant: () => { meta.coins += 60; } },
  { id: "xp", icon: "✦", name: "拾取 30 枚经验晶体", target: 30, reward: "稀有装备", value: () => meta.daily.xp, grant: () => addRewardGear("rare") },
  { id: "ads", icon: "▶", name: "观看 1 次奖励广告", target: 1, reward: "◆50", value: () => meta.daily.ads, grant: () => { meta.coins += 50; } },
];

function addRewardGear(rarity) {
  const item = createGuaranteedGear(rarity, selectedRunClass);
  if (meta.equipment.length < 60) meta.equipment.push(item);
  else meta.coins += Math.round(rarityDefinitions[rarity].multiplier * 18);
  return item;
}

function dailyCompletionCount() {
  return dailyTaskDefinitions.filter((task) => task.value() >= task.target).length;
}

function renderCommandSidebar() {
  refreshDailyState();
  const complete = dailyCompletionCount();
  const claimable = dailyTaskDefinitions.filter((task) => task.value() >= task.target && !meta.daily.claimed[task.id]).length;
  ui.dailyRailBadge.textContent = `${complete}/4`;
  ui.dailyRailBadge.classList.toggle("ready", claimable > 0);
  ui.dailyRailAlert.textContent = String(Math.max(1, claimable));
  ui.dailyRailAlert.classList.toggle("hidden", claimable <= 0);
  const eventReadyCount = Number(!meta.activities.signIn)
    + Number(!meta.activities.gearAd)
    + Number(!meta.skins.owned.includes("jade_avatar"))
    + Number(!meta.activities.dungeonGift && meta.dungeon.clears > 0);
  const eventReady = eventReadyCount > 0;
  ui.eventRailBadge.textContent = eventReady ? `${eventReadyCount} 项` : "进行中";
  ui.eventRailBadge.classList.toggle("ready", eventReady);
  ui.eventRailAlert.textContent = String(eventReadyCount);
  ui.eventRailAlert.classList.toggle("hidden", !eventReady);
  ui.dungeonRailBadge.textContent = `${meta.dungeon.entries}/3`;
  ui.dungeonRailAlert.textContent = String(meta.dungeon.entries);
  ui.dungeonRailAlert.classList.toggle("hidden", meta.dungeon.entries <= 0);
  if (ui.petDungeonRailBadge) {
    ui.petDungeonRailBadge.textContent = !meta.pet.unlocked ? "第三章" : meta.petDungeon.freeEntries > 0 ? "免费 1 次" : meta.petDungeon.adEntries > 0 ? "广告进入" : "明日刷新";
    ui.petDungeonRailBadge.classList.toggle("ready", meta.pet.unlocked && meta.petDungeon.freeEntries > 0);
    ui.petDungeonRailAlert.textContent = "1";
    ui.petDungeonRailAlert.classList.toggle("hidden", !meta.pet.unlocked || meta.petDungeon.freeEntries <= 0);
  }
  ui.skinRailBadge.textContent = meta.skins.owned.includes("jade_avatar") ? "颜色已领" : "免费颜色";
  ui.skinRailBadge.classList.toggle("ready", !meta.skins.owned.includes("jade_avatar"));
  ui.skinRailAlert.classList.toggle("hidden", meta.skins.owned.includes("jade_avatar"));

  const statusCopy = [
    ["daily", claimable ? `${claimable} 份奖励待领取` : `今日进度 ${complete}/4`],
    ["events", eventReady ? `${eventReadyCount} 项活动可处理` : "今日活动进行中"],
    ["dungeon", meta.dungeon.entries ? `今日剩余 ${meta.dungeon.entries} 次` : "今日次数已用完"],
    ["petDungeon", !meta.pet.unlocked ? "第三章通关后开放" : meta.petDungeon.freeEntries ? "免费机会等待挑战" : "试炼入口已开放"],
    ["skins", meta.skins.owned.includes("jade_avatar") ? "试演终极技能外观" : "免费外观等待解锁"],
  ];
  for (const [panel, copy] of statusCopy) {
    const card = document.querySelector(`[data-retention-panel="${panel}"]`);
    const small = card?.querySelector(".system-card-copy small");
    if (small) small.textContent = copy;
    if (card) card.setAttribute("aria-label", `${card.querySelector(".system-card-copy b")?.textContent || panel}，${copy}`);
  }
}

function retentionItem({ icon, color = "var(--acid)", name, detail, progress, action, label, disabled = false, secondary = false, swatch = null, previewAction = null, selectedPreview = false }) {
  const previewButton = previewAction ? `<button data-skin-preview-action="${previewAction}" class="skin-preview-button ${selectedPreview ? "active" : ""}" aria-pressed="${selectedPreview}">${selectedPreview ? "试演中" : "试演"}</button>` : "";
  return `<article class="retention-item ${selectedPreview ? "preview-selected" : ""}" style="--item-color:${color};--skin-a:${color}">${swatch || `<i>${icon}</i>`}<div class="retention-copy"><b>${name}</b><small>${detail}</small>${progress ? `<div class="retention-progress"><i style="width:${progress}%"></i></div>` : ""}</div><div class="retention-actions">${previewButton}<button data-retention-action="${action}" class="${secondary ? "secondary" : ""}" ${disabled ? "disabled" : ""}>${label}</button></div></article>`;
}

function openRetentionPanel(panel = "daily") {
  refreshDailyState();
  const titles = {
    daily: ["DAILY OPERATIONS", "每日任务"], events: ["LIMITED EVENTS", "活动中心"],
    dungeon: ["RESOURCE EXPEDITION", "丰饶之境"], petDungeon: ["COMPANION TRIAL", "灵宠试炼"], skins: ["COSMETIC STORE", "幻装商城"],
  };
  [ui.retentionKicker.textContent, ui.retentionTitle.textContent] = titles[panel] || titles.daily;
  if (panel === "daily") renderDailyPanel();
  else if (panel === "events") renderEventsPanel();
  else if (panel === "dungeon") renderDungeonPanel();
  else if (panel === "petDungeon") renderPetDungeonPanel();
  else renderSkinsPanel();
  ui.retentionModal.dataset.panel = panel;
  ui.retentionModal.classList.remove("hidden");
}

function renderDailyPanel() {
  const completed = dailyCompletionCount();
  ui.retentionContent.innerHTML = `<div class="retention-summary"><b>今日战备 ${completed} / 4</b><p>每日 00:00 刷新。任务进度来自实际战斗与主动拾取，不要求连续在线。</p></div>` + dailyTaskDefinitions.map((task) => {
    const value = Math.min(task.target, task.value());
    const claimed = Boolean(meta.daily.claimed[task.id]);
    return retentionItem({ icon: task.icon, name: task.name, detail: `${value} / ${task.target} · 奖励 ${task.reward}`, progress: value / task.target * 100, action: `daily:${task.id}`, label: claimed ? "已领取" : value >= task.target ? "领取" : "未完成", disabled: claimed || value < task.target });
  }).join("");
  bindRetentionActions();
}

function renderEventsPanel() {
  const entries = [
    { icon: "☀", name: "每日登录补给", detail: "今日首次进入指挥中心 · ◆40", action: "event:sign", label: meta.activities.signIn ? "已领取" : "领取", disabled: meta.activities.signIn },
    { icon: "▦", color: "#8bd0ff", name: "战备广告箱", detail: "自愿观看演示广告 · 稀有装备 1 件", action: "event:gearAd", label: meta.activities.gearAd ? "已领取" : "观看领取", disabled: meta.activities.gearAd },
    { icon: "青", color: "#88ffd2", name: "青霄流光", detail: "免费解锁青蓝大招颜色，不附加额外角色模型", action: "event:avatarAd", label: meta.skins.owned.includes("jade_avatar") ? "已拥有" : "观看解锁", disabled: meta.skins.owned.includes("jade_avatar") },
    { icon: "⌁", color: "#ffd879", name: "丰饶首胜礼", detail: "今日通关丰饶之境 1 次 · 史诗装备", action: "event:dungeon", label: meta.activities.dungeonGift ? "已领取" : meta.dungeon.clears > 0 ? "领取" : "未达成", disabled: meta.activities.dungeonGift || meta.dungeon.clears <= 0 },
  ];
  ui.retentionContent.innerHTML = `<div class="retention-summary"><b>短周期活动</b><p>奖励广告完全自愿；不看广告也能正常推进主线和资源副本。</p></div>${entries.map(retentionItem).join("")}`;
  bindRetentionActions();
}

function renderDungeonPanel() {
  ui.retentionContent.innerHTML = `<div class="dungeon-gate"><i>⌁</i><b>丰饶之境</b><p>独立资源副本 · 每日 3 次 · 约 55 秒。敌人按当前章节动态匹配，通关必得稀有以上装备与大量补给币。</p><button data-retention-action="dungeon:enter" ${meta.dungeon.entries <= 0 ? "disabled" : ""}>进入远征 · 今日 ${meta.dungeon.entries} / 3</button></div><div class="retention-summary"><b>掉落规则</b><p>前 3 章保底稀有装备，第 4 章起保底史诗装备；装备属性仍随章节梯度成长。</p></div>`;
  bindRetentionActions();
}

function renderPetDungeonPanel() {
  refreshPetProgression();
  const locked = !meta.pet.unlocked;
  const nextReward = !meta.pet.owned.includes("warHound") ? petDefinitions[1] : !meta.pet.owned.includes("herbSprite") ? petDefinitions[2] : null;
  const entryLabel = locked ? "第三章通关后开放" : ADMIN_MODE ? "管理员无限进入" : meta.petDungeon.freeEntries > 0 ? "免费进入 · 今日 1/1" : meta.petDungeon.adEntries > 0 ? "▶ 看广告进入" : "今日次数已用完";
  ui.retentionContent.innerHTML = `<div class="dungeon-gate"><i>狐</i><b>灵宠试炼</b><p>普通账号通关第三章后开放并获赠赤焰灵狐。首次免费试炼按第三章毕业战力上浮，倒下后可观看广告获得一次强力复活。</p><button data-retention-action="petDungeon:enter" ${locked || (!ADMIN_MODE && meta.petDungeon.freeEntries <= 0 && meta.petDungeon.adEntries <= 0) ? "disabled" : ""}>${entryLabel}</button></div><div class="retention-summary"><b>${nextReward ? `下一只灵宠：${nextReward.name}` : "三只灵宠已全部解锁"}</b><p>${nextReward ? `${nextReward.detail}。通关后直接加入军械库；后续重复通关奖励培养资源。` : `已完成核心收集，重复试炼可获得 90 补给币。`} 管理员模式不扣次数、不受解锁限制。</p></div>`;
  bindRetentionActions();
}

function beginPetDungeon() {
  refreshDailyState();
  refreshPetProgression();
  if (!meta.pet.unlocked) { showToast("通关第三章后开放灵宠系统与灵宠试炼"); return; }
  const enter = (kind) => {
    pendingPetEntryKind = kind;
    ui.retentionModal.classList.add("hidden");
    openLoadout("petDungeon");
  };
  if (ADMIN_MODE) { enter("admin"); return; }
  if (meta.petDungeon.freeEntries > 0) { enter("free"); return; }
  if (meta.petDungeon.adEntries > 0) {
    openAdDemo(() => {
      meta.petDungeon.adEntries = Math.max(0, meta.petDungeon.adEntries - 1);
      saveMeta();
      enter("ad");
    }, false, { title: "进入灵宠试炼", icon: "狐", headline: "今日追加试炼许可", detail: "完整观看后开放一次灵宠试炼", claimLabel: "领取试炼许可" });
    return;
  }
  showToast("今日灵宠试炼次数已用完");
}

function renderSkinPreviewStage(skin) {
  const motif = skin.motif || "pure";
  const tierText = skin.tier ? `视觉层级 ${"Ⅰ".repeat(skin.tier)}` : "原生纯色";
  const orbitCount = Math.max(1, skin.tier * 2);
  const ornaments = Array.from({ length: orbitCount }, (_, index) => `<i style="--orbit-index:${index};--orbit-count:${orbitCount}"></i>`).join("");
  return `<section class="skin-preview-stage motif-${motif} tier-${skin.tier}" data-skin-preview-id="${skin.id}" style="--skin-a:${skin.primary};--skin-b:${skin.secondary}">
    <div class="skin-preview-viewport" aria-hidden="true">
      <span class="skin-preview-horizon"></span>
      <span class="skin-preview-ray ray-a"></span><span class="skin-preview-ray ray-b"></span>
      <span class="skin-preview-ring ring-a"></span><span class="skin-preview-ring ring-b"></span><span class="skin-preview-ring ring-c"></span>
      <span class="skin-preview-ornaments">${ornaments}</span>
      <span class="skin-preview-core"><i></i></span><span class="skin-preview-impact"></span>
    </div>
    <div class="skin-preview-caption"><span>ULTIMATE EFFECT · LIVE PREVIEW</span><b>${skin.name}</b><small>${skin.detail} · ${tierText}</small></div>
    <em>仅试演外观，不扣补给币、不自动装备</em>
  </section>`;
}

function renderSkinsPanel() {
  const previewSkin = skinDefinitions.find((skin) => skin.id === selectedSkinPreviewId) || skinDefinitions[0];
  selectedSkinPreviewId = previewSkin.id;
  ui.retentionContent.innerHTML = `${renderSkinPreviewStage(previewSkin)}<div class="retention-summary"><b>大招装扮 · 先试演再决定</b><p>点击任意装扮的“试演”可免费查看完整层级；试演不会扣币或改变当前装备。原生蓝保持纯净，高阶装扮逐层增加光环、粒子与主题纹样。</p></div>` + skinDefinitions.map((skin) => {
    const owned = meta.skins.owned.includes(skin.id);
    const equipped = meta.skins.equipped === skin.id;
    const label = equipped ? "使用中" : owned ? "装备" : skin.price == null ? "活动获取" : `◆${skin.price}`;
    const tierLabel = skin.tier ? ` · 特效 ${"★".repeat(skin.tier)}` : " · 纯色";
    return retentionItem({ color: skin.primary, swatch: `<span class="skin-swatch" style="--skin-a:${skin.primary};--skin-b:${skin.secondary}"></span>`, name: skin.name, detail: `${skin.detail}${tierLabel}`, action: `skin:${skin.id}`, label, disabled: equipped || (!owned && skin.price == null), secondary: owned && !equipped, previewAction: skin.id, selectedPreview: selectedSkinPreviewId === skin.id });
  }).join("");
  bindRetentionActions();
}

function bindRetentionActions() {
  ui.retentionContent.querySelectorAll("[data-retention-action]").forEach((button) => button.addEventListener("click", () => handleRetentionAction(button.dataset.retentionAction)));
  ui.retentionContent.querySelectorAll("[data-skin-preview-action]").forEach((button) => button.addEventListener("click", () => {
    const skin = skinDefinitions.find((entry) => entry.id === button.dataset.skinPreviewAction);
    if (!skin) return;
    selectedSkinPreviewId = skin.id;
    renderSkinsPanel();
    const card = ui.retentionContent.closest(".retention-card");
    if (card) card.scrollTop = 0;
  }));
}

function handleRetentionAction(action) {
  const [type, id] = action.split(":");
  if (type === "daily") {
    const task = dailyTaskDefinitions.find((entry) => entry.id === id);
    if (!task || task.value() < task.target || meta.daily.claimed[id]) return;
    task.grant(); meta.daily.claimed[id] = true; saveMeta(); renderDailyPanel(); renderCommandSidebar(); renderHome(); showToast(`已领取 ${task.reward}`);
  } else if (type === "event" && id === "sign") {
    meta.activities.signIn = true; meta.coins += 40; saveMeta(); renderEventsPanel(); renderHome(); showToast("登录补给到账 ◆40");
  } else if (type === "event" && id === "gearAd") {
    openAdDemo(() => { meta.activities.gearAd = true; const item = addRewardGear("rare"); saveMeta(); renderEventsPanel(); renderHome(); showToast(`获得 ${item.name}`); }, false);
  } else if (type === "event" && id === "avatarAd") {
    openAdDemo(() => { meta.activities.avatarAd = true; if (!meta.skins.owned.includes("jade_avatar")) meta.skins.owned.push("jade_avatar"); meta.skins.equipped = "jade_avatar"; saveMeta(); renderEventsPanel(); renderHome(); showToast("青霄流光已解锁：大招改为青蓝色"); }, false);
  } else if (type === "event" && id === "dungeon" && meta.dungeon.clears > 0) {
    meta.activities.dungeonGift = true; const item = addRewardGear("epic"); saveMeta(); renderEventsPanel(); renderHome(); showToast(`首胜礼：${item.name}`);
  } else if (type === "dungeon" && id === "enter") {
    ui.retentionModal.classList.add("hidden"); openLoadout("resource");
  } else if (type === "petDungeon" && id === "enter") {
    beginPetDungeon();
  } else if (type === "skin") {
    const skin = skinDefinitions.find((entry) => entry.id === id); if (!skin) return;
    if (meta.skins.owned.includes(id)) meta.skins.equipped = id;
    else if (skin.price != null && canAffordSupply(skin.price)) { spendSupply(skin.price); meta.skins.owned.push(id); meta.skins.equipped = id; }
    else { showToast(skin.price == null ? "请从活动中心免费解锁" : `还差 ◆${Math.max(0, skin.price - meta.coins)}`); return; }
    selectedSkinPreviewId = skin.id;
    saveMeta(); renderSkinsPanel(); renderHome(); showToast(`已装备 ${skin.name}`);
  }
}

function testPurchase(pack) {
  if (!window.confirm(`测试购买 ${pack.coins} 补给币？\n这是原型模拟，不会扣款。`)) return;
  meta.coins += pack.coins;
  saveMeta();
  ui.coinStoreModal.classList.add("hidden");
  renderHome();
  showToast(`测试到账 ◆${pack.coins}`);
}

function openAdDemo(reward, usesDailyLimit = true, presentation = {}) {
  refreshDailyAds();
  if (usesDailyLimit && meta.adState.watched >= 3) {
    showToast("今日演示广告次数已用完");
    return;
  }
  pendingAdReward = { reward, usesDailyLimit };
  ui.adTitle.textContent = presentation.title || "演示广告";
  const adVisual = ui.adModal.querySelector(".ad-visual");
  adVisual.querySelector("span").textContent = presentation.icon || "✦";
  adVisual.querySelector("b").textContent = presentation.headline || "星际补给站";
  adVisual.querySelector("small").textContent = presentation.detail || "此处将由正式广告 SDK 提供内容";
  ui.adModal.classList.remove("hidden");
  ui.claimAdReward.disabled = true;
  ui.claimAdReward.querySelector("span").textContent = "等待广告结束";
  let remaining = 3;
  ui.adCountdown.textContent = `${remaining} 秒后可领取奖励`;
  clearInterval(adTimer);
  adTimer = setInterval(() => {
    remaining -= 1;
    if (remaining > 0) ui.adCountdown.textContent = `${remaining} 秒后可领取奖励`;
    else {
      clearInterval(adTimer);
      ui.adCountdown.textContent = "演示结束，奖励已准备";
      ui.claimAdReward.disabled = false;
      ui.claimAdReward.querySelector("span").textContent = presentation.claimLabel || "领取奖励";
    }
  }, 1000);
}

function renderHome() {
  refreshDailyState();
  ensureSceneAssets(scenes[selectedSceneIndex].id);
  ui.adminBadge?.classList.toggle("hidden", !ADMIN_MODE);
  if (ui.commanderRole) ui.commanderRole.textContent = ADMIN_MODE ? "网页管理员" : "游客指挥官";
  if (ui.energyText) ui.energyText.textContent = `${meta.energy.current}/${meta.energy.max}`;
  renderMeta();
  renderArmory();
  renderCoinStore();
  renderSceneMap();
  renderCommandCenter();
  renderCommandSidebar();
}

function renderCommandCenter() {
  const scene = scenes[selectedSceneIndex];
  const cleared = meta.progress[scene.id] || 0;
  const combatClass = getSceneClassProfile(scene, selectedRunClass);
  const nextLevel = scene.endless ? "无尽修行" : getLevelModifier(selectedLevel).name;
  setHeroElementSprite(ui.lobbyHero, scene.id, selectedRunClass);
  setHeroElementSprite(ui.sceneHero, scene.id, selectedRunClass);
  setHeroElementSprite(ui.profilePortrait, scene.id, selectedRunClass);
  document.querySelectorAll("[data-system-portrait]").forEach((portrait) => setSystemCardPortrait(portrait, scene.id, portrait.dataset.systemPortrait));
  document.querySelectorAll("[data-system-scene-art]").forEach((art) => {
    art.style.backgroundImage = `url("${getResolvedAssetUrl(`./assets/fallback/${scene.id}-battlefield-v1.jpg`)}")`;
  });
  ui.lobbyChapter.textContent = `${scene.chapter} · ${scene.name}`;
  ui.lobbyMission.textContent = isSceneUnlocked(selectedSceneIndex) ? `待命：${nextLevel}` : "战区入口受限";
  ui.lobbyProgress.textContent = scene.endless ? "六大修行地域循环 · 首领无限轮换" : `区域攻略 ${cleared} / ${LEVELS_PER_SCENE}`;
  ui.lobbyClass.textContent = combatClass.name;
  ui.lobbyPower.textContent = `战力 ${getCombatPower(selectedRunClass)}`;
  ui.equippedCount.textContent = `${Object.values(getClassGear(selectedRunClass)).filter(Boolean).length} / ${gearSlots.length} 已装备`;
  const readyTasks = dailyTaskDefinitions.filter((task) => task.value() >= task.target && !meta.daily.claimed[task.id]).length;
  ui.nextObjective.querySelector("small").textContent = readyTasks ? `${readyTasks} 项奖励可领取` : `今日战备 ${dailyCompletionCount()} / 4`;
}

function renderSceneMap() {
  const scene = scenes[selectedSceneIndex];
  ensureSceneAssets(scene.id);
  const cleared = meta.progress[scene.id];
  const unlocked = isSceneUnlocked(selectedSceneIndex);
  const modifier = getLevelModifier(selectedLevel);
  document.querySelector("#app").dataset.scene = scene.id;
  document.querySelector("#lobbyStage")?.style.setProperty("--lobby-bg", `url("${getResolvedAssetUrl(`./assets/fallback/${scene.id}-battlefield-v1.jpg`)}")`);
  ui.sceneCard.style.setProperty("--scene-card-bg", `url("${getResolvedAssetUrl(`./assets/fallback/${scene.id}-battlefield-v1.jpg`)}")`);
  if (ui.sceneIcon) ui.sceneIcon.textContent = scene.icon;
  ui.chapter.textContent = scene.chapter;
  ui.sceneName.textContent = scene.name;
  ui.sceneDescription.textContent = scene.description;
  ui.sceneHero.textContent = "";
  setHeroElementSprite(ui.sceneHero, scene.id, selectedRunClass);
  ui.sceneStatus.textContent = !unlocked ? "装扮门槛" : scene.endless ? "无尽开放" : cleared >= LEVELS_PER_SCENE ? "章节完成" : cleared ? `推进 ${cleared}/${LEVELS_PER_SCENE}` : "新战区";
  ui.sceneCard.classList.toggle("locked", !unlocked);
  ui.sceneProgressFill.style.width = `${cleared / LEVELS_PER_SCENE * 100}%`;
  ui.sceneProgressText.textContent = scene.endless ? "∞" : `${cleared} / ${LEVELS_PER_SCENE}`;
  ui.previousScene.disabled = selectedSceneIndex === 0;
  ui.nextScene.disabled = selectedSceneIndex === scenes.length - 1;
  ui.levelModifier.textContent = scene.endless ? "三命修行 · 无限灵压" : `${String(selectedLevel).padStart(2, "0")} · ${modifier.name}`;
  ui.levelGrid.innerHTML = "";
  ui.levelGrid.classList.toggle("endless-grid", Boolean(scene.endless));

  for (let level = 1; level <= (scene.endless ? 1 : LEVELS_PER_SCENE); level += 1) {
    const completed = level <= cleared;
    const levelUnlocked = isLevelUnlocked(selectedSceneIndex, level);
    const button = document.createElement("button");
    button.className = `level-node${completed ? " completed" : ""}${level === selectedLevel ? " selected" : ""}${!levelUnlocked ? " locked" : ""}`;
    const nodeKind = scene.endless ? "endless" : level === LEVELS_PER_SCENE ? "boss" : level % 3 === 0 ? "checkpoint" : "mission";
    button.dataset.kind = nodeKind;
    button.dataset.phase = String(Math.max(1, Math.ceil(level / 3)));
    button.innerHTML = scene.endless
      ? `<i>∞</i><span><b>进入无尽修行</b><small>地域轮换 · 境界无限</small></span><em>›</em>`
      : `<i>${String(level).padStart(2, "0")}</i><span><b>${level === LEVELS_PER_SCENE ? "章节决战" : getLevelModifier(level).name}</b><small>${levelUnlocked ? completed ? "已收复" : level % 3 === 0 ? "战备节点" : "待执行" : "情报锁定"}</small></span>${level === LEVELS_PER_SCENE ? "<em>首领</em>" : ""}`;
    button.disabled = !levelUnlocked;
    button.setAttribute("aria-label", `${scene.name}第${level}关${completed ? "，已完成" : levelUnlocked ? "" : "，未解锁"}`);
    if (levelUnlocked) button.addEventListener("click", () => selectLevel(level));
    ui.levelGrid.append(button);
  }

  const threatTier = scene.endless ? 5 : Math.min(5, 1 + Math.floor((selectedSceneIndex * LEVELS_PER_SCENE + selectedLevel - 1) / 15));
  const threatGlyph = "ⅠⅡⅢⅣⅤ"[threatTier - 1];
  const missionTarget = 26 + selectedSceneIndex * 6 + selectedLevel * 3;
  ui.missionDossier.classList.toggle("endless", Boolean(scene.endless));
  ui.dossierTitle.textContent = scene.endless ? "无尽 · 太虚轮回" : `${String(selectedSceneIndex + 1).padStart(2, "0")}-${String(selectedLevel).padStart(2, "0")} · ${modifier.name}`;
  ui.dossierThreat.textContent = `威胁 ${threatGlyph}`;
  ui.dossierObjective.textContent = scene.endless ? "突破境界并击败轮换宗主" : `击杀 ${missionTarget} 名${scene.enemy}`;
  ui.dossierBoss.textContent = `首领：${scene.boss}`;
  ui.dossierReward.textContent = getMissionRewardCopy(selectedLevel, scene);
  ui.dossierModifier.textContent = scene.endless ? "三条命 · 修为动态匹配" : `${modifier.detail} · ${selectedLevel === LEVELS_PER_SCENE ? "首领强化" : "动态战力校准"}`;
  ui.dossierThreatFill.style.width = `${threatTier / 5 * 100}%`;

  ui.start.disabled = !isLevelUnlocked(selectedSceneIndex, selectedLevel);
  ui.startText.textContent = unlocked ? (scene.endless ? "踏入太虚仙域" : `开始 ${String(selectedSceneIndex + 1).padStart(2, "0")}-${String(selectedLevel).padStart(2, "0")}`) : "章节尚未解锁";
  const energyCost = getRunEnergyCost("main");
  ui.startHint.textContent = unlocked ? (scene.endless ? `消耗 ${energyCost} 体力 · 三条命 · 无尽挑战` : `消耗 ${energyCost} 体力 · 任务击杀 ${missionTarget} · ${modifier.name}`) : getSceneLockedMessage(selectedSceneIndex);
}

function selectScene(index) {
  if (index < 0 || index >= scenes.length) return;
  selectedSceneIndex = index;
  selectedRunClass = meta.sceneClasses?.[scenes[index].id] || sceneDefaultClasses[scenes[index].id] || "ranger";
  const cleared = meta.progress[scenes[index].id];
  selectedLevel = isSceneUnlocked(index) ? Math.min(LEVELS_PER_SCENE, cleared + 1) : 1;
  if (isSceneUnlocked(index) && !QA_MODE) {
    meta.currentScene = index;
    meta.currentLevel = selectedLevel;
    saveMeta();
  }
  renderSceneMap();
  renderCommandCenter();
  tone(250 + index * 35, 0.06, "triangle", 0.018, 1.25);
}

function selectLevel(level) {
  if (!isLevelUnlocked(selectedSceneIndex, level)) return;
  selectedLevel = level;
  if (!QA_MODE) {
    meta.currentScene = selectedSceneIndex;
    meta.currentLevel = selectedLevel;
    saveMeta();
  }
  renderSceneMap();
  renderCommandCenter();
}

function switchHomePanel(panel) {
  const showCommand = panel === "command";
  const showWorld = panel === "world";
  const showBase = panel === "base";
  const showArmory = panel === "armory";
  ui.commandPanel.classList.toggle("hidden", !showCommand);
  ui.worldPanel.classList.toggle("hidden", !showWorld);
  ui.basePanel.classList.toggle("hidden", !showBase);
  ui.armoryPanel.classList.toggle("hidden", !showArmory);
  ui.commandTab.classList.toggle("active", showCommand);
  ui.worldTab.classList.toggle("active", showWorld);
  ui.baseTab.classList.toggle("active", showBase);
  ui.armoryTab.classList.toggle("active", showArmory);
  ui.start.classList.toggle("hidden", !showWorld);
  if (showCommand) renderCommandCenter();
  if (showArmory) renderArmory();
}

function buyMetaUpgrade(definition) {
  const level = meta.upgrades[definition.id];
  if (level >= definition.costs.length) return;
  const cost = definition.costs[level];
  if (!canAffordSupply(cost)) {
    showToast(`还差 ${cost - meta.coins} 枚补给币`);
    tone(130, 0.08, "square", 0.025, 0.8);
    return;
  }
  spendSupply(cost);
  meta.upgrades[definition.id] += 1;
  saveMeta();
  renderHome();
  showToast(`${definition.name} 已升至 ${level + 1} 级`);
  tone(420, 0.11, "triangle", 0.035, 1.5);
}

function showToast(text) {
  clearTimeout(toastTimer);
  ui.toast.textContent = text;
  ui.toast.classList.remove("hidden");
  toastTimer = setTimeout(() => ui.toast.classList.add("hidden"), 1500);
}

function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  drawBackground();

  if (game) {
    const messageDirector = game.combatMessageDirector ||= { deferred: [], compactBounds: [] };
    messageDirector.primary = null;
    messageDirector.deferred.length = 0;
    messageDirector.fullCards = 0;
    messageDirector.compactCards = 0;
    messageDirector.primaryBounds = null;
    messageDirector.compactBounds.length = 0;
    messageDirector.overlapFree = true;
    messageDirector.worldPrimary = false;
    messageDirector.theme = game.scene.id;
    ctx.save();
    if (!preferences.reduceMotion && game.shake > 0) ctx.translate(rand(-game.shake, game.shake), rand(-game.shake, game.shake));
    drawBattlefield();
    ctx.restore();
    drawBattleAtmosphere();
    drawOpeningIncursionOverlay();
    drawVictorySequenceOverlay();
    drawBossPhaseTransitionOverlay();
    drawCinematicImpactOverlay();
    drawUltimateCinematicOverlay();
    drawBossScreenShock();
    drawMovementGuide();
    drawBanner();
    drawUpgradeFeedback();
    drawGearPickupOverlay();
    drawDivineAwakeningOverlay();
    if (game.flash > 0) {
      const flashAlpha = game.flash * (preferences.reduceMotion ? .065 : .25);
      const flashTone = game.health <= 0 || game.player.damageFlash > 0 ? "255,72,58" : "138,255,211";
      ctx.fillStyle = `rgba(${flashTone},${flashAlpha})`;
      ctx.fillRect(0, 0, W, H);
    }
    drawPlayerDamageOverlay();
  } else {
    drawHomeSilhouettes();
  }
}

function drawPlayerDamageOverlay() {
  const intensity = Math.min(1, game.player.damageFlash || 0);
  if (intensity <= 0) return;
  ctx.save();
  const edgeAlpha = intensity * (preferences.reduceMotion ? .16 : .3);
  const vignette = ctx.createRadialGradient(W / 2, H / 2, H * .16, W / 2, H / 2, H * .58);
  vignette.addColorStop(.46, "rgba(255,45,35,0)");
  vignette.addColorStop(1, `rgba(126,5,5,${edgeAlpha})`);
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, H / 2);
  ctx.rotate(game.player.damageDirection || 0);
  ctx.strokeStyle = `rgba(255,224,208,${.38 + intensity * .58})`;
  ctx.lineWidth = 2 + intensity * 3;
  ctx.beginPath(); ctx.arc(0, 0, 46 + intensity * 10, -.48, .48); ctx.stroke();
  ctx.strokeStyle = `rgba(255,74,58,${.48 + intensity * .48})`;
  ctx.lineWidth = 4 + intensity * 4;
  ctx.beginPath(); ctx.arc(0, 0, 54 + intensity * 13, -.38, .38); ctx.stroke();
  ctx.fillStyle = `rgba(255,238,225,${.62 + intensity * .34})`;
  ctx.beginPath(); ctx.moveTo(72 + intensity * 8, 0); ctx.lineTo(58, -8); ctx.lineTo(58, 8); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawBossScreenShock() {
  if (!game.bossShock || preferences.reduceMotion) return;
  const strength = Math.min(1, game.bossShock / .78);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.strokeStyle = colorAlpha(game.scene.colors.hit, .5 * strength);
  ctx.lineWidth = 5 * strength;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.arc(W / 2, H / 2, (1 - strength) * 230 + 38 + i * 34, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = .15 * strength;
  ctx.fillStyle = game.scene.colors.hit;
  for (let y = 0; y < H; y += 18) ctx.fillRect((y % 36 ? -1 : 1) * strength * 10, y, W, 3);
  ctx.restore();
}

function drawVictorySequenceOverlay() {
  const sequence = game.victorySequence;
  if (!sequence || sequence.completed) return;
  sequence.overlayRendered = true;
  const progress = Math.min(1, sequence.time / sequence.duration);
  const appear = Math.min(1, sequence.time / .3);
  const label = sequence.stage === "stagger" ? "致命一击" : sequence.stage === "collapse" ? sequence.profile.title : sequence.stage === "absorb" ? "战场经验回收" : "战绩确认";
  const detail = sequence.stage === "absorb"
    ? `${sequence.absorbed} / ${sequence.initialDrops} 份经验已吸收`
    : sequence.stage === "summary" ? `击杀 ${game.kills} · 用时 ${formatTime(game.elapsed)}` : sequence.profile.detail;
  ctx.save();
  ctx.globalAlpha = appear;
  ctx.strokeStyle = colorAlpha(sequence.profile.color, .72); ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  const y = H * .68;
  ctx.fillStyle = "rgba(3,5,9,.82)"; ctx.beginPath(); ctx.roundRect(38, y, W - 76, 72, 12); ctx.fill();
  ctx.strokeStyle = sequence.profile.color; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(38, y, W - 76, 72, 12); ctx.stroke();
  ctx.fillStyle = sequence.profile.color; ctx.font = "950 10px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("BOSS DEFEATED", W/2, y + 15);
  ctx.fillStyle = "#ffffff"; ctx.font = "950 21px system-ui"; ctx.fillText(label, W/2, y + 36);
  ctx.fillStyle = "rgba(235,246,255,.78)"; ctx.font = "750 9px system-ui"; ctx.fillText(detail, W/2, y + 56);
  ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(50, y + 66, W - 100, 2);
  ctx.fillStyle = sequence.profile.color; ctx.fillRect(50, y + 66, (W - 100) * progress, 2);
  ctx.restore();
}

function drawGearPickupOverlay() {
  const fx = game.gearPickupFx;
  if (!fx || fx.time <= 0) return;
  fx.rendered = true;
  const life = fx.time / fx.maxTime;
  const appear = Math.min(1, (1 - life) / .16);
  const fade = Math.min(1, life / .28);
  const alpha = appear * fade;
  const centerX = W / 2;
  const centerY = H * .34;
  ctx.save();
  ctx.globalAlpha = alpha;
  const vignette = ctx.createRadialGradient(centerX, centerY, 20, centerX, centerY, H * .48);
  vignette.addColorStop(0, colorAlpha(fx.color, preferences.reduceMotion ? .08 : .18 + fx.tier * .035));
  vignette.addColorStop(.38, colorAlpha(fx.color, .035));
  vignette.addColorStop(1, colorAlpha(fx.color, 0));
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H);
  ctx.translate(centerX, centerY - (1 - appear) * 24);
  ctx.globalCompositeOperation = "lighter";
  const rayCount = LOW_POWER_DEVICE ? 5 : 8 + fx.tier * 2;
  for (let index = 0; index < rayCount; index += 1) {
    ctx.save(); ctx.rotate(index / rayCount * Math.PI * 2 + ambienceTime * .12);
    const length = 64 + fx.tier * 12 + (index % 3) * 14;
    const ray = ctx.createLinearGradient(19, 0, length, 0); ray.addColorStop(0, colorAlpha(fx.color, .36)); ray.addColorStop(1, colorAlpha(fx.color, 0));
    ctx.fillStyle = ray; ctx.beginPath(); ctx.moveTo(18,-1.5); ctx.lineTo(length,-5); ctx.lineTo(length,5); ctx.lineTo(18,1.5); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(3,5,10,.88)"; ctx.beginPath(); ctx.roundRect(-138, -37, 276, 74, 13); ctx.fill();
  ctx.strokeStyle = fx.color; ctx.lineWidth = 1.6 + fx.tier * .35; ctx.beginPath(); ctx.roundRect(-138, -37, 276, 74, 13); ctx.stroke();
  ctx.fillStyle = fx.color; ctx.font = "950 10px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(`${(rarityDefinitions[fx.item.rarity] || rarityDefinitions.common).name.toUpperCase()} · EQUIPMENT ACQUIRED`, 0, -20);
  ctx.fillStyle = "#ffffff"; ctx.font = "950 17px system-ui"; ctx.fillText(`${fx.item.icon} ${fx.item.name}`, 0, 1);
  ctx.fillStyle = colorAlpha(fx.color, .92); ctx.font = "800 10px system-ui"; ctx.fillText(formatGearStat(fx.item), 0, 22);
  ctx.restore();
}

function drawUpgradeAura(player) {
  const fx = game.upgradeFeedback;
  if (!fx || fx.time <= 0) return;
  fx.auraRendered = true;
  const progress = 1 - fx.time / fx.maxTime;
  const fade = Math.min(1, fx.time / .4);
  const pulse = preferences.reduceMotion ? 1 : .88 + Math.sin(ambienceTime * 10) * .12;
  ctx.save();
  ctx.translate(player.x, player.y + 13);
  ctx.globalAlpha = fade;
  ctx.globalCompositeOperation = "lighter";
  const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 72 * pulse);
  halo.addColorStop(0, colorAlpha(fx.color, .22));
  halo.addColorStop(.5, colorAlpha(fx.color, .1));
  halo.addColorStop(1, colorAlpha(fx.color, 0));
  ctx.fillStyle = halo; ctx.beginPath(); ctx.ellipse(0, 0, 76, 35, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = colorAlpha(fx.color, .72); ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(0, 13, 34 + progress * 18, 12 + progress * 5, 0, 0, Math.PI * 2); ctx.stroke();
  const orbitCount = LOW_POWER_DEVICE || preferences.reduceMotion ? 3 : 6;
  for (let index = 0; index < orbitCount; index += 1) {
    const angle = index / orbitCount * Math.PI * 2 + (preferences.reduceMotion ? 0 : ambienceTime * 2.4);
    const radius = 38 + (index % 2) * 8;
    ctx.fillStyle = index % 2 ? "#ffffff" : fx.color;
    ctx.beginPath(); ctx.arc(Math.cos(angle) * radius, Math.sin(angle) * radius * .43 - 10, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawUpgradeFeedback() {
  const fx = game.upgradeFeedback;
  if (!fx || fx.time <= 0) return;
  fx.rendered = true;
  const elapsed = fx.maxTime - fx.time;
  const appear = Math.min(1, elapsed / .18);
  const fade = Math.min(1, fx.time / .34);
  const width = Math.min(W - 36, 354);
  const height = fx.awakenedSynergy ? 104 : 91;
  const x = (W - width) / 2;
  const y = Math.min(H * .31, 260) - height / 2;
  ctx.save();
  ctx.globalAlpha = appear * fade;
  ctx.translate(0, preferences.reduceMotion ? 0 : (1 - appear) * 18);
  const glow = ctx.createRadialGradient(W / 2, y + height / 2, 12, W / 2, y + height / 2, width * .7);
  glow.addColorStop(0, colorAlpha(fx.color, .14)); glow.addColorStop(1, colorAlpha(fx.color, 0));
  ctx.fillStyle = glow; ctx.fillRect(0, y - 40, W, height + 80);
  ctx.fillStyle = "rgba(3,7,12,.9)"; ctx.beginPath(); ctx.roundRect(x, y, width, height, 14); ctx.fill();
  ctx.strokeStyle = colorAlpha(fx.color, .82); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, width, height, 14); ctx.stroke();
  ctx.fillStyle = colorAlpha(fx.color, .12); ctx.beginPath(); ctx.roundRect(x + 7, y + 7, 52, height - 14, 10); ctx.fill();
  ctx.fillStyle = fx.color; ctx.font = "950 27px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(fx.icon, x + 33, y + height / 2);
  ctx.textAlign = "left";
  ctx.fillStyle = fx.color; ctx.font = "850 8px system-ui"; ctx.fillText(`${fx.path.toUpperCase()} · 第 ${fx.rank} 重`, x + 70, y + 18);
  ctx.fillStyle = "#ffffff"; ctx.font = "950 16px system-ui"; ctx.fillText(fx.name, x + 70, y + 39);
  let chipX = x + 70;
  const chipY = y + 60;
  for (const delta of fx.deltas) {
    const label = `${delta.label} ${delta.value}`;
    ctx.font = "800 8px system-ui";
    const chipWidth = Math.ceil(ctx.measureText(label).width) + 13;
    if (chipX + chipWidth > x + width - 8) break;
    ctx.fillStyle = colorAlpha(fx.color, .13); ctx.beginPath(); ctx.roundRect(chipX, chipY, chipWidth, 18, 6); ctx.fill();
    ctx.fillStyle = colorAlpha(fx.color, .95); ctx.fillText(label, chipX + 6, chipY + 10); chipX += chipWidth + 5;
  }
  if (fx.awakenedSynergy) {
    ctx.fillStyle = "rgba(255,255,255,.66)"; ctx.font = "750 8px system-ui";
    ctx.fillText(`质变觉醒 · ${fx.awakenedSynergy}`, x + 70, y + 91);
  }
  ctx.restore();
}

function drawBossCinematicScreenMotif(sceneId, color, alpha, progress) {
  const edge = 18 + progress * 24;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (sceneId === "city") {
    ctx.lineWidth = 4;
    for (const side of [-1, 1]) for (let slash = 0; slash < 3; slash += 1) {
      const x = side < 0 ? edge + slash * 10 : W - edge - slash * 10;
      ctx.beginPath(); ctx.moveTo(x, H * .2 + slash * 15); ctx.lineTo(x + side * 36, H * .43 + slash * 9); ctx.stroke();
    }
  } else if (sceneId === "snow") {
    ctx.lineWidth = 2;
    for (let shard = 0; shard < 5; shard += 1) {
      const x = shard / 4 * W; const height = 22 + (shard % 2) * 18;
      ctx.beginPath(); ctx.moveTo(x - 13, 0); ctx.lineTo(x, height); ctx.lineTo(x + 13, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 10, H); ctx.lineTo(x, H - height); ctx.lineTo(x + 10, H); ctx.stroke();
    }
  } else if (sceneId === "hospital") {
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, H * .24); ctx.lineTo(W * .18, H * .24); ctx.lineTo(W * .24, H * .2); ctx.lineTo(W * .29, H * .31); ctx.lineTo(W * .34, H * .17); ctx.lineTo(W * .4, H * .24); ctx.lineTo(W, H * .24); ctx.stroke();
    ctx.globalAlpha *= .48; ctx.beginPath(); ctx.arc(W * .82, H * .72, 34 + progress * 20, 0, Math.PI * 2); ctx.stroke();
  } else if (sceneId === "orbit") {
    ctx.lineWidth = 3;
    for (const y of [H * .22, H * .78]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W * .18, y); ctx.lineTo(W * .25, y + (y < H / 2 ? 18 : -18)); ctx.lineTo(W * .75, y + (y < H / 2 ? 18 : -18)); ctx.lineTo(W * .82, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.setLineDash([5, 7]); ctx.beginPath(); ctx.moveTo(W * .12, H * .18); ctx.lineTo(W * .88, H * .82); ctx.stroke(); ctx.setLineDash([]);
  } else if (sceneId === "mars") {
    ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, H * .36); ctx.lineTo(W * .18, H * .39); ctx.lineTo(W * .26, H * .32); ctx.lineTo(W * .38, H * .43); ctx.lineTo(W * .5, H * .34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W, H * .66); ctx.lineTo(W * .82, H * .62); ctx.lineTo(W * .74, H * .7); ctx.lineTo(W * .61, H * .57); ctx.stroke();
  } else if (sceneId === "moon") {
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) for (let orbit = 0; orbit < 3; orbit += 1) {
      ctx.beginPath(); ctx.ellipse(side < 0 ? 0 : W, H * .48, 58 + orbit * 26 + progress * 12, 18 + orbit * 9, side * .18, 0, Math.PI * 2); ctx.stroke();
    }
  } else {
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-16, H * .28); ctx.bezierCurveTo(W * .12, H * .18, W * .22, H * .39, W * .36, H * .27); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W + 16, H * .72); ctx.bezierCurveTo(W * .88, H * .82, W * .78, H * .6, W * .64, H * .73); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeRect(W - 65, H * .19, 35, 35); ctx.strokeRect(W - 59, H * .2 + 6, 23, 23);
  }
  ctx.restore();
  if (game.bossCinematic) game.bossCinematic.motifRendered = true;
}

function drawBossPhaseTransitionOverlay() {
  const boss = game.boss;
  if (!boss || boss.dead || !(boss.phaseTransition > 0)) return;
  const phase = boss.bossPhase || 1;
  const cinematic = game.bossCinematic;
  const duration = cinematic?.duration || (phase === 1 ? 1.15 : 1.35);
  const progress = cinematic ? Math.max(0, Math.min(1, cinematic.time / duration)) : Math.max(0, Math.min(1, 1 - boss.phaseTransition / duration));
  const alpha = Math.sin(progress * Math.PI);
  const profile = getBossSignature();
  const bossName = game.scene.endless ? cultivationDomains[game.world.domainIndex].boss : game.scene.boss;
  game.bossPhaseOverlayRendered = true;
  if (cinematic) cinematic.overlayRendered = true;
  ctx.save();
  const vignette = ctx.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, H * .69);
  vignette.addColorStop(.54, "rgba(2,4,8,0)"); vignette.addColorStop(1, `rgba(2,4,8,${(preferences.reduceMotion ? .12 : .34) * alpha})`);
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H);
  drawBossCinematicScreenMotif(game.scene.id, colorAlpha(profile.color, .88), alpha * (LOW_POWER_DEVICE ? .42 : .72), progress);

  const panelWidth = Math.min(340, W - 42);
  const panelHeight = 82;
  const panelX = (W - panelWidth) / 2;
  const screenBossY = cinematic?.screenBossY ?? (boss.y <= game.player.y ? H * .31 : H * .69);
  const screenPlayerY = cinematic?.screenPlayerY ?? H * .5;
  const panelCandidates = [H * .36, H * .48, H * .61].map((value) => Math.max(176, Math.min(H - panelHeight - 154, value)));
  const panelY = panelCandidates.reduce((best, candidate) => {
    const candidateCenter = candidate + panelHeight / 2;
    const bestCenter = best + panelHeight / 2;
    const candidateClearance = Math.min(Math.abs(candidateCenter - screenBossY), Math.abs(candidateCenter - screenPlayerY));
    const bestClearance = Math.min(Math.abs(bestCenter - screenBossY), Math.abs(bestCenter - screenPlayerY));
    return candidateClearance > bestClearance ? candidate : best;
  }, panelCandidates[0]);
  const director = game.combatMessageDirector;
  if (director) {
    director.primary = "boss-phase";
    director.fullCards = 1;
    director.primaryBounds = { x: panelX, y: panelY, width: panelWidth, height: panelHeight };
  }
  const slide = preferences.reduceMotion ? 0 : (1 - Math.min(1, progress * 4)) * 28;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = `rgba(3,6,12,${LOW_POWER_DEVICE ? .84 : .76})`;
  ctx.beginPath(); ctx.roundRect(panelX + slide, panelY, panelWidth, panelHeight, 5); ctx.fill();
  ctx.fillStyle = colorAlpha(profile.color, .9); ctx.fillRect(panelX + slide, panelY, 4, panelHeight);
  ctx.strokeStyle = colorAlpha(profile.color, .68); ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(panelX + 13 + slide, panelY + 7); ctx.lineTo(panelX + panelWidth - 12 + slide, panelY + 7); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = profile.color; ctx.font = "900 9px system-ui";
  ctx.fillText(phase === 1 ? "BOSS ENCOUNTER · 首领接敌" : `BOSS PHASE ${phase} · 战场形态重构`, panelX + 17 + slide, panelY + 20);
  ctx.fillStyle = "#ffffff"; ctx.font = "950 20px system-ui";
  ctx.fillText(`${bossName} · ${getBossPhaseName(phase)}`, panelX + 17 + slide, panelY + 44, panelWidth - 34);
  ctx.fillStyle = colorAlpha(profile.color, .92); ctx.font = "800 9px system-ui";
  ctx.fillText(`${profile.action} · ${phase === 1 ? "锁定首领本体" : "威胁等级正在上升"}`, panelX + 17 + slide, panelY + 66, panelWidth - 34);
  ctx.restore();
}

function drawCinematicImpactOverlay() {
  const impact = game.cinematicImpact;
  if (!impact) return;
  const progress = 1 - impact.time / impact.maxTime;
  const attack = Math.min(1, progress / .16);
  const decay = Math.max(0, 1 - Math.max(0, progress - .12) / .88);
  const comfortScale = preferences.reduceMotion ? .34 : 1;
  const strength = attack * decay * impact.intensity * comfortScale;
  const zoom = game.camera?.zoom || 1;
  const x = W / 2 + (impact.x - game.player.x) * zoom;
  const y = H / 2 + (impact.y - game.player.y) * zoom;
  const rays = preferences.reduceMotion ? 3 : game.performance.quality < .65 ? 8 : 16;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const flash = ctx.createRadialGradient(x, y, 3, x, y, 70 + progress * 390);
  flash.addColorStop(0, colorAlpha("#ffffff", .48 * strength));
  flash.addColorStop(.13, colorAlpha(impact.color, .32 * strength));
  flash.addColorStop(.58, colorAlpha(impact.color, .08 * strength));
  flash.addColorStop(1, colorAlpha(impact.color, 0));
  ctx.fillStyle = flash; ctx.fillRect(0, 0, W, H);
  ctx.translate(x, y);
  ctx.rotate(progress * .12);
  for (let index = 0; index < rays; index += 1) {
    const angle = index / rays * Math.PI * 2 + scarNoise(index + 17, index) * .12;
    const length = (120 + scarNoise(index, 41) * 260) * (1 + progress * .7);
    ctx.save(); ctx.rotate(angle);
    const ray = ctx.createLinearGradient(26, 0, length, 0);
    ray.addColorStop(0, colorAlpha("#ffffff", .5 * strength));
    ray.addColorStop(.28, colorAlpha(impact.color, .22 * strength));
    ray.addColorStop(1, colorAlpha(impact.color, 0));
    ctx.fillStyle = ray;
    ctx.beginPath(); ctx.moveTo(18, -1.5); ctx.lineTo(length, -8); ctx.lineTo(length, 8); ctx.lineTo(18, 1.5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const themedMark = {
    radius: 24 + progress * 330,
    telegraph: impact.motif || getBossImpactSpec(impact.sceneId).telegraph,
    sceneId: impact.sceneId,
    sourceId: 777,
    color: impact.color,
  };
  drawBossDangerMotif(themedMark, Math.min(1, progress * 1.8));
  ctx.strokeStyle = colorAlpha("#ffffff", .72 * strength);
  ctx.lineWidth = 2 + strength * 8;
  traceBossDangerShape(themedMark); ctx.stroke();
  ctx.strokeStyle = colorAlpha(impact.color, .44 * strength);
  ctx.lineWidth = 1.5 + strength * 3;
  traceBossDangerShape(themedMark, .72); ctx.stroke();
  impact.themeMarkRendered = true;
  ctx.restore();
}

function drawUltimateThemeMotif(profile, progress, strength) {
  const sweep = Math.min(1, progress * 1.8);
  const cx = W * .69;
  const cy = H * .34;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = strength;
  ctx.strokeStyle = profile.primary;
  ctx.fillStyle = colorAlpha(profile.secondary, .22);
  ctx.lineWidth = 2.2;
  if (profile.motif === "ruin") {
    for (let index = 0; index < 6; index += 1) {
      const x = -128 + index * 46;
      const height = (58 + (index % 3) * 27) * sweep;
      ctx.fillRect(x, 84 - height, 29, height);
      ctx.beginPath(); ctx.moveTo(x - 8, 88); ctx.lineTo(x + 11, 62 - height); ctx.lineTo(x + 35, 88); ctx.stroke();
    }
    ctx.setLineDash([14, 8]); ctx.beginPath(); ctx.moveTo(-155, -58); ctx.lineTo(158, 58); ctx.stroke(); ctx.setLineDash([]);
  } else if (profile.motif === "glacier") {
    for (let index = 0; index < 7; index += 1) {
      const x = -146 + index * 47;
      const height = (74 + (index % 4) * 24) * sweep;
      ctx.beginPath(); ctx.moveTo(x - 19, 90); ctx.lineTo(x, 90 - height); ctx.lineTo(x + 22, 90); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-165, 19); ctx.bezierCurveTo(-80, -88, 54, 82, 172, -34); ctx.stroke();
  } else if (profile.motif === "sterile") {
    ctx.lineWidth = 10; ctx.strokeRect(-47 * sweep, -47 * sweep, 94 * sweep, 94 * sweep);
    ctx.fillRect(-12, -71 * sweep, 24, 142 * sweep); ctx.fillRect(-71 * sweep, -12, 142 * sweep, 24);
    ctx.lineWidth = 2;
    for (let index = 0; index < 5; index += 1) {
      const y = -75 + index * 37;
      ctx.beginPath(); ctx.moveTo(-155, y); ctx.bezierCurveTo(-65, y - 31, 64, y + 31, 155, y); ctx.stroke();
    }
  } else if (profile.motif === "starrail") {
    for (let index = 0; index < 8; index += 1) {
      const angle = index / 8 * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(angle) * 35, Math.sin(angle) * 17); ctx.lineTo(Math.cos(angle) * (120 + sweep * 70), Math.sin(angle) * (58 + sweep * 36)); ctx.stroke();
    }
    ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 118 * sweep, 38 * sweep, -.18, 0, Math.PI * 2); ctx.stroke();
    ctx.fillRect(-155, -4, 310 * sweep, 8);
  } else if (profile.motif === "magma") {
    ctx.lineWidth = 6;
    for (let branch = -2; branch <= 2; branch += 1) {
      ctx.beginPath(); ctx.moveTo(-160, branch * 21); ctx.lineTo(-82, branch * 13 - 18); ctx.lineTo(-14, branch * 18 + 17); ctx.lineTo(55, branch * 8 - 12); ctx.lineTo(162 * sweep, branch * 19); ctx.stroke();
    }
    ctx.fillStyle = colorAlpha(profile.primary, .18); ctx.beginPath(); ctx.arc(72, -62, 61 * sweep, 0, Math.PI * 2); ctx.fill();
  } else if (profile.motif === "lunar") {
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 38, 136 * sweep, Math.PI, Math.PI * 2); ctx.stroke();
    for (let index = 0; index < 5; index += 1) {
      ctx.strokeRect(-138 + index * 56, -75 + (index % 2) * 19, 34, 34);
      ctx.beginPath(); ctx.moveTo(-121 + index * 56, -41); ctx.lineTo(-121 + index * 56, 82); ctx.stroke();
    }
  } else {
    ctx.lineCap = "round";
    for (let stroke = 0; stroke < 5; stroke += 1) {
      ctx.lineWidth = 15 - stroke * 2.4;
      ctx.globalAlpha = strength * (.25 + stroke * .12);
      ctx.beginPath(); ctx.moveTo(-164, -72 + stroke * 34); ctx.bezierCurveTo(-74, -104 + stroke * 26, 58, 95 - stroke * 18, 168 * sweep, -49 + stroke * 27); ctx.stroke();
    }
    ctx.globalAlpha = strength; ctx.lineWidth = 3;
    for (let sword = 0; sword < 7; sword += 1) {
      const x = -102 + sword * 34; ctx.save(); ctx.translate(x, -46 + (sword % 2) * 29); ctx.rotate(-.35 + sword * .1); ctx.fillRect(-2, -44 * sweep, 4, 70 * sweep); ctx.restore();
    }
  }
  ctx.restore();
}

function drawUltimateHeroCutIn(presentation, reveal, alpha) {
  const hero = getHeroSprite(presentation.sceneId, presentation.classId);
  if (!hero?.complete || !hero.naturalWidth || !hero.naturalHeight) return false;
  const targetWidth = LOW_POWER_DEVICE ? 126 : 150;
  const targetHeight = LOW_POWER_DEVICE ? 224 : 272;
  const scale = Math.min(targetWidth / hero.naturalWidth, targetHeight / hero.naturalHeight);
  const width = hero.naturalWidth * scale;
  const height = hero.naturalHeight * scale;
  const x = W - width - 8 + (1 - reveal) * 58;
  const y = H * .43 - height * .51;
  ctx.save();
  ctx.globalAlpha = alpha * (.5 + reveal * .5);
  if (allowExpensiveGlow()) { ctx.shadowColor = presentation.primary; ctx.shadowBlur = 18; }
  ctx.drawImage(hero, x, y, width, height);
  ctx.restore();
  return true;
}

function drawUltimateCinematicOverlay() {
  const presentation = game.ultimatePresentation;
  if (!presentation) return;
  const progress = 1 - Math.max(0, presentation.time) / presentation.maxTime;
  const reveal = Math.min(1, progress / .16);
  const release = Math.min(1, Math.max(0, progress - .13) / .34);
  const fade = Math.min(1, presentation.time / .38);
  const alpha = reveal * fade;
  presentation.rendered = true;
  ctx.save();
  ctx.globalAlpha = alpha;
  const shade = LOW_POWER_DEVICE ? "rgba(2,5,9,.7)" : "rgba(2,5,9,.76)";
  ctx.fillStyle = shade;
  ctx.fillRect(0, H * .17, W, H * .38);
  ctx.fillStyle = "rgba(0,0,0,.88)";
  ctx.fillRect(0, 0, W, 22 * reveal);
  ctx.fillRect(0, H - 22 * reveal, W, 22 * reveal);
  ctx.globalCompositeOperation = allowExpensiveGlow() ? "screen" : "source-over";
  drawUltimateThemeMotif(presentation, release, .28 + release * .5);
  ctx.globalCompositeOperation = "source-over";
  presentation.heroRendered = drawUltimateHeroCutIn(presentation, reveal, alpha);

  const panelX = 18 - (1 - reveal) * 54;
  const panelY = H * .245;
  ctx.fillStyle = colorAlpha(presentation.secondary, .13);
  ctx.fillRect(panelX, panelY - 24, 207, 3);
  ctx.fillStyle = presentation.secondary;
  ctx.fillRect(panelX, panelY - 24, 62 + release * 118, 3);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = presentation.primary;
  ctx.font = "950 9px system-ui";
  ctx.fillText(`${presentation.code} / ${presentation.roleCode}`, panelX, panelY - 34);
  ctx.fillStyle = "#ffffff";
  ctx.font = "950 24px system-ui";
  ctx.fillText(presentation.ultimateName, panelX, panelY + 6);
  ctx.fillStyle = colorAlpha(presentation.primary, .92);
  ctx.font = "850 12px system-ui";
  ctx.fillText(`${presentation.title} · ${presentation.roleName}`, panelX, panelY + 28);
  ctx.fillStyle = "rgba(235,246,255,.72)";
  ctx.font = "700 9px system-ui";
  ctx.fillText(presentation.impact, panelX, panelY + 47, 228);
  ctx.strokeStyle = colorAlpha(presentation.primary, .68);
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(panelX, panelY + 60); ctx.lineTo(panelX + 170 * release, panelY + 60); ctx.stroke();
  presentation.motifRendered = true;
  ctx.restore();
}

function drawOpeningIncursionGlyph(profile, progress) {
  ctx.save();
  ctx.strokeStyle = profile.color;
  ctx.fillStyle = colorAlpha(profile.danger, .26);
  ctx.lineWidth = 1.8;
  if (profile.motif === "barricade") {
    for (let row = -1; row <= 1; row += 1) {
      ctx.beginPath(); ctx.moveTo(-19, row * 8 - 5); ctx.lineTo(-8, row * 8); ctx.lineTo(-19, row * 8 + 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, row * 8 - 5); ctx.lineTo(6, row * 8); ctx.lineTo(-5, row * 8 + 5); ctx.stroke();
    }
  } else if (profile.motif === "glacier") {
    ctx.beginPath(); ctx.moveTo(-22, 16); ctx.lineTo(-12, -14); ctx.lineTo(-3, 4); ctx.lineTo(7, -20); ctx.lineTo(21, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (profile.motif === "quarantine") {
    ctx.strokeRect(-20, -20, 40, 40); ctx.fillRect(-5, -15, 10, 30); ctx.fillRect(-15, -5, 30, 10);
  } else if (profile.motif === "warp") {
    for (let ring = 0; ring < 3; ring += 1) { ctx.beginPath(); ctx.ellipse(0, 0, 7 + ring * 7, 18 - ring * 3, -.35 + ring * .28 + progress * .15, 0, Math.PI * 2); ctx.stroke(); }
  } else if (profile.motif === "dust") {
    ctx.beginPath(); ctx.arc(-7, 2, 12, -1.8, 1.5); ctx.arc(5, 0, 17, -1.8, 1.5); ctx.arc(15, 3, 10, -1.8, 1.5); ctx.stroke();
  } else if (profile.motif === "gravity") {
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 23, 8, progress * .4, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 23, 8, Math.PI / 2 + progress * .4, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-23, 12); ctx.bezierCurveTo(-8, -18, 8, 20, 23, -12); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, 15); ctx.moveTo(-6, 9); ctx.lineTo(6, 9); ctx.stroke();
  }
  ctx.restore();
}

function drawOpeningIncursionOverlay() {
  const opening = game.openingSequence;
  if (!opening || opening.time > 3.35 || game.victorySequence || game.ultimatePresentation) return;
  const profile = opening.profile;
  const appear = Math.min(1, opening.time / .28);
  const fade = Math.min(1, (3.35 - opening.time) / .62);
  const alpha = appear * fade;
  const width = Math.min(W - 34, 362);
  const height = 70;
  const x = (W - width) / 2;
  const y = Math.min(H - 198, H * .68);
  const slide = preferences.reduceMotion ? 0 : (1 - appear) * 32;
  opening.rendered = true;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (!LOW_POWER_DEVICE) {
    const edge = ctx.createRadialGradient(W / 2, H / 2, H * .12, W / 2, H / 2, H * .62);
    edge.addColorStop(.55, "rgba(0,0,0,0)"); edge.addColorStop(1, colorAlpha(profile.danger, .11 * alpha));
    ctx.fillStyle = edge; ctx.fillRect(0, 0, W, H);
  }
  ctx.translate(slide, 0);
  ctx.fillStyle = "rgba(3,7,10,.89)";
  ctx.beginPath(); ctx.roundRect(x, y, width, height, 10); ctx.fill();
  ctx.strokeStyle = colorAlpha(profile.color, .72); ctx.lineWidth = 1.25;
  ctx.beginPath(); ctx.roundRect(x, y, width, height, 10); ctx.stroke();
  ctx.fillStyle = profile.danger; ctx.fillRect(x, y + 8, 3, height - 16);
  ctx.fillStyle = colorAlpha(profile.danger, .13); ctx.fillRect(x + 4, y + 1, width * (.18 + appear * .42), 2);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = profile.color; ctx.font = "950 8px system-ui"; ctx.fillText(`${profile.code} · THREAT VECTOR`, x + 16, y + 15);
  ctx.fillStyle = "#ffffff"; ctx.font = "950 17px system-ui"; ctx.fillText(profile.title, x + 16, y + 37);
  ctx.fillStyle = "rgba(235,246,244,.7)"; ctx.font = "750 9px system-ui"; ctx.fillText(profile.detail, x + 16, y + 57);
  ctx.translate(x + width - 39, y + 35);
  drawOpeningIncursionGlyph(profile, opening.time);
  ctx.restore();
}

function drawBattleAtmosphere() {
  const sceneId = game.scene.id;
  ctx.save();
  if (sceneId === "hospital") {
    const scanY = 145 + (ambienceTime * 32) % 560;
    const scan = ctx.createLinearGradient(0, scanY - 22, 0, scanY + 22);
    scan.addColorStop(0, "rgba(87,255,207,0)"); scan.addColorStop(.5, "rgba(87,255,207,.055)"); scan.addColorStop(1, "rgba(87,255,207,0)");
    ctx.fillStyle = scan; ctx.fillRect(0, scanY - 22, W, 44);
    ctx.strokeStyle = "rgba(150,255,229,.12)"; ctx.beginPath(); ctx.moveTo(0, scanY); ctx.lineTo(W, scanY); ctx.stroke();
  } else if (sceneId === "snow") {
    ctx.fillStyle = "rgba(236,251,255,.5)";
    const snowflakes = game.performance.quality < .6 ? 8 : 20;
    for (let i = 0; i < snowflakes; i += 1) {
      const x = (i * 61 + ambienceTime * (7 + i % 4)) % (W + 30) - 15;
      const y = (i * 97 + ambienceTime * (38 + i % 7)) % H;
      ctx.beginPath(); ctx.arc(x, y, 1 + i % 3 * .45, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sceneId === "mars") {
    ctx.fillStyle = "rgba(219,116,65,.035)";
    for (let i = 0; i < 5; i += 1) ctx.fillRect(0, 215 + ((i * 137 + ambienceTime * 23) % 570), W, 2 + i % 2);
  } else if (sceneId === "cultivation") {
    const mist = ctx.createLinearGradient(0, H * .45, W, H * .7);
    mist.addColorStop(0, "rgba(175,233,203,0)"); mist.addColorStop(.5, "rgba(175,233,203,.045)"); mist.addColorStop(1, "rgba(175,233,203,0)");
    ctx.fillStyle = mist; ctx.fillRect(0, H * .35, W, H * .42);
  }
  const vignette = ctx.createRadialGradient(W / 2, H * .49, H * .2, W / 2, H * .49, H * .61);
  vignette.addColorStop(.58, "rgba(0,0,0,0)"); vignette.addColorStop(1, "rgba(0,0,0,.42)");
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H);
  const topShade = ctx.createLinearGradient(0, 90, 0, 250);
  topShade.addColorStop(0, "rgba(0,0,0,.32)"); topShade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = topShade; ctx.fillRect(0, 90, W, 180);
  ctx.restore();
}

function drawDivineAwakeningOverlay() {
  if (!game.divineAwakening && !game.divineOverdrive) return;
  const awakening = game.divineAwakening > 0;
  const intensity = awakening ? Math.min(1, game.divineAwakening / .65) : .42 + Math.sin(ambienceTime * 8) * .08;
  const definition = divineGearDefinitions[game.player.combatClass.id];
  const elapsed = awakening ? 2.15 - game.divineAwakening : 2.15;
  const reveal = awakening ? Math.min(1, elapsed / .32) * Math.min(1, game.divineAwakening / .42) : 0;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const halo = ctx.createRadialGradient(W / 2, H * .51, 18, W / 2, H * .51, awakening ? 260 : 190);
  halo.addColorStop(0, colorAlpha(definition.secondary, .22 * intensity));
  halo.addColorStop(.35, colorAlpha(definition.primary, .13 * intensity));
  halo.addColorStop(1, colorAlpha(definition.primary, 0));
  ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, H * .51);
  ctx.rotate(ambienceTime * (awakening ? 1.4 : .45));
  const rays = awakening ? 18 : 10;
  for (let index = 0; index < rays; index += 1) {
    ctx.rotate(Math.PI * 2 / rays);
    const ray = ctx.createLinearGradient(38, 0, awakening ? 245 : 165, 0);
    ray.addColorStop(0, colorAlpha(index % 2 ? definition.secondary : definition.primary, .28 * intensity));
    ray.addColorStop(1, colorAlpha(definition.primary, 0));
    ctx.fillStyle = ray;
    ctx.beginPath(); ctx.moveTo(35, -2); ctx.lineTo(awakening ? 255 : 175, -8); ctx.lineTo(awakening ? 255 : 175, 8); ctx.lineTo(35, 2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (reveal > 0) {
    ctx.save(); ctx.globalAlpha = reveal; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const plate = ctx.createLinearGradient(52, 0, W - 52, 0); plate.addColorStop(0, colorAlpha(definition.primary, 0)); plate.addColorStop(.22, "rgba(3,8,10,.82)"); plate.addColorStop(.78, "rgba(3,8,10,.82)"); plate.addColorStop(1, colorAlpha(definition.primary, 0));
    ctx.fillStyle = plate; ctx.fillRect(36, H * .37, W - 72, 118);
    ctx.strokeStyle = colorAlpha(definition.primary, .65); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(66, H * .39); ctx.lineTo(W - 66, H * .39); ctx.moveTo(66, H * .49); ctx.lineTo(W - 66, H * .49); ctx.stroke();
    ctx.shadowColor = definition.primary; ctx.shadowBlur = 24; ctx.fillStyle = definition.secondary; ctx.font = "900 38px system-ui"; ctx.fillText(definition.icon, W / 2, H * .405);
    ctx.shadowBlur = 10; ctx.fillStyle = "#fffdf1"; ctx.font = "900 16px system-ui"; ctx.fillText(definition.name, W / 2, H * .45);
    ctx.shadowBlur = 0; ctx.fillStyle = definition.primary; ctx.font = "800 8px system-ui"; ctx.fillText(definition.reveal, W / 2, H * .478);
    ctx.restore();
  }
}

function drawMovementGuide() {
  if (!pointerMove.active || paused) return;
  const distance = Math.hypot(pointerMove.x - (pointerMove.touchMode ? pointerMove.originX : W / 2), pointerMove.y - (pointerMove.touchMode ? pointerMove.originY : H / 2));
  if (distance < 24) return;
  ctx.save(); ctx.translate(pointerMove.x, pointerMove.y);
  ctx.strokeStyle = colorAlpha(game.player.combatClass.color, .55); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, 9 + Math.sin(ambienceTime * 6) * 2, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i += 1) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(20, 0); ctx.stroke(); }
  ctx.fillStyle = colorAlpha(game.player.combatClass.color, .7); ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBackground() {
  const scene = game?.scene || scenes[selectedSceneIndex];
  const colors = scene.colors;
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, colors.top);
  gradient.addColorStop(0.52, colors.mid);
  gradient.addColorStop(1, colors.bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  if (!game) {
    if (scene.id === "city") drawCityBackdrop();
    if (scene.id === "snow") drawSnowBackdrop();
    if (scene.id === "hospital") drawHospitalBackdrop();
    if (scene.id === "orbit") drawOrbitBackdrop();
    if (scene.id === "mars") drawMarsBackdrop();
    if (scene.id === "moon") drawMoonBackdrop();
    if (scene.id === "cultivation") drawCultivationBackdrop();
    drawPerspectiveGrid(colors.grid, scene.id === "hospital" ? 44 : 52);
  } else {
    const floorGlow = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, H * .58);
    floorGlow.addColorStop(0, colorAlpha(colors.grid, .1));
    floorGlow.addColorStop(1, "rgba(0,0,0,.28)");
    ctx.fillStyle = floorGlow; ctx.fillRect(0, 0, W, H);
  }

  ctx.save();
  const ambientCount = game && game.performance.quality < .6 ? 10 : MOBILE_DEVICE ? 18 : 32;
  for (let i = 0; i < ambientCount; i += 1) {
    const x = (i * 71.7 + Math.sin(i * 2.4) * 23) % W;
    const y = (i * 109 + ambienceTime * (scene.id === "snow" ? 18 + i % 7 : 4 + i % 4)) % H;
    ctx.fillStyle = colorAlpha(colors.grid, scene.id === "snow" ? 0.16 : 0.045 + (i % 3) * 0.015);
    ctx.beginPath();
    ctx.arc(x, y, scene.id === "snow" ? 1.5 + i % 2 : 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPerspectiveGrid(color, step) {
  ctx.save();
  ctx.strokeStyle = colorAlpha(color, 0.095);
  ctx.lineWidth = 1;
  for (let y = 136; y < BASE_Y; y += step) {
    const perspective = (y - 95) / (BASE_Y - 95);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    if (perspective > 0.16) {
      for (const direction of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(W / 2, 92);
        ctx.lineTo(W / 2 + direction * perspective * 230, y);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawCityBackdrop() {
  ctx.save();
  ctx.fillStyle = "rgba(2,8,5,.52)";
  const buildings = [[0,58,92],[48,80,128],[112,57,104],[166,74,139],[234,48,111],[281,65,151],[344,54,99]];
  for (const [x, width, height] of buildings) {
    ctx.fillRect(x, 118, width, height);
    ctx.fillStyle = "rgba(174,230,92,.08)";
    for (let wy = 133; wy < 118 + height - 9; wy += 18) {
      for (let wx = x + 8; wx < x + width - 5; wx += 17) ctx.fillRect(wx, wy, 5, 7);
    }
    ctx.fillStyle = "rgba(2,8,5,.52)";
  }
  ctx.strokeStyle = "rgba(137,192,109,.12)";
  ctx.beginPath();
  ctx.moveTo(74, 220); ctx.lineTo(105, 176); ctx.lineTo(115, 222);
  ctx.moveTo(304, 250); ctx.lineTo(328, 196); ctx.lineTo(342, 249);
  ctx.stroke();
  ctx.restore();
}

function drawSnowBackdrop() {
  ctx.save();
  ctx.fillStyle = "rgba(214,241,247,.16)";
  ctx.beginPath();
  ctx.moveTo(0, 280); ctx.lineTo(70, 170); ctx.lineTo(118, 242); ctx.lineTo(193, 125); ctx.lineTo(278, 251); ctx.lineTo(336, 181); ctx.lineTo(W, 260); ctx.lineTo(W, 330); ctx.lineTo(0, 330); ctx.fill();
  ctx.fillStyle = "rgba(238,252,255,.18)";
  ctx.beginPath();
  ctx.moveTo(139, 208); ctx.lineTo(193, 125); ctx.lineTo(233, 188); ctx.lineTo(196, 170); ctx.lineTo(174, 193); ctx.fill();
  ctx.fillStyle = "rgba(238,252,255,.09)";
  for (let i = 0; i < 7; i += 1) {
    const x = 18 + i * 61;
    ctx.beginPath(); ctx.moveTo(x, 315); ctx.lineTo(x + 18, 265 - (i % 2) * 18); ctx.lineTo(x + 36, 315); ctx.fill();
  }
  ctx.restore();
}

function drawHospitalBackdrop() {
  ctx.save();
  ctx.fillStyle = "rgba(220,244,236,.085)";
  ctx.fillRect(0, 122, W, 210);
  ctx.fillStyle = "rgba(5,24,20,.45)";
  ctx.fillRect(20, 157, 82, 157);
  ctx.fillRect(W - 102, 157, 82, 157);
  ctx.strokeStyle = "rgba(126,255,213,.18)";
  ctx.strokeRect(33, 174, 55, 93);
  ctx.strokeRect(W - 88, 174, 55, 93);
  ctx.fillStyle = "rgba(127,255,212,.28)";
  ctx.fillRect(52, 207, 17, 5); ctx.fillRect(58, 201, 5, 17);
  ctx.fillRect(W - 69, 207, 17, 5); ctx.fillRect(W - 63, 201, 5, 17);
  ctx.fillStyle = "rgba(226,255,246,.075)";
  ctx.fillRect(119, 140, 152, 18);
  ctx.restore();
}

function drawOrbitBackdrop() {
  ctx.save();
  for (let i = 0; i < 58; i += 1) {
    const x = (i * 83) % W;
    const y = 100 + (i * 47) % 430;
    ctx.fillStyle = `rgba(220,230,255,${0.18 + (i % 4) * .08})`;
    ctx.fillRect(x, y, i % 7 === 0 ? 1.8 : 1, i % 7 === 0 ? 1.8 : 1);
  }
  const planet = ctx.createRadialGradient(305, 167, 4, 305, 167, 93);
  planet.addColorStop(0, "rgba(90,190,225,.42)");
  planet.addColorStop(.72, "rgba(42,91,164,.28)");
  planet.addColorStop(1, "rgba(42,91,164,0)");
  ctx.fillStyle = planet;
  ctx.beginPath(); ctx.arc(305, 167, 93, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(170,184,255,.12)";
  ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(305, 167, 112, 30, -.35, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawMarsBackdrop() {
  ctx.save();
  ctx.fillStyle = "rgba(60,18,11,.5)";
  ctx.beginPath();
  ctx.moveTo(0, 287); ctx.lineTo(55, 228); ctx.lineTo(89, 258); ctx.lineTo(143, 171); ctx.lineTo(201, 254); ctx.lineTo(263, 203); ctx.lineTo(322, 263); ctx.lineTo(W, 220); ctx.lineTo(W, 330); ctx.lineTo(0, 330); ctx.fill();
  ctx.fillStyle = "rgba(255,157,91,.09)";
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath(); ctx.ellipse(25 + i * 47, 340 + (i % 3) * 53, 12 + i % 4 * 4, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawMoonBackdrop() {
  ctx.save();
  for (let i = 0; i < 44; i += 1) {
    ctx.fillStyle = `rgba(236,236,255,${.15 + (i % 3) * .08})`;
    ctx.fillRect((i * 91) % W, 97 + (i * 53) % 380, 1, 1);
  }
  const earth = ctx.createRadialGradient(78, 172, 3, 78, 172, 48);
  earth.addColorStop(0, "rgba(163,232,255,.75)"); earth.addColorStop(.68, "rgba(70,129,206,.45)"); earth.addColorStop(1, "rgba(60,105,190,0)");
  ctx.fillStyle = earth; ctx.beginPath(); ctx.arc(78, 172, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(17,17,30,.23)";
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath(); ctx.ellipse(30 + i * 51, 341 + (i % 3) * 82, 15 + i % 3 * 4, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawCultivationBackdrop() {
  ctx.save();
  const moon = ctx.createRadialGradient(302, 158, 4, 302, 158, 62);
  moon.addColorStop(0, "rgba(232,255,208,.7)"); moon.addColorStop(.7, "rgba(182,229,194,.22)"); moon.addColorStop(1, "rgba(182,229,194,0)");
  ctx.fillStyle = moon; ctx.beginPath(); ctx.arc(302, 158, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(4,20,16,.58)";
  ctx.beginPath(); ctx.moveTo(0,305); ctx.quadraticCurveTo(54,212,108,275); ctx.quadraticCurveTo(170,164,229,272); ctx.quadraticCurveTo(305,205,390,284); ctx.lineTo(390,370); ctx.lineTo(0,370); ctx.fill();
  ctx.strokeStyle = "rgba(190,255,213,.2)"; ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) { const y = 235 + i * 38; ctx.beginPath(); ctx.moveTo(-20, y); ctx.bezierCurveTo(90, y - 24, 224, y + 25, 420, y - 7); ctx.stroke(); }
  ctx.fillStyle = "rgba(219,255,226,.16)";
  for (let i = 0; i < 13; i += 1) { const x = (i * 71) % W; const y = 130 + (i * 47) % 320; ctx.beginPath(); ctx.ellipse(x, y, 22, 4, -.25, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

function getOpeningEntryProgress(enemy) {
  if (!enemy?.openingEntrant) return 1;
  const age = game.elapsed - (enemy.openingEntryDelay || 0);
  return Math.max(0, Math.min(1, age / Math.max(.01, enemy.openingEntryDuration || 1)));
}

function drawOpeningIncursionMarkers() {
  const opening = game.openingSequence;
  if (!opening || opening.time > 3.35) return;
  const profile = opening.profile;
  const qualityStep = game.performance.quality < .58 ? 2 : 1;
  const entrants = game.enemies.filter((enemy) => enemy.openingEntrant && !enemy.dead);
  for (let index = 0; index < entrants.length; index += qualityStep) {
    const enemy = entrants[index];
    const age = game.elapsed - (enemy.openingEntryDelay || 0);
    if (age < 0 || age > 2.85 || !isWorldPointVisible(enemy.x, enemy.y, 130)) continue;
    const progress = getOpeningEntryProgress(enemy);
    const alpha = Math.min(1, age / .22) * Math.min(1, (2.85 - age) / .65);
    const towardPlayer = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
    enemy.openingEntryRendered = true;
    opening.motifRendered = true;
    ctx.save();
    ctx.translate(enemy.x, enemy.y + enemy.size * .72);
    ctx.rotate(towardPlayer);
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const laneLength = 76 + progress * 34;
    const width = 18 + enemy.size * .48;
    if (profile.motif === "barricade") {
      ctx.strokeStyle = colorAlpha(profile.danger, .82); ctx.lineWidth = 3;
      for (let chevron = 0; chevron < 3; chevron += 1) {
        const x = 18 + chevron * 25 + progress * 8;
        ctx.beginPath(); ctx.moveTo(x - 9, -width * .42); ctx.lineTo(x + 4, 0); ctx.lineTo(x - 9, width * .42); ctx.stroke();
      }
      ctx.strokeStyle = colorAlpha(profile.color, .34); ctx.lineWidth = 1.4; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(-26, -width); ctx.lineTo(laneLength, -width); ctx.moveTo(-26, width); ctx.lineTo(laneLength, width); ctx.stroke(); ctx.setLineDash([]);
    } else if (profile.motif === "glacier") {
      ctx.fillStyle = colorAlpha(profile.color, .22); ctx.strokeStyle = colorAlpha(profile.color, .76); ctx.lineWidth = 1.5;
      for (let shard = 0; shard < 5; shard += 1) {
        const x = -12 + shard * 23;
        const h = 9 + (shard % 3) * 6;
        ctx.beginPath(); ctx.moveTo(x, 7); ctx.lineTo(x + 8, -h); ctx.lineTo(x + 15, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-22, 10); ctx.quadraticCurveTo(30, -15, laneLength, 5); ctx.stroke();
    } else if (profile.motif === "quarantine") {
      ctx.strokeStyle = colorAlpha(profile.color, .76); ctx.lineWidth = 2;
      ctx.strokeRect(2, -width, 38, width * 2);
      ctx.fillStyle = colorAlpha(profile.danger, .72); ctx.fillRect(15, -11, 12, 22); ctx.fillRect(10, -6, 22, 12);
      ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(46, 0); ctx.lineTo(laneLength, 0); ctx.stroke(); ctx.setLineDash([]);
    } else if (profile.motif === "warp") {
      ctx.strokeStyle = colorAlpha(profile.color, .74); ctx.lineWidth = 2;
      for (let ring = 0; ring < 3; ring += 1) {
        const x = 2 + ring * 24 + progress * 8;
        ctx.beginPath(); ctx.ellipse(x, 0, 6 + ring * 2, width * (.76 - ring * .11), 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = colorAlpha(profile.danger, .46); ctx.beginPath(); ctx.moveTo(-24, -width * .55); ctx.lineTo(laneLength, 0); ctx.lineTo(-24, width * .55); ctx.stroke();
    } else if (profile.motif === "dust") {
      ctx.strokeStyle = colorAlpha(profile.color, .66); ctx.lineWidth = 3;
      for (let plume = 0; plume < 3; plume += 1) {
        ctx.beginPath(); ctx.arc(4 + plume * 25, (plume - 1) * 8, 13 + plume * 4, -1.7, 1.45); ctx.stroke();
      }
      ctx.strokeStyle = colorAlpha(profile.danger, .7); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(24, -10); ctx.lineTo(52, 8); ctx.lineTo(laneLength, -4); ctx.stroke();
    } else if (profile.motif === "gravity") {
      ctx.strokeStyle = colorAlpha(profile.color, .74); ctx.lineWidth = 1.7;
      for (let orbit = 0; orbit < 3; orbit += 1) {
        ctx.beginPath(); ctx.ellipse(25 + orbit * 15, 0, 20 + orbit * 10, 7 + orbit * 4, orbit * .22, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = profile.danger; ctx.beginPath(); ctx.arc(25 + progress * 24, 0, 3.4, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = colorAlpha(profile.color, .72); ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-20, 11); ctx.bezierCurveTo(18, -18, 54, 20, laneLength, -8); ctx.stroke();
      ctx.strokeStyle = colorAlpha(profile.danger, .82); ctx.lineWidth = 2;
      for (let sword = 0; sword < 3; sword += 1) {
        const x = 18 + sword * 26; ctx.save(); ctx.translate(x, (sword - 1) * 7); ctx.rotate(-.25);
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(12, 0); ctx.moveTo(7, -4); ctx.lineTo(12, 0); ctx.lineTo(7, 4); ctx.stroke(); ctx.restore();
      }
    }
    ctx.restore();
  }
}

function getBossCinematicEnvelope() {
  const cinematic = game?.bossCinematic;
  if (!cinematic || !game.boss || game.boss.dead || cinematic.bossId !== game.boss.id) return 0;
  const progress = Math.max(0, Math.min(1, cinematic.time / Math.max(.01, cinematic.duration)));
  return Math.sin(progress * Math.PI);
}

function drawBossCinematicGround() {
  const boss = game.boss;
  const cinematic = game.bossCinematic;
  const envelope = getBossCinematicEnvelope();
  if (!boss || !cinematic || envelope <= .01) return;
  const s = Math.max(34, boss.size);
  const color = getBossSignature().color;
  const pulse = .82 + envelope * .32;
  ctx.save();
  ctx.translate(boss.x, boss.y - s * .08);
  const focusHalo = ctx.createRadialGradient(0, -s * .12, s * .18, 0, -s * .12, s * 1.95);
  focusHalo.addColorStop(0, `rgba(2,4,8,${.66 * envelope})`);
  focusHalo.addColorStop(.58, `rgba(2,4,8,${.42 * envelope})`);
  focusHalo.addColorStop(.82, colorAlpha(color, .12 * envelope));
  focusHalo.addColorStop(1, colorAlpha(color, 0));
  ctx.fillStyle = focusHalo; ctx.beginPath(); ctx.ellipse(0, 0, s * 2.05, s * 2.35, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(boss.x, boss.y + s * .72);
  ctx.scale(pulse, pulse * .55);
  ctx.globalAlpha = envelope * (LOW_POWER_DEVICE ? .58 : .78);
  ctx.strokeStyle = color; ctx.fillStyle = colorAlpha(color, .12); ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.ellipse(0, 0, s * 1.58, s * 1.1, 0, 0, Math.PI * 2); ctx.fill();
  if (game.scene.id === "city") {
    ctx.lineWidth = 4;
    for (let crack = 0; crack < 7; crack += 1) { const angle = crack / 7 * Math.PI * 2 + boss.sway; const radius = s * (1.15 + (crack % 3) * .18); ctx.beginPath(); ctx.moveTo(Math.cos(angle) * s * .2, Math.sin(angle) * s * .16); ctx.lineTo(Math.cos(angle + .13) * radius * .58, Math.sin(angle + .13) * radius * .58); ctx.lineTo(Math.cos(angle - .08) * radius, Math.sin(angle - .08) * radius); ctx.stroke(); }
  } else if (game.scene.id === "snow") {
    ctx.lineWidth = 2.5;
    for (let shard = 0; shard < 8; shard += 1) { const angle = shard / 8 * Math.PI * 2; ctx.save(); ctx.rotate(angle); ctx.beginPath(); ctx.moveTo(s * .4, 0); ctx.lineTo(s * 1.48, -s * .2); ctx.lineTo(s * 1.18, s * .18); ctx.closePath(); ctx.stroke(); ctx.restore(); }
  } else if (game.scene.id === "hospital") {
    ctx.lineWidth = 2.5;
    for (let cell = 0; cell < 6; cell += 1) { const angle = cell / 6 * Math.PI * 2; const x = Math.cos(angle) * s * .76; const y = Math.sin(angle) * s * .55; ctx.beginPath(); ctx.arc(x, y, s * .24, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x * .25, y * .25); ctx.lineTo(x, y); ctx.stroke(); }
  } else if (game.scene.id === "orbit") {
    ctx.lineWidth = 3;
    for (let rail = 0; rail < 3; rail += 1) { const radius = s * (.62 + rail * .38); ctx.setLineDash([s * .28, s * .16]); ctx.lineDashOffset = rail * 11 - ambienceTime * 18; ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * .7, rail * .16, 0, Math.PI * 2); ctx.stroke(); }
    ctx.setLineDash([]);
  } else if (game.scene.id === "mars") {
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-s * 1.55, -s * .24); ctx.lineTo(-s * .78, s * .08); ctx.lineTo(-s * .23, -s * .12); ctx.lineTo(s * .28, s * .17); ctx.lineTo(s * .82, -s * .05); ctx.lineTo(s * 1.58, s * .2); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-s * .45, -s * .08); ctx.lineTo(-s * .78, -s * .58); ctx.moveTo(s * .34, s * .12); ctx.lineTo(s * .62, s * .58); ctx.stroke();
  } else if (game.scene.id === "moon") {
    ctx.lineWidth = 2.5;
    for (let ring = 0; ring < 4; ring += 1) { ctx.globalAlpha = envelope * (.76 - ring * .12); ctx.beginPath(); ctx.ellipse(0, 0, s * (.42 + ring * .36), s * (.3 + ring * .23), ring * .1, 0, Math.PI * 2); ctx.stroke(); }
  } else {
    ctx.lineWidth = 5;
    for (let sword = 0; sword < 6; sword += 1) { ctx.save(); ctx.rotate(sword / 6 * Math.PI * 2 + ambienceTime * .08); ctx.beginPath(); ctx.moveTo(s * .55, 0); ctx.lineTo(s * 1.42, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * 1.22, -s * .16); ctx.lineTo(s * 1.48, 0); ctx.lineTo(s * 1.22, s * .16); ctx.stroke(); ctx.restore(); }
  }
  ctx.restore();
  cinematic.groundRendered = true;
}

function drawBattlefield() {
  ctx.save();
  const sequence = game.victorySequence;
  const focusProgress = sequence ? Math.min(1, sequence.time / .55) : 0;
  const cinematic = game.bossCinematic;
  const cinematicEnvelope = getBossCinematicEnvelope();
  const cinematicComfort = preferences.reduceMotion ? .38 : 1;
  game.actorClarity = {
    active: false,
    pressure: 0,
    playerRestored: false,
    bossRestored: false,
    matteRendered: false,
    theme: game.scene.id,
  };
  const cinematicBlend = cinematic && game.boss ? cinematicEnvelope * (cinematic.type === "entrance" ? .68 : .36) * cinematicComfort : 0;
  const focusX = sequence && game.bossDemise ? game.player.x + (game.bossDemise.x - game.player.x) * .38 * focusProgress : game.boss ? game.player.x + (game.boss.x - game.player.x) * cinematicBlend : game.player.x;
  const focusY = sequence && game.bossDemise ? game.player.y + (game.bossDemise.y - game.player.y) * .32 * focusProgress : game.boss ? game.player.y + (game.boss.y - game.player.y) * cinematicBlend : game.player.y;
  const zoom = (game.camera?.zoom || 1) * (sequence ? 1 + .045 * focusProgress : 1 + cinematicEnvelope * (preferences.reduceMotion ? .018 : .065));
  if (cinematic && cinematicEnvelope > .01) {
    cinematic.cameraRendered = true;
    cinematic.focusBlend = cinematicBlend;
    cinematic.screenBossY = H / 2 + (game.boss.y - focusY) * zoom;
    cinematic.screenPlayerY = H / 2 + (game.player.y - focusY) * zoom;
  }
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusX, -focusY);
  drawWorldDecor();
  drawOpeningIncursionMarkers();
  for (const scar of game.bossScars) if (isWorldPointVisible(scar.x, scar.y, scar.radius + 30)) drawBossScar(scar);
  drawBossCinematicGround();
  for (const bridge of game.bossAttackBridges) drawBossAttackBridge(bridge, "ground");
  for (const warning of game.bossWarnings) if (!warning.detonated) drawBossAttackBridge(warning, "ground");
  for (const wave of game.shockwaves) {
    if (!isWorldPointVisible(wave.x, wave.y, wave.radius + 24)) continue;
    ctx.save();
    ctx.translate(wave.x, wave.y);
    ctx.beginPath();
    ctx.ellipse(0, 0, wave.radius, wave.radius * (wave.ellipse || 1), 0, 0, Math.PI * 2);
    ctx.strokeStyle = colorAlpha(wave.color, Math.min(0.8, wave.life * 1.6));
    ctx.lineWidth = wave.lineWidth || (wave.color === "#66f5d2" ? 5 : 3);
    if (wave.lineWidth >= 6 && game.performance.quality > .58 && allowExpensiveGlow()) { ctx.shadowColor = wave.color; ctx.shadowBlur = 12; }
    ctx.stroke();
    ctx.restore();
  }

  for (const zone of game.derivedZones) if (isWorldPointVisible(zone.x, zone.y, zone.radius + 24)) drawDerivedRitualZone(zone);
  for (const mark of game.groundMarks) if (isWorldPointVisible(mark.x, mark.y, 28)) drawGroundMark(mark);
  for (const corpse of game.corpses) if (isWorldPointVisible(corpse.x, corpse.y, corpse.size + 34)) drawCorpse(corpse);
  for (const drop of game.xpDrops) if (isWorldPointVisible(drop.x, drop.y, 24)) drawXpDrop(drop);
  for (const drop of game.gearDrops) if (isWorldPointVisible(drop.x, drop.y, 54)) drawGearDrop(drop);
  for (const kit of game.medkits) if (isWorldPointVisible(kit.x, kit.y, 28)) drawMedkit(kit);
  drawDivineDelivery();
  for (const warning of game.bossWarnings) if (isWorldPointVisible(warning.x, warning.y, warning.radius + 24)) drawBossWarning(warning);
  // Boss debris belongs to the terrain impact layer. Rendering it before the
  // actor stack preserves the force of the explosion without erasing the
  // controlled character at the exact moment the player needs to recover.
  const particleStep = game.performance?.quality < .65 ? 2 : 1;
  for (let index = 0; index < game.particles.length; index += particleStep) {
    const particle = game.particles[index];
    if (particle.bossImpact && isWorldPointVisible(particle.x, particle.y, 28)) drawCombatParticle(particle);
  }
  // Player and enemies share one Canvas2D actor layer. Sorting by their
  // ground-contact point makes feet, shadows and bodies occlude naturally.
  const petPosition = game.player.companionPet ? getCompanionPetPosition() : null;
  const companionActor = petPosition ? (game.companionRenderActor ||= { companion: true }) : null;
  if (companionActor) Object.assign(companionActor, petPosition);
  const actors = game.renderActors ||= [];
  actors.length = 0;
  game.enemyArticulationRendered = 0;
  for (const enemy of game.enemies) {
    if (!isWorldPointVisible(enemy.x, enemy.y, enemy.size + 48)) continue;
    enemy.locomotionPoseRendered = false;
    enemy.footPlantRendered = false;
    enemy.meleeAttackPoseRendered = false;
    enemy.meleeAttackStageRendered = "idle";
    enemy.meleeCueRendered = false;
    enemy.meleeActionRendered = false;
    actors.push(enemy);
  }
  actors.push(game.player);
  if (companionActor) actors.push(companionActor);
  actors.sort((a, b) => {
    const aDepth = a === game.player ? a.y + 30 : a.companion ? a.y + 19 : a.y + a.size * .92;
    const bDepth = b === game.player ? b.y + 30 : b.companion ? b.y + 19 : b.y + b.size * .92;
    return aDepth - bDepth;
  });
  for (const actor of actors) {
    drawActorGrounding(actor);
    if (actor === game.player) {
      drawUpgradeAura(game.player);
      drawBase();
      drawClassAttackAnimation(game.player, game.player.attackAnim);
    }
    else if (actor.companion) drawCompanionPet();
    else drawEnemy(actor);
  }
  for (const warning of game.bossWarnings) if (!warning.detonated) drawBossAttackBridge(warning, "origin");
  if (game.bossDemise) drawBossDemise(game.bossDemise);
  for (const projectile of game.enemyProjectiles) if (isWorldPointVisible(projectile.x, projectile.y, 36)) drawEnemyProjectile(projectile);
  for (const bullet of game.bullets) if (isWorldPointVisible(bullet.x, bullet.y, 48)) drawBullet(bullet);
  for (const burst of game.impactBursts) if (isWorldPointVisible(burst.x, burst.y, 54)) drawImpactBurst(burst);
  if (game.rangerFinisher && isWorldPointVisible(game.rangerFinisher.x, game.rangerFinisher.y, 120)) drawRangerFinisher(game.rangerFinisher);
  for (const lightning of game.lightnings) if (isWorldPointVisible(lightning.x, lightning.y, 80)) drawLightning(lightning);
  drawUltimateEffect();
  for (let index = 0; index < game.particles.length; index += particleStep) {
    const particle = game.particles[index];
    if (!particle.bossImpact && isWorldPointVisible(particle.x, particle.y, 28)) drawCombatParticle(particle);
  }
  // Boss danger information is deliberately rendered after combat VFX. The
  // ground wash still sits below actors, while this final outline cannot be
  // buried by ultimate particles, projectiles or impact flashes.
  for (const warning of game.bossWarnings) {
    if (isWorldPointVisible(warning.x, warning.y, warning.radius + 38)) drawBossWarningOverlay(warning);
  }
  drawActorClarityPass();
  ctx.globalAlpha = 1;
  for (const floater of game.floaters) if (isWorldPointVisible(floater.x, floater.y, 40)) drawFloater(floater);
  ctx.restore();
}

function getActorClarityPressure() {
  let primaryCount = 0;
  let secondaryCount = 0;
  let impactCount = 0;
  for (const warning of game.bossWarnings) {
    if (warning.detonated) {
      if (warning.life > 0) impactCount += 1;
    } else if (warning.warningRole === "secondary") secondaryCount += 1;
    else primaryCount += 1;
  }
  if (!primaryCount && !secondaryCount && !impactCount) return 0;
  return Math.min(1, .42 + primaryCount * .18 + secondaryCount * .09 + impactCount * .12);
}

function drawActorClarityMatte(actor, role, pressure) {
  const isPlayer = role === "player";
  const sceneId = game.scene.id;
  const size = isPlayer ? (sceneId === "orbit" ? 58 : sceneId === "cultivation" ? 54 : 48) : actor.size * 1.36;
  const centerY = isPlayer ? -7 : -actor.size * .24;
  const alpha = (LOW_POWER_DEVICE ? .2 : .27) * pressure;
  ctx.save(); ctx.translate(actor.x, actor.y);
  const matte = ctx.createRadialGradient(0, centerY, size * .12, 0, centerY, size);
  matte.addColorStop(0, `rgba(2,4,7,${alpha})`);
  matte.addColorStop(.58, `rgba(2,4,7,${alpha * .82})`);
  matte.addColorStop(1, "rgba(2,4,7,0)");
  ctx.fillStyle = matte;
  ctx.beginPath(); ctx.ellipse(0, centerY, size * .76, size, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawActorClarityRim(actor, role, pressure) {
  const isPlayer = role === "player";
  const color = isPlayer ? game.scene.colors.shot : getBossSignature().color;
  const size = isPlayer ? (game.scene.id === "orbit" ? 52 : 45) : actor.size * 1.18;
  const centerY = isPlayer ? -6 : -actor.size * .22;
  ctx.save(); ctx.translate(actor.x, actor.y + centerY);
  ctx.globalAlpha = (LOW_POWER_DEVICE ? .62 : .78) * pressure;
  ctx.strokeStyle = color;
  ctx.lineWidth = isPlayer ? 1.45 : 1.8;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * size * .54, -size * .62);
    ctx.quadraticCurveTo(side * size * .75, -size * .12, side * size * .6, size * .48);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(side * size * .42, size * .62);
    ctx.lineTo(side * size * .18, size * .82);
    ctx.stroke();
  }
  if (isPlayer) {
    ctx.strokeStyle = colorAlpha(game.scene.colors.hit, .88);
    ctx.beginPath(); ctx.arc(0, size * .56, size * .52, .18, Math.PI - .18); ctx.stroke();
  } else {
    ctx.strokeStyle = colorAlpha(color, .76);
    ctx.beginPath(); ctx.arc(0, -size * .35, size * .72, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  }
  ctx.restore();
}

function drawActorClarityPass() {
  const pressure = getActorClarityPressure();
  if (pressure <= 0) return;
  const state = game.actorClarity;
  state.active = true;
  state.pressure = Number(pressure.toFixed(2));
  const playerThreatened = game.bossWarnings.some((warning) => {
    const distance = Math.hypot(warning.x - game.player.x, warning.y - game.player.y);
    return distance <= warning.radius + 42;
  });
  const bossVisible = game.boss && !game.boss.dead && isWorldPointVisible(game.boss.x, game.boss.y, game.boss.size + 48);

  if (playerThreatened) {
    drawActorClarityMatte(game.player, "player", pressure);
    drawPlayerBodyOnly();
    drawActorClarityRim(game.player, "player", pressure);
    state.playerRestored = true;
    state.matteRendered = true;
  }
  if (bossVisible) {
    drawActorClarityMatte(game.boss, "boss", pressure);
    drawEnemy(game.boss, true);
    drawActorClarityRim(game.boss, "boss", pressure);
    state.bossRestored = true;
    state.matteRendered = true;
  }
}

function isWorldPointVisible(x, y, margin = 72) {
  const zoom = game?.camera?.zoom || 1;
  return Math.abs(x - game.player.x) <= W / (2 * zoom) + margin
    && Math.abs(y - game.player.y) <= H / (2 * zoom) + margin;
}

function drawActorGrounding(actor) {
  const isPlayer = actor === game.player;
  const isCompanion = actor.companion;
  const size = isPlayer ? 31 : isCompanion ? 18 : Math.max(15, actor.size * .82);
  const x = actor.x;
  const y = actor.y + (isPlayer ? 28 : isCompanion ? 16 : actor.size * .72);
  const sceneId = game.scene.id;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = sceneId === "snow" || sceneId === "moon" ? "rgba(18,28,43,.2)" : "rgba(0,0,0,.32)";
  ctx.beginPath(); ctx.ellipse(0, 0, size, size * .29, 0, 0, Math.PI * 2); ctx.fill();
  if (game.performance.quality < .58 && !isPlayer && !isCompanion && actor.type !== "boss") { ctx.restore(); return; }
  ctx.lineWidth = isPlayer ? 1.8 : 1;
  if (sceneId === "city") {
    ctx.strokeStyle = colorAlpha(isPlayer ? game.player.combatClass.color : "#8ab37e", isPlayer ? .3 : .12);
    ctx.beginPath(); ctx.ellipse(0, 1, size * 1.06, size * .25, 0, 0, Math.PI * 2); ctx.stroke();
    if (isPlayer) { ctx.globalAlpha = .16; ctx.fillStyle = game.player.combatClass.color; ctx.fillRect(-2, 2, 4, 17); }
  } else if (sceneId === "snow") {
    ctx.strokeStyle = "rgba(229,250,255,.48)";
    ctx.beginPath(); ctx.ellipse(0, 0, size * 1.06, size * .31, 0, Math.PI * .08, Math.PI * .92); ctx.stroke();
    if (!isCompanion) { ctx.strokeStyle = "rgba(104,181,208,.2)"; ctx.beginPath(); ctx.moveTo(-size * .7, 4); ctx.lineTo(size * .75, 1); ctx.stroke(); }
  } else if (sceneId === "hospital") {
    ctx.strokeStyle = colorAlpha(isPlayer ? "#72ffd0" : actor.color || "#7ee8cb", isPlayer ? .34 : .16);
    ctx.beginPath(); ctx.ellipse(0, 0, size * 1.12, size * .31, 0, 0, Math.PI * 2); ctx.stroke();
    if (isPlayer) { ctx.globalAlpha = .18; ctx.fillStyle = "#dffff8"; ctx.fillRect(-1.5, -7, 3, 14); ctx.fillRect(-7, -1.5, 14, 3); }
  } else if (sceneId === "orbit") {
    const accent = isPlayer ? game.player.combatClass.color : actor.color || "#8f8dff";
    ctx.strokeStyle = colorAlpha(accent, isPlayer ? .46 : .18); ctx.setLineDash([5, 7]);
    ctx.beginPath(); ctx.ellipse(0, 0, size * 1.2, size * .38, ambienceTime * .25, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = colorAlpha(accent, .1); ctx.beginPath(); ctx.ellipse(0, 0, size * .72, size * .2, 0, 0, Math.PI * 2); ctx.fill();
  } else if (sceneId === "mars") {
    ctx.strokeStyle = "rgba(255,172,102,.28)"; ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.ellipse(0, 0, size * 1.13, size * .34, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    if (isPlayer) { ctx.fillStyle = "rgba(255,121,67,.16)"; for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.arc(-size + i * size * .62, 2 + (i % 2) * 3, 2, 0, Math.PI * 2); ctx.fill(); } }
  } else if (sceneId === "moon") {
    ctx.strokeStyle = "rgba(222,224,255,.34)"; ctx.beginPath(); ctx.ellipse(0, 0, size * 1.08, size * .32, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(137,242,255,.16)"; ctx.beginPath(); ctx.ellipse(0, 0, size * .72, size * .18, 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    const accent = isPlayer ? game.player.combatClass.color : actor.color || "#a8e9c0";
    ctx.strokeStyle = colorAlpha(accent, isPlayer ? .42 : .16); ctx.rotate(ambienceTime * (isPlayer ? .22 : -.1));
    ctx.beginPath(); for (let i = 0; i <= 6; i += 1) { const angle = i / 6 * Math.PI * 2; const radius = size * (i % 2 ? .74 : 1.08); if (!i) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius * .28); else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius * .28); } ctx.stroke();
  }
  ctx.restore();
}

function drawCombatParticle(particle) {
  const alpha = Math.min(1, particle.life / .18);
  ctx.save(); ctx.translate(particle.x, particle.y); ctx.rotate(particle.rotation || 0); ctx.globalAlpha = alpha;
  ctx.fillStyle = particle.color; ctx.strokeStyle = particle.color;
  if (game.performance.quality > .58 && allowExpensiveGlow()) { ctx.shadowColor = particle.color; ctx.shadowBlur = particle.shape ? 6 : 2; }
  else if (game.showcase) ctx.globalCompositeOperation = "lighter";
  if (particle.shape === "spark") {
    ctx.lineWidth = Math.max(1, particle.size * .55); ctx.beginPath(); ctx.moveTo(-particle.size * 2.6, 0); ctx.lineTo(particle.size * 2.6, 0); ctx.stroke();
  } else if (particle.shape === "shard") {
    ctx.beginPath(); ctx.moveTo(particle.size * 2.1, 0); ctx.lineTo(-particle.size, -particle.size * .72); ctx.lineTo(-particle.size * .45, particle.size * .8); ctx.closePath(); ctx.fill();
  } else if (particle.shape === "glyph") {
    ctx.fillRect(-particle.size * 1.5, -particle.size * .45, particle.size * 3, particle.size * .9);
  } else if (particle.shape === "chip") {
    ctx.fillRect(-particle.size, -particle.size * .55, particle.size * 2, particle.size * 1.1);
  } else {
    ctx.beginPath(); ctx.arc(0, 0, particle.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function scarNoise(seed, index) {
  return Math.sin(seed * 12.9898 + index * 78.233) * .5 + .5;
}

function drawBossScar(scar) {
  const r = scar.radius;
  const fade = scar.life < 9 ? scar.life / 9 : 1;
  ctx.save();
  ctx.translate(scar.x, scar.y);
  ctx.rotate(scar.rotation);
  ctx.globalAlpha = Math.max(0, fade);

  const crater = (inner, rim, stretch = .68) => {
    const gradient = ctx.createRadialGradient(-r * .12, -r * .12, r * .08, 0, 0, r);
    gradient.addColorStop(0, inner);
    gradient.addColorStop(.56, colorAlpha(inner, .92));
    gradient.addColorStop(.74, colorAlpha(rim, .72));
    gradient.addColorStop(1, colorAlpha(rim, 0));
    ctx.fillStyle = gradient;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * stretch, 0, 0, Math.PI * 2); ctx.fill();
  };
  const cracks = (color, count = 11, length = 1) => {
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, r * .018);
    for (let i = 0; i < count; i += 1) {
      const angle = i / count * Math.PI * 2 + scarNoise(scar.seed, i) * .34;
      const start = r * (.36 + scarNoise(scar.seed, i + 20) * .12);
      const end = r * (.72 + scarNoise(scar.seed, i + 40) * .28) * length;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * start, Math.sin(angle) * start * .68);
      const mid = (start + end) * .56;
      ctx.lineTo(Math.cos(angle + .09) * mid, Math.sin(angle + .09) * mid * .68);
      ctx.lineTo(Math.cos(angle - .04) * end, Math.sin(angle - .04) * end * .68);
      ctx.stroke();
    }
  };

  if (scar.type === "snowCrater") {
    crater("#173c54", "#dff8ff", .62);
    ctx.strokeStyle = "rgba(244,253,255,.92)"; ctx.lineWidth = r * .12;
    ctx.beginPath(); ctx.ellipse(0, -r * .04, r * .82, r * .49, 0, Math.PI * .08, Math.PI * .92); ctx.stroke();
    ctx.strokeStyle = "rgba(89,150,178,.76)"; ctx.lineWidth = r * .035;
    for (let i = 0; i < 7; i += 1) {
      const a = i / 7 * Math.PI * 2; const d = r * (.7 + scarNoise(scar.seed, i) * .18);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d * .61); ctx.lineTo(Math.cos(a) * d * 1.16, Math.sin(a) * d * .72); ctx.stroke();
    }
  } else if (scar.type === "ruins") {
    crater("#090b0b", "#625c52", .67);
    cracks("rgba(13,15,15,.94)", 13, 1.18);
    for (let i = 0; i < 14; i += 1) {
      const a = i / 14 * Math.PI * 2 + scarNoise(scar.seed, i) * .45;
      const d = r * (.54 + scarNoise(scar.seed, i + 9) * .38);
      const size = r * (.07 + scarNoise(scar.seed, i + 31) * .09);
      ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d * .66); ctx.rotate(a + scarNoise(scar.seed, i + 55));
      ctx.fillStyle = i % 3 ? "#504d45" : "#777267"; ctx.fillRect(-size, -size * .38, size * 2, size * .76);
      if (i % 4 === 0) { ctx.strokeStyle = "#b8644b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(size * 1.5, -size * .7); ctx.stroke(); }
      ctx.restore();
    }
  } else if (scar.type === "hullBreach") {
    crater("#02030a", "#586076", .7);
    ctx.fillStyle = "#02040a"; ctx.beginPath(); ctx.ellipse(0, 0, r * .48, r * .34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,122,73,.78)"; ctx.lineWidth = r * .045; ctx.shadowColor = "#ff633d"; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(0, 0, r * .53, r * .38, 0, .15, Math.PI * 1.86); ctx.stroke(); ctx.shadowBlur = 0;
    cracks("rgba(117,192,255,.7)", 12, 1.12);
    for (let i = 0; i < 10; i += 1) {
      const a = i / 10 * Math.PI * 2; const d = r * .65;
      ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d * .68); ctx.rotate(a);
      ctx.fillStyle = i % 2 ? "#97a6c2" : "#3b4459";
      ctx.beginPath(); ctx.moveTo(-r * .12, -r * .07); ctx.lineTo(r * .16, 0); ctx.lineTo(-r * .1, r * .08); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.strokeStyle = "rgba(255,197,77,.66)"; ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.ellipse(0, 0, r * .9, r * .6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  } else if (scar.type === "bioBreach") {
    crater("#24101b", "#6c3048", .66);
    cracks("rgba(255,104,139,.76)", 12, 1.08);
    ctx.strokeStyle = "rgba(106,255,211,.6)"; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(0, 0, r * (.26 + i * .16), i * .8, i * .8 + Math.PI * 1.25); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,69,115,.48)";
    for (let i = 0; i < 9; i += 1) { const a = scarNoise(scar.seed, i) * Math.PI * 2; const d = scarNoise(scar.seed, i + 14) * r * .64; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d * .65, r * (.025 + scarNoise(scar.seed, i + 38) * .045), 0, Math.PI * 2); ctx.fill(); }
  } else if (scar.type === "moltenCrater") {
    crater("#180908", "#71321f", .65);
    cracks("rgba(255,91,38,.84)", 14, 1.12);
    ctx.strokeStyle = "#ff9e43"; ctx.lineWidth = r * .035; ctx.shadowColor = "#ff5228"; ctx.shadowBlur = 14;
    for (let i = 0; i < 5; i += 1) { const a = i * 1.21; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .12, Math.sin(a) * r * .08); ctx.quadraticCurveTo(Math.cos(a + .35) * r * .36, Math.sin(a + .35) * r * .22, Math.cos(a) * r * .58, Math.sin(a) * r * .38); ctx.stroke(); }
  } else if (scar.type === "lunarCrater") {
    crater("#171824", "#8c8d9d", .63);
    ctx.strokeStyle = "rgba(225,226,240,.58)"; ctx.lineWidth = r * .09;
    ctx.beginPath(); ctx.ellipse(-r * .03, -r * .04, r * .76, r * .43, 0, Math.PI * 1.08, Math.PI * 1.88); ctx.stroke();
    cracks("rgba(35,35,51,.8)", 10, 1.1);
  } else {
    crater("#071410", "#49725c", .68);
    cracks("rgba(255,216,115,.56)", 12, 1.05);
    ctx.strokeStyle = "rgba(255,219,123,.74)"; ctx.lineWidth = 3; ctx.shadowColor = "#ffe191"; ctx.shadowBlur = 9;
    for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(0, 0, r * (.24 + i * .18), i * .55, i * .55 + Math.PI * 1.45); ctx.stroke(); }
    for (let i = 0; i < 8; i += 1) { const a = i / 8 * Math.PI * 2; ctx.save(); ctx.translate(Math.cos(a) * r * .55, Math.sin(a) * r * .37); ctx.rotate(a); ctx.fillStyle = "rgba(255,231,155,.8)"; ctx.fillRect(-5, -2, 10, 4); ctx.restore(); }
  }
  const age = scar.age || 0;
  const ignition = Math.max(0, 1 - age / (scar.source === "weapon" ? 1.1 : 4.2));
  if (ignition > 0) {
    const glowColor = scar.color || getBossImpactSpec(scar.sceneId).color;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = ignition * (.42 + (scar.intensity || 1) * .24);
    ctx.strokeStyle = glowColor;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 12 + ignition * 22;
    ctx.lineWidth = Math.max(2, r * .024);
    const veins = game.performance.quality < .65 ? 6 : 11;
    for (let index = 0; index < veins; index += 1) {
      const angle = index / veins * Math.PI * 2 + scarNoise(scar.seed, index) * .38;
      const pulse = .72 + Math.sin(ambienceTime * 8 + index * 1.7) * .12;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r * .16, Math.sin(angle) * r * .1);
      ctx.lineTo(Math.cos(angle + .12) * r * .44 * pulse, Math.sin(angle + .12) * r * .29 * pulse);
      ctx.lineTo(Math.cos(angle - .05) * r * (.68 + scarNoise(scar.seed, index + 40) * .24), Math.sin(angle - .05) * r * (.43 + scarNoise(scar.seed, index + 40) * .18));
      ctx.stroke();
    }
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1.5, r * .012);
    ctx.beginPath(); ctx.ellipse(0, 0, r * (.46 + age * .18), r * (.29 + age * .09), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function getBossDangerPolygon(warning, scale = 1) {
  const r = warning.radius * scale;
  const shape = warning.telegraph || getBossImpactSpec(warning.sceneId).telegraph;
  if (shape === "collapseGrid") {
    const c = r * .22;
    return [[-r + c, -r], [r - c, -r], [r, -r + c], [r, r - c], [r - c, r], [-r + c, r], [-r, r - c], [-r, -r + c]];
  } else if (shape === "bulkheadBreach") {
    const x = r * 1.15; const y = r; const c = r * .28;
    return [[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]];
  } else if (shape === "lunarTarget") {
    return null;
  }
  const pointCount = shape === "frostFracture" ? 6 : shape === "bioSeal" ? 12 : shape === "magmaFault" ? 10 : 8;
  const outer = shape === "frostFracture" ? 1.17 : shape === "magmaFault" ? 1.12 : 1.1;
  return Array.from({ length: pointCount }, (_, index) => {
    const angle = -Math.PI / 2 + index / pointCount * Math.PI * 2;
    const rough = shape === "magmaFault" ? .97 + scarNoise(warning.sourceId || 1, index) * .09 : 1;
    const distance = r * outer * rough;
    return [Math.cos(angle) * distance, Math.sin(angle) * distance];
  });
}

function traceBossDangerShape(warning, scale = 1) {
  const polygon = getBossDangerPolygon(warning, scale);
  const r = warning.radius * scale;
  ctx.beginPath();
  if (!polygon) {
    ctx.ellipse(0, 0, r * 1.07, r * 1.02, 0, 0, Math.PI * 2);
    return;
  }
  polygon.forEach(([x, y], index) => { if (!index) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.closePath();
}

function isPointInsideBossWarning(warning, x, y) {
  const localX = x - warning.x;
  const localY = y - warning.y;
  const polygon = getBossDangerPolygon(warning);
  if (!polygon) return (localX * localX) / ((warning.radius * 1.07) ** 2) + (localY * localY) / ((warning.radius * 1.02) ** 2) <= 1;
  let inside = false;
  for (let current = 0, previous = polygon.length - 1; current < polygon.length; previous = current, current += 1) {
    const [cx, cy] = polygon[current];
    const [px, py] = polygon[previous];
    if (((cy > localY) !== (py > localY)) && localX < (px - cx) * (localY - cy) / (py - cy || .0001) + cx) inside = !inside;
  }
  return inside;
}

function drawBossDangerMotif(warning, charge) {
  const r = warning.radius;
  const shape = warning.telegraph || getBossImpactSpec(warning.sceneId).telegraph;
  const detail = game.performance.quality < .65 ? .65 : 1;
  const secondary = warning.warningRole === "secondary";
  ctx.save();
  ctx.globalAlpha = secondary ? .08 + charge * .2 : .16 + charge * .38;
  ctx.strokeStyle = colorAlpha(warning.color, .82);
  ctx.fillStyle = colorAlpha(warning.color, .24);
  ctx.lineWidth = 1.5 + charge * 1.5;
  if (shape === "collapseGrid") {
    const step = r * .38;
    for (let index = -2; index <= 2; index += 1) {
      ctx.beginPath(); ctx.moveTo(index * step, -r * .8); ctx.lineTo(index * step, r * .8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * .8, index * step); ctx.lineTo(r * .8, index * step); ctx.stroke();
    }
    ctx.fillStyle = colorAlpha("#ffd064", .4 + charge * .3);
    for (let index = 0; index < 4; index += 1) ctx.fillRect(-r * .82 + index * r * .53, -r * .92, r * .25, r * .07);
  } else if (shape === "frostFracture") {
    for (let index = 0; index < 6; index += 1) {
      const angle = index / 6 * Math.PI * 2;
      ctx.save(); ctx.rotate(angle); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * .88); ctx.stroke();
      if (detail === 1) for (let branch = 1; branch <= 3; branch += 1) {
        const y = -r * (.2 + branch * .18); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(-r * .13, y - r * .13); ctx.moveTo(0, y); ctx.lineTo(r * .13, y - r * .13); ctx.stroke();
      }
      ctx.restore();
    }
  } else if (shape === "bioSeal") {
    ctx.lineWidth = r * .11; ctx.beginPath(); ctx.moveTo(-r * .58, 0); ctx.lineTo(r * .58, 0); ctx.moveTo(0, -r * .58); ctx.lineTo(0, r * .58); ctx.stroke();
    ctx.lineWidth = 2;
    for (let index = 0; index < 3; index += 1) { ctx.beginPath(); ctx.arc(0, 0, r * (.28 + index * .2), index * .8, index * .8 + Math.PI * 1.25); ctx.stroke(); }
  } else if (shape === "bulkheadBreach") {
    for (let index = -2; index <= 2; index += 1) { const y = index * r * .31; ctx.beginPath(); ctx.moveTo(-r * 1.02, y); ctx.lineTo(-r * .52, y); ctx.moveTo(r * .52, y); ctx.lineTo(r * 1.02, y); ctx.stroke(); }
    ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, r * (.22 + charge * .22), r * (.7 - charge * .28), 0, 0, Math.PI * 2); ctx.stroke();
  } else if (shape === "magmaFault") {
    const cracks = detail === 1 ? 8 : 5;
    for (let index = 0; index < cracks; index += 1) {
      const angle = index / cracks * Math.PI * 2 + scarNoise(warning.sourceId || 2, index) * .35;
      ctx.beginPath(); ctx.moveTo(Math.cos(angle) * r * .12, Math.sin(angle) * r * .12);
      ctx.lineTo(Math.cos(angle + .15) * r * .48, Math.sin(angle + .15) * r * .48);
      ctx.lineTo(Math.cos(angle - .07) * r * .92, Math.sin(angle - .07) * r * .92); ctx.stroke();
    }
  } else if (shape === "lunarTarget") {
    for (let index = 0; index < 3; index += 1) { ctx.beginPath(); ctx.ellipse((index - 1) * r * .22, (index % 2) * r * .12, r * (.18 + index * .08), r * (.11 + index * .05), index * .4, 0, Math.PI * 2); ctx.stroke(); }
    for (let index = 0; index < 8; index += 1) { const angle = index / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(angle) * r * .68, Math.sin(angle) * r * .68); ctx.lineTo(Math.cos(angle) * r * .94, Math.sin(angle) * r * .94); ctx.stroke(); }
  } else {
    for (let index = 0; index < 8; index += 1) {
      const angle = index / 8 * Math.PI * 2 + ambienceTime * .08;
      ctx.save(); ctx.rotate(angle); ctx.translate(0, -r * .62); ctx.fillRect(-r * .03, -r * .22, r * .06, r * .35); ctx.beginPath(); ctx.moveTo(0, -r * .32); ctx.lineTo(-r * .09, -r * .18); ctx.lineTo(r * .09, -r * .18); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.font = `900 ${Math.round(r * .25)}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = colorAlpha("#fff0b0", .65 + charge * .25); ctx.fillText("镇", 0, 1);
  }
  warning.motifRendered = true;
  ctx.restore();
}

function traceBossBridgePoints(points, progress, lateral = 0) {
  const last = points.length - 1;
  const position = Math.max(.02, Math.min(1, progress)) * last;
  const complete = Math.floor(position);
  ctx.beginPath();
  for (let index = 0; index <= Math.min(last, complete + 1); index += 1) {
    let point = points[index];
    if (index === complete + 1 && position < last) {
      const previous = points[complete];
      const mix = position - complete;
      point = { x: previous.x + (point.x - previous.x) * mix, y: previous.y + (point.y - previous.y) * mix };
    }
    const previous = points[Math.max(0, index - 1)];
    const next = points[Math.min(last, index + 1)];
    const length = Math.max(1, Math.hypot(next.x - previous.x, next.y - previous.y));
    const x = point.x - (next.y - previous.y) / length * lateral;
    const y = point.y + (next.x - previous.x) / length * lateral;
    if (!index) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
}

function getBossBridgePoints(warning) {
  const source = game.enemies.find((enemy) => enemy.id === warning.sourceId && !enemy.dead);
  const dx = warning.x - (source?.x ?? warning.sourceX);
  const dy = warning.y - (source?.y ?? warning.sourceY);
  const distance = Math.max(1, Math.hypot(dx, dy));
  const sourceReach = source ? source.size * .46 : 0;
  const startX = (source?.x ?? warning.sourceX) + dx / distance * sourceReach;
  const startY = (source?.y ?? warning.sourceY) + dy / distance * sourceReach * .72;
  const segments = LOW_POWER_DEVICE ? 4 : 7;
  const motif = warning.bridgeMotif || getBossAttackBridgeProfile(warning.sceneId).motif;
  const amplitude = Math.min(44, distance * .14);
  const points = [];
  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments;
    const envelope = Math.sin(t * Math.PI);
    let bend = 0;
    if (motif === "clawGouge") bend = Math.sin(index * 2.73 + warning.sourceId) * amplitude * .46 * envelope;
    else if (motif === "glacierRidge") bend = (index % 2 ? 1 : -1) * amplitude * .36 * envelope;
    else if (motif === "viralArtery") bend = Math.sin(t * Math.PI * 3 + warning.sourceId) * amplitude * .52 * envelope;
    else if (motif === "magmaFault") bend = Math.sin(index * 4.17 + warning.sourceId) * amplitude * .62 * envelope;
    else if (motif === "gravityTether") bend = Math.sin(t * Math.PI * 2) * amplitude * .28 * envelope;
    else if (motif === "inkSwordPath") bend = Math.sin(t * Math.PI) * amplitude * .22;
    points.push({
      x: startX + dx * t - dy / distance * bend,
      y: startY + dy * t + dx / distance * bend,
    });
  }
  return { points, sourceX: startX, sourceY: startY, dx, dy, distance };
}

function drawBossAttackBridge(warning, layer = "ground") {
  const profile = getBossAttackBridgeProfile(warning.sceneId);
  const motif = warning.bridgeMotif || profile.motif;
  const charge = warning.afterimage ? 1 : Math.max(.06, 1 - warning.delay / Math.max(.01, warning.maxDelay));
  const hierarchyFade = warning.afterimage && warning.warningRole === "secondary" ? .4 : 1;
  const fade = (warning.afterimage ? Math.max(0, warning.life / Math.max(.01, warning.maxLife)) : .52 + charge * .48) * hierarchyFade;
  const bridge = getBossBridgePoints(warning);
  const { points, sourceX, sourceY, dx, dy, distance } = bridge;
  const progress = warning.afterimage ? 1 : .12 + charge * .88;
  if (layer === "origin") {
    if (game.bossWarnings.find((entry) => !entry.detonated && entry.sourceId === warning.sourceId) !== warning) return;
    ctx.save(); ctx.translate(sourceX, sourceY); ctx.rotate(Math.atan2(dy, dx));
    ctx.globalAlpha = .58 + charge * .4;
    ctx.strokeStyle = "rgba(7,5,8,.88)"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(22 + charge * 12, 0); ctx.stroke();
    ctx.strokeStyle = profile.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(24 + charge * 12, 0); ctx.stroke();
    if (motif === "carrierRail") { ctx.strokeRect(-18, -8, 38, 16); }
    else if (motif === "viralArtery") { ctx.beginPath(); ctx.arc(0, 0, 13 + charge * 4, -.8, 4.6); ctx.stroke(); }
    else if (motif === "inkSwordPath") { ctx.beginPath(); ctx.moveTo(-12, -7); ctx.lineTo(24, 0); ctx.lineTo(-12, 7); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, 0, 11 + charge * 5, -.7, .7); ctx.stroke(); }
    warning.bridgeOriginRendered = true;
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.lineCap = motif === "carrierRail" ? "butt" : "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = fade * (warning.afterimage ? .6 : .78);
  const drawStroke = (width, color, lateral = 0, alpha = 1) => {
    ctx.globalAlpha = fade * alpha;
    ctx.strokeStyle = color; ctx.lineWidth = width;
    traceBossBridgePoints(points, progress, lateral); ctx.stroke();
  };
  if (motif === "clawGouge") {
    for (const lane of (LOW_POWER_DEVICE ? [-1, 1] : [-1, 0, 1])) {
      drawStroke(10, "rgba(18,7,7,.7)", lane * 13, .5);
      drawStroke(lane ? 3 : 4.5, lane ? profile.color : profile.accent, lane * 13, warning.afterimage ? .48 : .9);
    }
  } else if (motif === "glacierRidge") {
    drawStroke(13, "rgba(15,56,76,.62)", 0, .48); drawStroke(5, profile.accent, 0, .88);
    const shardCount = LOW_POWER_DEVICE ? 2 : 4;
    ctx.fillStyle = colorAlpha(profile.color, fade * .82);
    for (let index = 1; index <= shardCount; index += 1) {
      const point = points[Math.min(points.length - 1, Math.round(index / (shardCount + 1) * progress * (points.length - 1)))];
      ctx.beginPath(); ctx.moveTo(point.x - 8, point.y + 5); ctx.lineTo(point.x, point.y - 14 - index * 2); ctx.lineTo(point.x + 9, point.y + 6); ctx.closePath(); ctx.fill();
    }
  } else if (motif === "viralArtery") {
    for (const lane of [-1, 0, 1]) drawStroke(lane ? 3 : 8, lane ? profile.accent : profile.color, lane * 10, lane ? .48 : .78);
    ctx.fillStyle = profile.accent;
    for (let index = 2; index < points.length - 1; index += LOW_POWER_DEVICE ? 3 : 2) { if (index / (points.length - 1) > progress) break; ctx.beginPath(); ctx.arc(points[index].x, points[index].y, 3 + index % 3, 0, Math.PI * 2); ctx.fill(); }
  } else if (motif === "carrierRail") {
    drawStroke(16, "rgba(4,11,25,.8)", 0, .58); drawStroke(4, profile.color, -7, .88); drawStroke(4, profile.accent, 7, .92);
    const nx = -dy / distance, ny = dx / distance;
    ctx.strokeStyle = profile.accent; ctx.lineWidth = 2; ctx.globalAlpha = fade * .75;
    for (let step = .18; step < progress; step += LOW_POWER_DEVICE ? .28 : .18) { const x = sourceX + dx * step, y = sourceY + dy * step; ctx.beginPath(); ctx.moveTo(x - nx * 15, y - ny * 15); ctx.lineTo(x + nx * 15, y + ny * 15); ctx.stroke(); }
  } else if (motif === "magmaFault") {
    drawStroke(18, "rgba(31,8,4,.82)", 0, .62); drawStroke(8, profile.color, 0, .78); drawStroke(2.5, profile.accent, 0, .96);
  } else if (motif === "gravityTether") {
    drawStroke(14, "rgba(11,8,29,.74)", 0, .56); drawStroke(3, profile.color, 0, .82);
    ctx.strokeStyle = profile.accent; ctx.lineWidth = 2; ctx.globalAlpha = fade * .72;
    for (let step = .2; step < progress; step += LOW_POWER_DEVICE ? .34 : .22) { const x = sourceX + dx * step, y = sourceY + dy * step; ctx.beginPath(); ctx.ellipse(x, y, 17 + step * 10, 6, Math.atan2(dy, dx), 0, Math.PI * 2); ctx.stroke(); }
  } else {
    drawStroke(17, "rgba(7,13,9,.74)", 0, .55); drawStroke(7, profile.color, 0, .62); drawStroke(2.5, profile.accent, 0, .98);
    const point = points[Math.min(points.length - 1, Math.max(1, Math.floor(progress * (points.length - 1))))];
    ctx.save(); ctx.translate(point.x, point.y); ctx.rotate(Math.atan2(dy, dx)); ctx.fillStyle = profile.accent; ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(-7, -7); ctx.lineTo(-3, 0); ctx.lineTo(-7, 7); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  warning.bridgeRendered = true;
  if (warning.afterimage) warning.impactConnected = true;
  ctx.restore();
}

function drawBossImpactGround(warning) {
  const primary = warning.warningRole !== "secondary";
  const maxLife = Math.max(.01, warning.maxLife || .58);
  const life = Math.max(0, warning.life / maxLife);
  const progress = 1 - life;
  const eased = 1 - Math.pow(1 - progress, 2.4);
  const r = warning.radius;
  const motif = warning.telegraph || getBossImpactSpec(warning.sceneId).telegraph;
  const markCount = primary ? (LOW_POWER_DEVICE ? 4 : 6) : 2;
  ctx.save();
  ctx.translate(warning.x, warning.y);
  ctx.globalAlpha = Math.min(1, life * 1.7) * (primary ? .92 : .52);
  ctx.globalCompositeOperation = allowExpensiveGlow() ? "lighter" : "source-over";
  ctx.strokeStyle = colorAlpha(warning.color, primary ? .88 : .58);
  ctx.fillStyle = colorAlpha(warning.color, primary ? .22 : .12);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (primary) {
    ctx.lineWidth = 2.4 + life * 2.2;
    traceBossDangerShape(warning, .2 + eased * .78);
    ctx.stroke();
    ctx.strokeStyle = colorAlpha("#ffffff", .2 + life * .32);
    ctx.lineWidth = 1.1 + life;
    traceBossDangerShape(warning, .14 + eased * .5);
    ctx.stroke();
  } else {
    ctx.lineWidth = 2;
    for (let segment = 0; segment < 3; segment += 1) {
      const angle = warning.strikeIndex * 1.7 + segment * Math.PI * .66;
      ctx.beginPath();
      ctx.arc(0, 0, r * (.42 + eased * .35), angle, angle + .42);
      ctx.stroke();
    }
  }

  if (motif === "collapseGrid") {
    for (let index = 0; index < markCount; index += 1) {
      const angle = index / markCount * Math.PI * 2 + .22;
      ctx.save(); ctx.rotate(angle);
      ctx.lineWidth = primary ? 4 : 2;
      ctx.beginPath(); ctx.moveTo(r * .22, 0); ctx.lineTo(r * .43, -r * .06); ctx.lineTo(r * (.68 + eased * .2), r * .025); ctx.stroke();
      ctx.restore();
    }
  } else if (motif === "frostFracture") {
    for (let index = 0; index < markCount; index += 1) {
      const angle = index / markCount * Math.PI * 2 + .12;
      ctx.save(); ctx.rotate(angle); ctx.translate(r * (.4 + eased * .27), 0);
      ctx.beginPath(); ctx.moveTo(r * .15, 0); ctx.lineTo(-r * .08, -r * .055); ctx.lineTo(-r * .025, 0); ctx.lineTo(-r * .08, r * .055); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  } else if (motif === "bioSeal") {
    ctx.lineWidth = primary ? 5 : 2.2;
    for (let index = 0; index < markCount; index += 1) {
      const angle = index / markCount * Math.PI * 2 + progress * .35;
      const x = Math.cos(angle) * r * (.5 + eased * .18);
      const y = Math.sin(angle) * r * (.5 + eased * .18);
      ctx.beginPath(); ctx.arc(x, y, primary ? 7 : 4, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (motif === "bulkheadBreach") {
    ctx.lineWidth = primary ? 5 : 2.2;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * r * .22, -r * .13); ctx.lineTo(side * r * (.74 + eased * .16), -r * .13); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(side * r * .22, r * .13); ctx.lineTo(side * r * (.74 + eased * .16), r * .13); ctx.stroke();
    }
  } else if (motif === "magmaFault") {
    for (let index = 0; index < markCount; index += 1) {
      const angle = index / markCount * Math.PI * 2 + .1;
      ctx.save(); ctx.rotate(angle); ctx.lineWidth = primary ? 5 : 2.3;
      ctx.beginPath(); ctx.moveTo(r * .2, 0); ctx.lineTo(r * .41, r * .055); ctx.lineTo(r * .58, -r * .035); ctx.lineTo(r * (.72 + eased * .18), r * .02); ctx.stroke(); ctx.restore();
    }
  } else if (motif === "lunarTarget") {
    ctx.lineWidth = primary ? 3.5 : 1.8;
    const orbitCount = primary ? 3 : 1;
    for (let orbit = 0; orbit < orbitCount; orbit += 1) {
      ctx.beginPath(); ctx.ellipse(0, 0, r * (.42 + orbit * .15 + eased * .1), r * (.16 + orbit * .055), progress * .35 + orbit * .7, 0, Math.PI * 2); ctx.stroke();
    }
  } else {
    ctx.lineWidth = primary ? 5.5 : 2.3;
    for (let slash = 0; slash < markCount; slash += 1) {
      const offset = (slash - (markCount - 1) / 2) * r * .17;
      ctx.beginPath(); ctx.moveTo(-r * .72, offset + r * .16); ctx.quadraticCurveTo(0, offset - r * .22, r * (.58 + eased * .22), offset - r * .08); ctx.stroke();
    }
  }
  warning.impactClearCoreRendered = true;
  if (primary) warning.impactCrownRendered = true;
  else warning.impactSeamRendered = true;
  ctx.restore();
}

function drawBossImpactOverlay(warning) {
  const primary = warning.warningRole !== "secondary";
  const maxLife = Math.max(.01, warning.maxLife || .58);
  const life = Math.max(0, warning.life / maxLife);
  const progress = 1 - life;
  const r = warning.radius;
  ctx.save();
  ctx.translate(warning.x, warning.y);
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = Math.min(1, life * 1.8) * (primary ? .82 : .42);
  ctx.strokeStyle = primary ? colorAlpha("#ffffff", .8) : colorAlpha(warning.color, .74);
  ctx.lineWidth = primary ? 2.6 : 1.7;
  ctx.lineCap = "round";
  const tickCount = primary ? (LOW_POWER_DEVICE ? 6 : 10) : 2;
  for (let index = 0; index < tickCount; index += 1) {
    const angle = (primary ? index / tickCount * Math.PI * 2 : warning.strikeIndex * 1.9 + index * Math.PI) + progress * .18;
    const start = r * (primary ? .58 : .64);
    const length = r * (primary ? .12 + progress * .14 : .09);
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * start, Math.sin(angle) * start);
    ctx.lineTo(Math.cos(angle) * (start + length), Math.sin(angle) * (start + length));
    ctx.stroke();
  }
  warning.impactOverlayRendered = true;
  warning.fullImpactOutlineRendered = false;
  warning.impactOverlayWeight = primary ? .7 : .18;
  ctx.restore();
}

function drawBossWarning(warning) {
  if (warning.detonated) {
    drawBossImpactGround(warning);
    return;
  }
  const charge = warning.detonated ? 1 : Math.max(0, 1 - warning.delay / warning.maxDelay);
  const pulse = .55 + Math.sin(ambienceTime * 24) * .22;
  const secondary = warning.warningRole === "secondary";
  ctx.save(); ctx.translate(warning.x, warning.y);
  const dangerGradient = ctx.createRadialGradient(0, 0, 3, 0, 0, warning.radius);
  dangerGradient.addColorStop(0, colorAlpha(warning.color, warning.detonated ? .34 : secondary ? .018 + charge * .035 : .025 + charge * .055));
  dangerGradient.addColorStop(.58, colorAlpha(warning.color, warning.detonated ? .22 : secondary ? .025 + charge * .055 : .04 + charge * .09));
  dangerGradient.addColorStop(.82, colorAlpha(warning.color, warning.detonated ? .16 : secondary ? .05 + charge * .07 : .07 + charge * .12));
  dangerGradient.addColorStop(1, colorAlpha(warning.color, warning.detonated ? .08 : .01));
  ctx.fillStyle = dangerGradient;
  traceBossDangerShape(warning); ctx.fill();
  drawBossDangerMotif(warning, charge);
  ctx.strokeStyle = colorAlpha(warning.color, warning.detonated ? .95 : pulse + charge * .2);
  ctx.shadowColor = warning.color; ctx.shadowBlur = secondary ? 4 + charge * 7 : 8 + charge * 13;
  ctx.lineWidth = warning.detonated ? 9 : secondary ? 2.25 : 4; ctx.setLineDash(warning.detonated ? [] : secondary ? [7, 10] : [12, 8]);
  traceBossDangerShape(warning); ctx.stroke(); ctx.setLineDash([]);
  if (!warning.detonated) {
    ctx.strokeStyle = colorAlpha("#ffffff", secondary ? .28 + charge * .22 : .55 + charge * .28); ctx.lineWidth = secondary ? 1.25 : 2;
    traceBossDangerShape(warning, secondary ? .7 : .82 - charge * .68); ctx.stroke();
    const markerCount = secondary ? 4 : 8;
    for (let i = 0; i < markerCount; i += 1) {
      const angle = i / markerCount * Math.PI * 2 + ambienceTime * (secondary ? .12 : .35);
      ctx.save(); ctx.rotate(angle); ctx.translate(warning.radius + 7, 0);
      ctx.fillStyle = colorAlpha(warning.color, secondary ? .48 + charge * .28 : .72 + charge * .25);
      const markerSize = secondary ? 4 : 7;
      ctx.beginPath(); ctx.moveTo(-markerSize, -markerSize * .7); ctx.lineTo(markerSize * .45, 0); ctx.lineTo(-markerSize, markerSize * .7); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // The old full damage card sat directly over the controlled character.
    // Damage remains in the boss action banner; the ground now preserves a
    // transparent visual window for animation and foot placement.
    warning.clearCoreRendered = true;
    warning.coreTextRendered = false;
  }
  ctx.restore();
}

function drawBossWarningOverlay(warning) {
  if (warning.detonated) {
    drawBossImpactOverlay(warning);
    warning.overlayRendered = true;
    return;
  }
  const charge = warning.detonated ? 1 : Math.max(0, 1 - warning.delay / warning.maxDelay);
  const secondary = warning.warningRole === "secondary";
  const dangerAlpha = warning.detonated ? Math.min(1, warning.life * 2.1) : secondary ? .48 + charge * .24 : .72 + charge * .28;
  const countdownRadius = warning.radius * Math.max(.18, 1 - charge * .78);
  ctx.save();
  ctx.translate(warning.x, warning.y);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = dangerAlpha;
  if (game.performance.quality >= .62 && allowExpensiveGlow()) {
    ctx.shadowColor = warning.color;
    ctx.shadowBlur = 12 + charge * 10;
  }

  // A dark keyline keeps the danger edge readable on snow, hospital floors,
  // bright ultimates and the max-power tutorial alike.
  ctx.strokeStyle = "rgba(8,5,9,.86)";
  ctx.lineWidth = warning.detonated ? 12 : secondary ? 5.5 : 9;
  traceBossDangerShape(warning); ctx.stroke();
  ctx.strokeStyle = warning.detonated ? "#ffffff" : warning.color;
  ctx.lineWidth = warning.detonated ? 6 : secondary ? 2.25 : 4;
  ctx.setLineDash(warning.detonated ? [] : secondary ? [7, 11] : [18, 8]);
  ctx.lineDashOffset = -ambienceTime * (secondary ? 13 + charge * 24 : 18 + charge * 42);
  traceBossDangerShape(warning); ctx.stroke();
  ctx.setLineDash([]);

  if (!warning.detonated) {
    ctx.shadowBlur = 0;
    if (!secondary) {
      ctx.strokeStyle = "rgba(255,255,255,.92)";
      ctx.lineWidth = 2.5;
      traceBossDangerShape(warning, countdownRadius / warning.radius); ctx.stroke();
      for (let index = 0; index < 8; index += 1) {
        const angle = index / 8 * Math.PI * 2 + ambienceTime * .55;
        ctx.save(); ctx.rotate(angle); ctx.translate(warning.radius + 9, 0);
        ctx.fillStyle = index % 2 ? "#ffffff" : warning.color;
        ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(2, 0); ctx.lineTo(-10, 5); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      const label = `主落点  ${Math.max(0, warning.delay).toFixed(1)}s`;
      ctx.font = "950 12px system-ui";
      const labelWidth = Math.max(94, ctx.measureText(label).width + 22);
      ctx.fillStyle = "rgba(8,5,9,.9)";
      ctx.beginPath(); ctx.roundRect(-labelWidth / 2, -warning.radius - 35, labelWidth, 25, 9); ctx.fill();
      ctx.strokeStyle = warning.color; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-labelWidth / 2, -warning.radius - 35, labelWidth, 25, 9); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(label, 0, -warning.radius - 22.5);
      warning.primaryLabelRendered = true;
      warning.overlayWeight = 1;
    } else {
      const marker = warning.strikeIndex === 1 ? "Ⅱ" : "Ⅲ";
      const side = warning.strikeIndex === 1 ? 1 : -1;
      const markerX = side * warning.radius * .58;
      const markerY = -warning.radius * .62;
      ctx.fillStyle = "rgba(8,5,9,.82)";
      ctx.beginPath(); ctx.roundRect(markerX - 17, markerY - 11, 34, 22, 7); ctx.fill();
      ctx.strokeStyle = colorAlpha(warning.color, .86); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(markerX - 17, markerY - 11, 34, 22, 7); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.font = "900 11px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(marker, markerX, markerY + .5);
      warning.secondaryCueRendered = true;
      warning.overlayWeight = .42;
    }
  }
  warning.overlayRendered = true;
  ctx.restore();
}

function drawEnemyProjectile(projectile) {
  ctx.save(); ctx.translate(projectile.x, projectile.y); ctx.rotate(projectile.angle);
  ctx.shadowColor = projectile.color; ctx.shadowBlur = 15; ctx.strokeStyle = projectile.color; ctx.fillStyle = projectile.color;
  if (["scrapBolt", "iceShard", "serumNeedle", "plasmaDart", "boneSpear", "lunarShard", "flyingSword"].includes(projectile.style)) {
    const icy = projectile.style === "iceShard" || projectile.style === "lunarShard";
    const mechanical = projectile.style === "plasmaDart" || projectile.style === "serumNeedle";
    const sword = projectile.style === "flyingSword";
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(16, 0); ctx.stroke();
    ctx.fillStyle = sword ? "#edf5ff" : projectile.color;
    ctx.beginPath(); ctx.moveTo(sword ? 27 : 23, 0); ctx.lineTo(icy ? 7 : 11, -7); ctx.lineTo(icy ? 13 : 11, 0); ctx.lineTo(icy ? 7 : 11, 7); ctx.closePath(); ctx.fill();
    if (mechanical) { ctx.fillStyle = "#ffffff"; ctx.fillRect(-5, -2, 15, 4); }
    if (projectile.style === "boneSpear") { ctx.strokeStyle = "#ffcf91"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(-4, 4); ctx.moveTo(-4, -4); ctx.lineTo(4, 4); ctx.stroke(); }
    ctx.strokeStyle = colorAlpha("#ffffff", .84); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-21, 0); ctx.lineTo(-29, -7); ctx.moveTo(-21, 0); ctx.lineTo(-29, 7); ctx.stroke();
  } else if (projectile.style === "talisman") {
    ctx.fillStyle = "#f0d391"; ctx.fillRect(-10, -5, 20, 10); ctx.fillStyle = "#b43c38";
    ctx.fillRect(-5, -3, 2, 6); ctx.fillRect(0, -4, 2, 8); ctx.fillRect(5, -2, 2, 5);
  } else {
    const phase = ambienceTime * (projectile.style === "voidOrb" || projectile.style === "gravityOrb" ? -5 : 7) + (projectile.age || 0) * 4;
    const radius = projectile.style === "viralOrb" ? 11 : projectile.style === "magmaOrb" ? 12 : 10;
    ctx.rotate(-projectile.angle);
    if (projectile.style === "toxicGlob" || projectile.style === "viralOrb") {
      ctx.fillStyle = colorAlpha(projectile.color, .28); ctx.beginPath(); ctx.arc(0, 0, radius + 7, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 5; i += 1) { const a = phase + i * 1.256; ctx.fillStyle = i % 2 ? "#efff9b" : projectile.color; ctx.beginPath(); ctx.arc(Math.cos(a) * radius, Math.sin(a) * radius, 3, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#244d2d"; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    } else if (projectile.style === "frostOrb") {
      ctx.strokeStyle = "#eaffff"; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i += 1) { ctx.save(); ctx.rotate(phase + i * Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -15); ctx.moveTo(0, -9); ctx.lineTo(-4, -12); ctx.moveTo(0, -9); ctx.lineTo(4, -12); ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = projectile.color; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    } else if (projectile.style === "voidOrb" || projectile.style === "gravityOrb") {
      const gradient = ctx.createRadialGradient(-3, -3, 1, 0, 0, 15); gradient.addColorStop(0, "#ffffff"); gradient.addColorStop(.28, projectile.color); gradient.addColorStop(.72, "#24163f"); gradient.addColorStop(1, "rgba(2,2,10,0)");
      ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = colorAlpha(projectile.color, .9); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 21, 7, phase, 0, Math.PI * 2); ctx.stroke();
    } else if (projectile.style === "magmaOrb") {
      ctx.fillStyle = "#ff4c24"; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffd26b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 8, phase, phase + 4.3); ctx.stroke();
      ctx.fillStyle = colorAlpha("#ff7a3f", .35); ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = colorAlpha(projectile.color, .9); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(12, 0); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(15, 0); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawXpDrop(drop) {
  const bob = Math.sin(ambienceTime * 4.8 + drop.seed) * 3;
  const pulse = 1 + Math.sin(ambienceTime * 7 + drop.seed) * .12;
  ctx.save(); ctx.translate(drop.x, drop.y + bob); ctx.scale(pulse, pulse);
  ctx.shadowColor = drop.color; ctx.shadowBlur = 13;
  ctx.fillStyle = colorAlpha(drop.color, .22); ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = drop.color;
  if (game.scene.id === "cultivation") {
    ctx.rotate(Math.PI / 4); rr(-5, -5, 10, 10, 2); ctx.fill(); ctx.fillStyle = "#fff8cf"; rr(-2, -2, 4, 4, 1); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(7, -2); ctx.lineTo(4, 8); ctx.lineTo(-4, 8); ctx.lineTo(-7, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.82)"; ctx.beginPath(); ctx.arc(-2, -3, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawGearGlyph(slot, color = "#ffffff") {
  ctx.strokeStyle = color;
  ctx.fillStyle = colorAlpha(color, .2);
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  if (slot === "helmet") {
    ctx.arc(0, 1, 9, Math.PI, Math.PI * 2); ctx.lineTo(9, 7); ctx.lineTo(3, 7); ctx.lineTo(1, 2); ctx.lineTo(-1, 2); ctx.lineTo(-3, 7); ctx.lineTo(-9, 7); ctx.closePath();
  } else if (slot === "armor") {
    ctx.moveTo(0, -11); ctx.lineTo(10, -6); ctx.lineTo(7, 8); ctx.lineTo(0, 12); ctx.lineTo(-7, 8); ctx.lineTo(-10, -6); ctx.closePath();
  } else if (slot === "gloves") {
    ctx.moveTo(-8, 8); ctx.lineTo(-9, -2); ctx.lineTo(-5, -8); ctx.lineTo(-2, -2); ctx.lineTo(1, -9); ctx.lineTo(4, -2); ctx.lineTo(7, -6); ctx.lineTo(9, 2); ctx.lineTo(5, 10); ctx.closePath();
  } else if (slot === "boots") {
    ctx.moveTo(-6, -10); ctx.lineTo(4, -10); ctx.lineTo(4, 3); ctx.lineTo(11, 7); ctx.lineTo(8, 11); ctx.lineTo(-7, 11); ctx.closePath();
  } else if (slot === "relic") {
    for (let index = 0; index < 8; index += 1) { const angle = -Math.PI / 2 + index * Math.PI / 4; const radius = index % 2 ? 5 : 11; const x = Math.cos(angle) * radius; const y = Math.sin(angle) * radius; if (!index) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.closePath();
  } else {
    ctx.rect(-9, -9, 18, 18); ctx.moveTo(-4, -4); ctx.lineTo(4, -4); ctx.lineTo(4, 4); ctx.lineTo(-4, 4); ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
}

function drawGearDrop(drop) {
  drop.rendered = true;
  const rarity = rarityDefinitions[drop.item.rarity] || rarityDefinitions.common;
  const tier = Math.max(0, ["common", "rare", "epic", "legendary"].indexOf(drop.item.rarity));
  const bob = Math.sin(drop.pulse) * 4;
  const spin = ambienceTime * (.75 + tier * .12) + drop.seed;
  ctx.save();
  ctx.translate(drop.x, drop.y + bob);
  ctx.globalCompositeOperation = "lighter";
  const beam = ctx.createLinearGradient(0, -92 - tier * 12, 0, 20);
  beam.addColorStop(0, colorAlpha(rarity.color, 0));
  beam.addColorStop(.72, colorAlpha(rarity.color, .08 + tier * .025));
  beam.addColorStop(1, colorAlpha(rarity.color, .28 + tier * .04));
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(-7, -92 - tier * 12); ctx.lineTo(7, -92 - tier * 12); ctx.lineTo(28 + tier * 4, 17); ctx.lineTo(-28 - tier * 4, 17); ctx.closePath(); ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(0,0,0,.34)"; ctx.beginPath(); ctx.ellipse(0, 17, 25 + tier * 3, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.rotate(spin); ctx.strokeStyle = colorAlpha(rarity.color, .7); ctx.lineWidth = 2;
  for (let ring = 0; ring < 1 + Math.min(2, tier); ring += 1) { ctx.beginPath(); ctx.setLineDash([7 + ring * 2, 6]); ctx.ellipse(0, 3, 24 + ring * 7, 9 + ring * 3, ring * .45, 0, Math.PI * 2); ctx.stroke(); }
  ctx.setLineDash([]); ctx.restore();
  ctx.shadowColor = rarity.color; ctx.shadowBlur = LOW_POWER_DEVICE ? 6 : 12 + tier * 3;
  const caseGradient = ctx.createLinearGradient(-16, -15, 17, 15);
  caseGradient.addColorStop(0, colorAlpha("#ffffff", .88)); caseGradient.addColorStop(.22, rarity.color); caseGradient.addColorStop(1, colorAlpha(rarity.color, .35));
  ctx.fillStyle = caseGradient; ctx.beginPath(); ctx.moveTo(0,-18); ctx.lineTo(17,-8); ctx.lineTo(15,12); ctx.lineTo(0,20); ctx.lineTo(-15,12); ctx.lineTo(-17,-8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.76)"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.shadowBlur = 0; drawGearGlyph(drop.item.slot, "#ffffff");
  if (tier >= 2 && !LOW_POWER_DEVICE) {
    ctx.fillStyle = rarity.color;
    for (let index = 0; index < 4 + tier; index += 1) { const angle = spin * -1.5 + index / (4 + tier) * Math.PI * 2; const radius = 32 + Math.sin(ambienceTime * 3 + index) * 4; ctx.save(); ctx.translate(Math.cos(angle) * radius, Math.sin(angle) * radius * .45); ctx.rotate(angle); ctx.fillRect(-2, -5, 4, 10); ctx.restore(); }
  }
  ctx.restore();
}

function drawMedkit(kit) {
  const bob = Math.sin(kit.pulse) * 3;
  const glow = .72 + Math.sin(kit.pulse * 1.6) * .18;
  ctx.save(); ctx.translate(kit.x, kit.y + bob);
  ctx.shadowColor = "#70ff9f"; ctx.shadowBlur = 15;
  ctx.fillStyle = `rgba(75,255,135,${.15 * glow})`; ctx.beginPath(); ctx.arc(0,0,18,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#eafff0"; rr(-11,-9,22,18,4); ctx.fill();
  ctx.fillStyle = "#43dc78"; ctx.fillRect(-2.5,-7,5,14); ctx.fillRect(-8,-2.5,16,5);
  ctx.strokeStyle = "rgba(93,255,145,.9)";ctx.lineWidth=2;rr(-11,-9,22,18,4);ctx.stroke();
  ctx.restore();
}

function drawDivineDelivery() {
  const delivery = game.divineDelivery;
  if (!delivery || delivery.collected) return;
  const player = game.player;
  const definition = divineGearDefinitions[player.combatClass.id];
  const flight = Math.min(1, delivery.time / 2.3);
  const droneX = player.x - 290 + flight * 430;
  const droneY = player.y - 172 - Math.sin(flight * Math.PI) * 35;
  ctx.save(); ctx.translate(droneX, droneY);
  ctx.shadowColor = "#8fe8ff"; ctx.shadowBlur = 16;
  ctx.strokeStyle = "rgba(148,234,255,.88)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-55, 3); ctx.moveTo(28, 0); ctx.lineTo(55, 3); ctx.stroke();
  for (const x of [-57, 57]) {
    ctx.save(); ctx.translate(x, 3); ctx.rotate(ambienceTime * 18 * Math.sign(x));
    ctx.strokeStyle = "rgba(223,251,255,.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(15, 0); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.stroke(); ctx.restore();
  }
  const body = ctx.createLinearGradient(-25, -12, 28, 13); body.addColorStop(0, "#dff8ff"); body.addColorStop(.42, "#508fac"); body.addColorStop(1, "#172d40");
  ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(-31, -5); ctx.lineTo(-9, -16); ctx.lineTo(26, -10); ctx.lineTo(36, 2); ctx.lineTo(19, 13); ctx.lineTo(-24, 11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe16f"; ctx.beginPath(); ctx.arc(7, -1, 5 + Math.sin(ambienceTime * 8), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(143,232,255,.45)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-38, 9); ctx.lineTo(-96, 19); ctx.stroke();
  if (!delivery.dropped && delivery.time > 1.05) {
    ctx.strokeStyle = "rgba(255,224,113,.68)"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(0, 75); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();

  if (!delivery.dropped) return;
  const pulse = 1 + Math.sin(ambienceTime * 7) * .07;
  ctx.save(); ctx.translate(delivery.dropX, delivery.dropY); ctx.scale(pulse, pulse);
  const beam = ctx.createLinearGradient(0, -150, 0, 18); beam.addColorStop(0, colorAlpha(definition.primary, 0)); beam.addColorStop(.72, colorAlpha(definition.primary, .12)); beam.addColorStop(1, colorAlpha(definition.secondary, .36)); ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(-8, -150); ctx.lineTo(8, -150); ctx.lineTo(28, 14); ctx.lineTo(-28, 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = colorAlpha(definition.primary, .14); ctx.beginPath(); ctx.arc(0, 0, 39, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = colorAlpha(definition.secondary, .82); ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(0, 0, 35, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.rotate(ambienceTime * 1.5); ctx.strokeStyle = colorAlpha(definition.primary, .62); ctx.lineWidth = 1.4; for (let mark = 0; mark < 4; mark += 1) { ctx.rotate(Math.PI / 2); ctx.strokeRect(28, -4, 11, 8); } ctx.restore();
  ctx.shadowColor = definition.primary; ctx.shadowBlur = 18;
  const crate = ctx.createLinearGradient(-18, -15, 20, 16); crate.addColorStop(0, definition.secondary); crate.addColorStop(.38, definition.primary); crate.addColorStop(1, "#14212a");
  ctx.fillStyle = crate; rr(-22, -16, 44, 32, 7); ctx.fill();
  ctx.strokeStyle = definition.secondary; ctx.lineWidth = 2; rr(-22, -16, 44, 32, 7); ctx.stroke();
  ctx.fillStyle = "#241609"; ctx.font = "900 17px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(definition.icon, 0, 1);
  ctx.shadowBlur = 0; ctx.fillStyle = "rgba(5,8,12,.82)"; rr(-54, 24, 108, 19, 8); ctx.fill();
  ctx.fillStyle = definition.secondary; ctx.font = "900 9px system-ui"; ctx.fillText(`靠近拾取 · ${definition.attack}`, 0, 34);
  ctx.restore();
}

function drawGroundMark(mark) {
  const alpha = Math.max(0, mark.life / mark.maxLife) * .34;
  ctx.save(); ctx.translate(mark.x, mark.y); ctx.rotate(mark.angle + Math.PI / 2); ctx.globalAlpha = alpha;
  if (mark.kind === "shadowstep") {
    ctx.rotate(-Math.PI / 2);
    ctx.globalCompositeOperation = game.performance.quality > .56 ? "lighter" : "source-over";
    ctx.strokeStyle = mark.color || "#ff85d2";
    ctx.lineWidth = 3;
    for (const offset of [-7, 0, 7]) {
      ctx.beginPath(); ctx.moveTo(-29, offset * .45); ctx.quadraticCurveTo(-4, offset, 22, offset * .22); ctx.stroke();
    }
  } else if (game.scene.id === "snow") {
    ctx.fillStyle = "rgba(57,98,117,.72)"; ctx.beginPath(); ctx.ellipse(0, 0, 4, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(236,251,255,.45)"; ctx.beginPath(); ctx.ellipse(0, -2, 2, 5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (game.scene.id === "mars" || game.scene.id === "moon") {
    ctx.strokeStyle = game.scene.id === "mars" ? "#6f2d20" : "#343445"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 5, 9, 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillStyle = "rgba(10,14,16,.78)"; ctx.beginPath(); ctx.ellipse(0, 0, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawDerivedRitualZone(zone) {
  const remaining = Math.max(0, zone.time / zone.maxTime);
  const fade = Math.min(1, (zone.maxTime - zone.time) * 4) * Math.min(1, remaining * 2.6);
  const pulse = .94 + Math.sin(game.elapsed * 5.2 + zone.pulses) * .06;
  zone.rendered = true;
  if (game.lastDerivedMechanic?.style === "ritualSwarm") game.lastDerivedMechanic.zoneRendered = true;
  ctx.save();
  ctx.translate(zone.x, zone.y);
  ctx.scale(1, .58);
  ctx.globalAlpha = fade;
  if (game.performance.quality > .56) ctx.globalCompositeOperation = "lighter";
  const gradient = ctx.createRadialGradient(0, 0, 4, 0, 0, zone.radius);
  gradient.addColorStop(0, colorAlpha(zone.color, .24));
  gradient.addColorStop(.62, colorAlpha(zone.color, .09));
  gradient.addColorStop(1, colorAlpha(zone.color, 0));
  ctx.fillStyle = gradient;
  ctx.beginPath(); ctx.arc(0, 0, zone.radius * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = colorAlpha(zone.color, .72);
  ctx.lineWidth = 2.2;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -game.elapsed * 28;
  ctx.beginPath(); ctx.arc(0, 0, zone.radius * .82 * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.rotate(game.elapsed * .32);
  drawDerivedThemeMark(zone.motif, zone.radius * .44, game.elapsed * 2.4);
  if (!LOW_POWER_DEVICE) {
    ctx.rotate(-game.elapsed * .72);
    for (let index = 0; index < 6; index += 1) {
      ctx.save(); ctx.rotate(index / 6 * Math.PI * 2); ctx.translate(zone.radius * .62, 0);
      ctx.fillStyle = colorAlpha("#ffffff", .78); ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
}

function drawLightning(lightning) {
  const alpha = Math.max(0, lightning.life / lightning.maxLife);
  ctx.save(); ctx.strokeStyle = colorAlpha("#efffb6", alpha); ctx.lineWidth = 4.5 + alpha * 4; ctx.shadowColor = "#d6ff81"; ctx.shadowBlur = 24;
  const points = [{ x: lightning.x - 18, y: lightning.y - 430 }];
  for (let i = 1; i <= 9; i += 1) points.push({ x: lightning.x + (i === 9 ? 0 : Math.sin(lightning.seed * 1.7 + i * 9.31) * 22), y: lightning.y - 430 + i / 9 * 430 });
  ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y); for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y); ctx.stroke();
  ctx.strokeStyle = colorAlpha("#ffffff", alpha * .9); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y); for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y); ctx.stroke();
  for (let i = 3; i < points.length - 1; i += 2) { const point = points[i]; ctx.strokeStyle = colorAlpha("#c8ff91", alpha * .7); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(point.x, point.y); ctx.lineTo(point.x + Math.sin(lightning.seed + i) * 38, point.y + 28); ctx.stroke(); }
  ctx.fillStyle = colorAlpha("#efffb6", alpha * .3); ctx.beginPath(); ctx.arc(lightning.x, lightning.y, 34 + (1 - alpha) * 18, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

function drawTargetLock() {
  const target = game.enemies.find((enemy) => enemy.id === game.player.targetId && !enemy.dead);
  if (!target) return;
  ctx.save();
  ctx.strokeStyle = colorAlpha(game.player.weapon.color, .32);
  ctx.setLineDash([4, 7]);
  ctx.beginPath(); ctx.moveTo(game.player.x, game.player.y); ctx.lineTo(target.x, target.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = colorAlpha(game.player.weapon.color, .75);
  ctx.beginPath(); ctx.arc(target.x, target.y, target.size + 7 + Math.sin(ambienceTime * 7) * 2, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawWorldDecor() {
  const scene = game.scene;
  const zoom = game.camera?.zoom || 1;
  const left = game.player.x - W / (2 * zoom) - 90;
  const right = game.player.x + W / (2 * zoom) + 90;
  const top = game.player.y - H / (2 * zoom) - 90;
  const bottom = game.player.y + H / (2 * zoom) + 90;
  const texture = battlefieldTextures[scene.id];
  if (isAssetRenderable(texture)) {
    drawWorldTexture(texture, left, right, top, bottom, scene.id);
    if (scene.id === "cultivation") drawCultivationDomainDecor(left, right, top, bottom);
    return;
  }
  ctx.save();
  ctx.strokeStyle = colorAlpha(scene.colors.grid, .1);
  ctx.lineWidth = 1;
  if (scene.id === "city") {
    const road = 240;
    for (let x = Math.floor(left / road) * road; x < right; x += road) {
      ctx.fillStyle = "rgba(5,10,8,.16)"; ctx.fillRect(x - 34, top, 68, bottom - top);
      ctx.setLineDash([18, 22]); ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke(); ctx.setLineDash([]);
    }
    for (let y = Math.floor(top / 170) * 170; y < bottom; y += 170) {
      ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
    }
  } else if (scene.id === "snow") {
    for (let y = Math.floor(top / 72) * 72; y < bottom; y += 72) {
      ctx.beginPath();
      for (let x = left - 30; x <= right + 30; x += 24) {
        const yy = y + Math.sin(x * .018 + y * .007) * 10;
        if (x === left - 30) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  } else if (scene.id === "hospital") {
    const arenaSize = 980;
    if (isAssetRenderable(hospitalBattlefield)) {
      ctx.save(); ctx.globalAlpha = .86;
      const startX = Math.floor((left + arenaSize / 2) / arenaSize);
      const endX = Math.floor((right + arenaSize / 2) / arenaSize);
      const startY = Math.floor((top + arenaSize / 2) / arenaSize);
      const endY = Math.floor((bottom + arenaSize / 2) / arenaSize);
      for (let gx = startX; gx <= endX; gx += 1) {
        for (let gy = startY; gy <= endY; gy += 1) {
          const x = gx * arenaSize - arenaSize / 2;
          const y = gy * arenaSize - arenaSize / 2;
          ctx.save(); ctx.translate(x + arenaSize / 2, y + arenaSize / 2); ctx.scale(gx % 2 ? -1 : 1, gy % 2 ? -1 : 1);
          drawImageSafe(hospitalBattlefield, -arenaSize / 2, -arenaSize / 2, arenaSize, arenaSize); ctx.restore();
        }
      }
      ctx.restore();
    }
    const tile = 68;
    for (let gx = Math.floor(left / tile); gx <= Math.ceil(right / tile); gx += 1) {
      for (let gy = Math.floor(top / tile); gy <= Math.ceil(bottom / tile); gy += 1) {
        ctx.fillStyle = (gx + gy) % 2 ? "rgba(210,244,235,.018)" : "rgba(13,57,47,.025)";
        ctx.fillRect(gx * tile + 1, gy * tile + 1, tile - 2, tile - 2);
      }
    }
    ctx.strokeStyle = colorAlpha("#9aead5", .055);
    for (let x = Math.floor(left / tile) * tile; x < right; x += tile) { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke(); }
    for (let y = Math.floor(top / tile) * tile; y < bottom; y += tile) { ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke(); }
    const corridor = 272;
    for (let y = Math.floor(top / corridor) * corridor; y < bottom; y += corridor) {
      ctx.fillStyle = "rgba(230,255,248,.018)"; ctx.fillRect(left, y - 34, right - left, 68);
      ctx.strokeStyle = "rgba(255,196,92,.12)"; ctx.lineWidth = 3; ctx.setLineDash([18, 12]);
      ctx.beginPath(); ctx.moveTo(left, y - 30); ctx.lineTo(right, y - 30); ctx.moveTo(left, y + 30); ctx.lineTo(right, y + 30); ctx.stroke(); ctx.setLineDash([]);
    }
  } else if (scene.id === "orbit") {
    const cell = 104;
    for (let gx = Math.floor(left / cell); gx < Math.ceil(right / cell); gx += 1) for (let gy = Math.floor(top / cell); gy < Math.ceil(bottom / cell); gy += 1) {
      const x = gx * cell; const y = gy * cell;
      ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.lineTo(x - 17, y - 29); ctx.lineTo(x + 17, y - 29); ctx.lineTo(x + 34, y); ctx.lineTo(x + 17, y + 29); ctx.lineTo(x - 17, y + 29); ctx.closePath(); ctx.stroke();
    }
  } else if (scene.id === "mars") {
    ctx.strokeStyle = colorAlpha("#df8d5d", .13);
    for (let y = Math.floor(top / 94) * 94; y < bottom; y += 94) {
      ctx.beginPath(); ctx.moveTo(left, y);
      for (let x = left; x <= right; x += 28) ctx.quadraticCurveTo(x + 14, y + Math.sin((x + y) * .013) * 16, x + 28, y);
      ctx.stroke();
    }
  } else if (scene.id === "moon") {
    for (let x = Math.floor(left / 160) * 160; x < right; x += 160) for (let y = Math.floor(top / 150) * 150; y < bottom; y += 150) {
      const seed = Math.abs(Math.sin(x * 1.7 + y * 2.3));
      ctx.beginPath(); ctx.ellipse(x + seed * 40, y + seed * 30, 15 + seed * 18, 7 + seed * 8, seed, 0, Math.PI * 2); ctx.stroke();
    }
  } else {
    ctx.strokeStyle = colorAlpha("#9fe7bd", .13);
    for (let y = Math.floor(top / 92) * 92; y < bottom; y += 92) {
      ctx.beginPath();
      for (let x = left - 40; x <= right + 40; x += 32) { const yy = y + Math.sin(x * .012 + ambienceTime * .45) * 15; if (x === left - 40) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); }
      ctx.stroke();
    }
  }
  ctx.restore();

  const sparseDecor = game.performance?.quality < .6;
  const cell = sparseDecor ? (scene.id === "hospital" ? 236 : 280) : (scene.id === "hospital" ? 154 : 190);
  for (let gx = Math.floor(left / cell); gx <= Math.ceil(right / cell); gx += 1) {
    for (let gy = Math.floor(top / cell); gy <= Math.ceil(bottom / cell); gy += 1) {
      const hash = Math.abs(Math.sin(gx * 91.73 + gy * 47.19));
      if (hash < (scene.id === "hospital" ? .3 : .46)) continue;
      const x = gx * cell + hash * 74;
      const y = gy * cell + Math.abs(Math.cos(gx * 33.1 - gy * 61.7)) * 68;
      drawSceneProp(scene.id, x, y, hash, gx, gy);
    }
  }
}

function drawWorldTexture(texture, left, right, top, bottom, sceneId) {
  const arenaSize = sceneId === "cultivation" ? 1080 : 980;
  const useCachedPattern = Boolean(game.showcase || MOBILE_DEVICE || game.performance?.quality < .88 || game.performance?.slowFrames >= 2);
  if (game?.performance) game.performance.backgroundMode = useCachedPattern ? "cached-pattern" : "mirrored-tiles";
  if (useCachedPattern) {
    let pattern = battlefieldPatternCache.get(texture);
    if (!pattern) {
      pattern = ctx.createPattern(texture, "repeat");
      if (pattern?.setTransform && typeof DOMMatrix !== "undefined") {
        pattern.setTransform(new DOMMatrix().scale(arenaSize / texture.naturalWidth, arenaSize / texture.naturalHeight));
      }
      if (pattern) battlefieldPatternCache.set(texture, pattern);
    }
    if (pattern) {
      ctx.save();
      ctx.globalAlpha = sceneId === "snow" || sceneId === "moon" ? .9 : .94;
      ctx.fillStyle = pattern;
      ctx.fillRect(left, top, right - left, bottom - top);
      ctx.restore();
      return;
    }
  }
  const startX = Math.floor((left + arenaSize / 2) / arenaSize);
  const endX = Math.floor((right + arenaSize / 2) / arenaSize);
  const startY = Math.floor((top + arenaSize / 2) / arenaSize);
  const endY = Math.floor((bottom + arenaSize / 2) / arenaSize);
  ctx.save();
  ctx.globalAlpha = sceneId === "snow" || sceneId === "moon" ? .9 : .94;
  for (let gx = startX; gx <= endX; gx += 1) {
    for (let gy = startY; gy <= endY; gy += 1) {
      const x = gx * arenaSize - arenaSize / 2;
      const y = gy * arenaSize - arenaSize / 2;
      ctx.save();
      ctx.translate(x + arenaSize / 2, y + arenaSize / 2);
      ctx.scale(gx % 2 ? -1 : 1, gy % 2 ? -1 : 1);
      drawImageSafe(texture, -arenaSize / 2, -arenaSize / 2, arenaSize, arenaSize);
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawCultivationDomainDecor(left, right, top, bottom) {
  const domain = cultivationDomains[game.world.domainIndex] || cultivationDomains[0];
  ctx.save();
  const veil = ctx.createRadialGradient(game.player.x, game.player.y, 30, game.player.x, game.player.y, 480);
  veil.addColorStop(0, colorAlpha(domain.accent, .035)); veil.addColorStop(1, colorAlpha(domain.accent, .14));
  ctx.fillStyle = veil; ctx.fillRect(left, top, right - left, bottom - top);
  const spacing = 230;
  for (let gx = Math.floor(left / spacing); gx <= Math.ceil(right / spacing); gx += 1) {
    for (let gy = Math.floor(top / spacing); gy <= Math.ceil(bottom / spacing); gy += 1) {
      if ((Math.abs(gx * 7 + gy * 11) % 4) !== 0) continue;
      const x = gx * spacing + ((gy * 37) % 61), y = gy * spacing + ((gx * 29) % 53);
      ctx.save(); ctx.translate(x, y); ctx.globalAlpha = .34;
      if (domain.motif === "gate" || domain.motif === "hall") {
        ctx.fillStyle = colorAlpha(domain.accent, .45); ctx.fillRect(-22, -5, 44, 6); ctx.fillRect(-18, -38, 5, 39); ctx.fillRect(13, -38, 5, 39);
        ctx.strokeStyle = colorAlpha("#fff0ba", .5); ctx.beginPath(); ctx.moveTo(-29,-39);ctx.lineTo(0,-52);ctx.lineTo(29,-39);ctx.stroke();
      } else if (domain.motif === "swords") {
        ctx.fillStyle = domain.accent; for(let i=-1;i<=1;i+=1){ctx.save();ctx.translate(i*14,0);ctx.rotate(i*.16);ctx.fillRect(-1.5,-28,3,44);ctx.fillRect(-8,8,16,3);ctx.restore();}
      } else if (domain.motif === "wild") {
        ctx.strokeStyle = colorAlpha(domain.accent,.65);ctx.lineWidth=5;for(let i=0;i<4;i+=1){ctx.beginPath();ctx.moveTo(-22+i*14,17);ctx.quadraticCurveTo(-30+i*17,-9,-15+i*15,-28-i*4);ctx.stroke();}
      } else if (domain.motif === "stars") {
        ctx.fillStyle=domain.accent;for(let i=0;i<7;i+=1){const a=i/7*Math.PI*2;ctx.beginPath();ctx.arc(Math.cos(a)*31,Math.sin(a)*18,2+i%2,0,Math.PI*2);ctx.fill();}
      } else {
        ctx.strokeStyle=colorAlpha(domain.accent,.65);ctx.lineWidth=2;for(let i=-2;i<=2;i+=1){ctx.beginPath();ctx.moveTo(i*13-7,-42);ctx.lineTo(i*13+8,-12);ctx.lineTo(i*13,18);ctx.stroke();}
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawSceneProp(sceneId, x, y, hash, gx, gy) {
  const variant = Math.floor(hash * 10) % 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((hash - .5) * .34);
  ctx.globalAlpha = .58;
  ctx.fillStyle = "rgba(0,0,0,.2)";
  ctx.beginPath(); ctx.ellipse(2, 12, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  if (sceneId === "city") {
    if (variant === 0) {
      ctx.fillStyle = "#af6b35"; rr(-27, -10, 54, 18, 3); ctx.fill();
      ctx.fillStyle = "#f0d16d"; for (let stripe = -20; stripe < 22; stripe += 15) { ctx.save(); ctx.translate(stripe, -1); ctx.rotate(-.55); ctx.fillRect(-3, -9, 6, 18); ctx.restore(); }
      ctx.fillStyle = "#443229"; ctx.fillRect(-21, 8, 5, 11); ctx.fillRect(16, 8, 5, 11);
    } else {
      ctx.fillStyle = "#283b32"; rr(-18, -14, 36, 27, 4); ctx.fill(); ctx.strokeStyle = "#748879"; ctx.strokeRect(-12, -9, 24, 16);
      ctx.fillStyle = "rgba(204,255,132,.35)"; ctx.fillRect(-8, -5, 16, 3);
    }
  } else if (sceneId === "snow") {
    if (variant === 0) {
      ctx.fillStyle = "#edf9fb"; ctx.beginPath(); ctx.moveTo(-25, 13); ctx.lineTo(-5, -23); ctx.lineTo(8, -2); ctx.lineTo(20, -17); ctx.lineTo(28, 13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(112,181,202,.28)"; ctx.beginPath(); ctx.moveTo(-5, -23); ctx.lineTo(8, -2); ctx.lineTo(0, 13); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = "#315e6f"; rr(-20, -11, 40, 23, 3); ctx.fill(); ctx.strokeStyle = "#d6f4f8"; ctx.strokeRect(-15, -7, 30, 15); ctx.fillStyle = "#f1d77a"; ctx.fillRect(-2, -11, 4, 23);
    }
  } else if (sceneId === "hospital") {
    if (variant === 0) {
      ctx.fillStyle = "#dce9e5"; rr(-32, -11, 64, 22, 5); ctx.fill();
      ctx.strokeStyle = "#8db7ad"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#4cc8a1"; ctx.fillRect(-26, -7, 52, 5);
      ctx.fillStyle = "#516b66"; for (const wheel of [-22, 22]) { ctx.beginPath(); ctx.arc(wheel, 14, 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = "#a8d8cc"; ctx.beginPath(); ctx.moveTo(-25, 10); ctx.lineTo(-25, 15); ctx.moveTo(25, 10); ctx.lineTo(25, 15); ctx.stroke();
    } else if (variant === 1) {
      ctx.strokeStyle = "#a6c7c0"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(0, 15); ctx.moveTo(-11, -31); ctx.lineTo(11, -31); ctx.stroke();
      ctx.fillStyle = "rgba(111,238,202,.55)"; rr(-9, -26, 18, 22, 5); ctx.fill();
      ctx.strokeStyle = "rgba(198,255,239,.8)"; ctx.stroke(); ctx.fillStyle = "#dffff7"; ctx.fillRect(-1.5, -21, 3, 11); ctx.fillRect(-5, -17, 10, 3);
      ctx.fillStyle = "#607873"; ctx.beginPath(); ctx.arc(0, 17, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = "rgba(255,181,82,.18)"; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,196,96,.72)"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(255,209,122,.8)"; ctx.font = "900 19px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("☣", 0, 1);
    }
  } else if (sceneId === "orbit") {
    ctx.fillStyle = variant === 0 ? "#343c67" : "#252c4d"; rr(-28, -12, 56, 24, 4); ctx.fill();
    ctx.strokeStyle = "rgba(146,179,255,.65)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = "rgba(97,229,255,.65)"; for (let lamp = -18; lamp <= 18; lamp += 12) ctx.fillRect(lamp, -2, 6, 4);
    if (variant === 2) { ctx.strokeStyle = "rgba(255,186,75,.65)"; ctx.beginPath(); ctx.moveTo(-23, 8); ctx.lineTo(23, -8); ctx.stroke(); }
  } else if (sceneId === "mars") {
    ctx.fillStyle = "#7a412e"; ctx.beginPath(); ctx.ellipse(0, 2, 28, 13, .15, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#b76a43"; ctx.beginPath(); ctx.ellipse(-6, -2, 12, 6, -.2, 0, Math.PI * 2); ctx.fill();
  } else if (sceneId === "moon") {
    if (variant === 0) {
      ctx.fillStyle = "rgba(183,190,215,.26)"; ctx.beginPath(); ctx.ellipse(0, 3, 29, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(221,228,248,.45)"; ctx.beginPath(); ctx.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.strokeStyle = "#aeb8d0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 17); ctx.lineTo(0, -25); ctx.lineTo(17, -12); ctx.stroke();
      ctx.fillStyle = "rgba(124,161,221,.55)"; ctx.beginPath(); ctx.moveTo(2, -25); ctx.lineTo(21, -19); ctx.lineTo(2, -11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#aeb8d0"; ctx.beginPath(); ctx.arc(0, 18, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.strokeStyle = "#92d5ad"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0,18); ctx.quadraticCurveTo(-15,-2,0,-24); ctx.quadraticCurveTo(15,-2,0,18); ctx.stroke();
  }
  ctx.restore();
}

function drawCorpsePose(corpse, progress, alpha) {
  const enemy = corpse.model;
  if (!enemy || alpha <= 0) return;
  corpse.poseRendered = true;
  const s = corpse.size;
  const heavy = corpse.type === "tank" || corpse.type === "boss";
  const fall = Math.sin(Math.min(1, progress) * Math.PI / 2);
  const mechanical = ["wreck", "depower"].includes(corpse.deathMode);
  const spirit = corpse.deathMode === "spirit";
  const lysis = corpse.deathMode === "lysis";
  const motionScale = preferences.reduceMotion ? .28 : 1;
  const force = (heavy ? .32 : .62) * s * fall * motionScale;
  const fallAngle = mechanical ? 1.12 : spirit ? -.18 : lysis ? .36 : .78;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(corpse.x + Math.cos(corpse.impactAngle) * force, corpse.y + Math.sin(corpse.impactAngle) * force + (spirit ? -s * fall * .42 : s * fall * .28));
  ctx.rotate(corpse.rotation * .25 + fall * fallAngle * motionScale * (Math.cos(corpse.impactAngle) >= 0 ? 1 : -1));
  if (lysis) ctx.scale(1 + fall * .18, 1 - fall * .38);
  else ctx.scale(1 - fall * .06, 1 - fall * (heavy ? .18 : .27));
  if (corpse.sceneId === "cultivation") drawCultivationEnemy(enemy, s, false);
  else if (corpse.sceneId === "city" && cityZombieAtlas.complete && cityZombieAtlas.naturalWidth) drawCityZombieEnemy(enemy, s, false);
  else if (enemyAtlas.complete && enemyAtlas.naturalWidth) drawAtlasEnemy(enemy, s, false);
  else {
    if (corpse.sceneId === "city" || corpse.sceneId === "snow") drawHumanoidEnemy(enemy, s, false, corpse.sceneId === "snow");
    if (corpse.sceneId === "hospital") drawPathogenEnemy(enemy, s, false);
    if (corpse.sceneId === "orbit") drawVoidEnemy(enemy, s, false);
    if (corpse.sceneId === "mars") drawMartianEnemy(enemy, s, false);
    if (corpse.sceneId === "moon") drawLunarEnemy(enemy, s, false);
  }
  if (enemy.type === "ranged" || enemy.type === "caster") drawEnemyWeaponRole(enemy, s);
  ctx.restore();
}

function drawCorpse(corpse) {
  const fade = Math.min(1, corpse.life / 1.35);
  const progress = 1 - corpse.life / corpse.maxLife;
  const dissolve = Math.max(0, progress);
  const s = corpse.size;
  const poseEnd = LOW_POWER_DEVICE ? .085 : .16;
  const poseAlpha = 1 - Math.max(0, Math.min(1, (progress - poseEnd * .58) / (poseEnd * .42)));
  const residueAlpha = Math.max(0, Math.min(1, (progress - poseEnd * .48) / (poseEnd * .42)));
  drawCorpsePose(corpse, Math.min(1, progress / poseEnd), poseAlpha * fade);
  if (residueAlpha <= 0) return;
  corpse.residueRendered = true;
  const mass = corpse.type === "tank" || corpse.type === "boss" ? 1.24 : corpse.type === "runner" || corpse.type === "mini" ? .78 : 1;
  ctx.save();
  ctx.globalAlpha = fade * .88 * residueAlpha;
  ctx.translate(corpse.x, corpse.y + s * .65);
  ctx.rotate(corpse.rotation);

  if (corpse.sceneId === "city") {
    const flesh = corpse.type === "tank" ? "#6b302d" : "#873f38";
    ctx.fillStyle = "rgba(82,9,11,.44)"; ctx.beginPath(); ctx.ellipse(0, 4, s * 1.18 * mass, s * .35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flesh; ctx.beginPath(); ctx.ellipse(-s * .25, -2, s * .58 * mass, s * .28, -.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * .52 * mass, -2, s * .22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d1b49b"; ctx.lineWidth = Math.max(1.5, s * .08); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-s * .5, -2); ctx.lineTo(-s * .92 * mass, -s * .2); ctx.moveTo(s * .02, 1); ctx.lineTo(s * .46 * mass, s * .27); ctx.stroke();
  } else if (corpse.sceneId === "snow") {
    ctx.fillStyle = "rgba(105,184,211,.27)"; ctx.beginPath(); ctx.ellipse(0, 5, s * 1.16 * mass, s * .34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#9fcbd7"; ctx.beginPath(); ctx.ellipse(-s*.18,0,s*.55*mass,s*.27,-.18,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#e7fbff";
    for (let index = 0; index < 5; index += 1) { const angle = corpse.seed + index * 1.7; const radius = s * (.35 + index % 2 * .34); ctx.save(); ctx.translate(Math.cos(angle)*radius, Math.sin(angle)*radius*.45); ctx.rotate(angle); ctx.beginPath(); ctx.moveTo(0,-s*.22);ctx.lineTo(s*.1,s*.12);ctx.lineTo(-s*.09,s*.1);ctx.closePath();ctx.fill();ctx.restore(); }
  } else if (corpse.sceneId === "hospital") {
    ctx.fillStyle = colorAlpha(corpse.color, .5); ctx.beginPath(); ctx.ellipse(0, 2, s * 1.08 * mass, s * .43, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colorAlpha(corpse.deathColor, .55); ctx.lineWidth = 1.5;
    for (let index = 0; index < 8; index += 1) { const angle = index / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(angle)*s*.38,Math.sin(angle)*s*.14);ctx.lineTo(Math.cos(angle)*s*(.85+mass*.16),Math.sin(angle)*s*.4);ctx.stroke(); }
    ctx.fillStyle = colorAlpha("#d9fff2", .48); for (let index=0;index<4;index+=1){ctx.beginPath();ctx.arc(Math.cos(index*1.8)*s*.62,Math.sin(index*1.8)*s*.2,s*(.07+index*.01),0,Math.PI*2);ctx.fill();}
  } else if (["orbit", "moon"].includes(corpse.sceneId)) {
    ctx.fillStyle = shade(corpse.color, corpse.sceneId === "moon" ? -12 : -28); ctx.beginPath(); ctx.moveTo(-s*mass,s*.18);ctx.lineTo(-s*.25,-s*.35);ctx.lineTo(s*.15,0);ctx.lineTo(s*.82*mass,-s*.18);ctx.lineTo(s*.42,s*.35);ctx.closePath();ctx.fill();
    ctx.strokeStyle = corpse.sceneId === "moon" ? "#a8cbff" : "#ff9a55"; ctx.lineWidth = 2; ctx.beginPath();ctx.moveTo(-s*.38,-s*.12);ctx.lineTo(-s*.05,s*.14);ctx.lineTo(s*.18,-s*.08);ctx.lineTo(s*.46,s*.18);ctx.stroke();
    ctx.fillStyle = colorAlpha(corpse.deathColor, .65); ctx.beginPath();ctx.arc(s*.05,0,s*.09,0,Math.PI*2);ctx.fill();
  } else if (corpse.sceneId === "mars") {
    ctx.fillStyle = "rgba(85,28,22,.42)"; ctx.beginPath();ctx.ellipse(0,4,s*1.12*mass,s*.35,0,0,Math.PI*2);ctx.fill();
    for (let index=0;index<5;index+=1){const angle=corpse.seed+index*1.42;const radius=s*(.18+index*.16);ctx.save();ctx.translate(Math.cos(angle)*radius,Math.sin(angle)*radius*.42);ctx.rotate(angle);ctx.fillStyle=index%2?"#713b2d":"#a95736";ctx.fillRect(-s*.2,-s*.11,s*.4,s*.22);ctx.strokeStyle="#ff8b47";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-s*.12,0);ctx.lineTo(s*.12,0);ctx.stroke();ctx.restore();}
  } else if (corpse.sceneId === "cultivation") {
    ctx.fillStyle = colorAlpha(corpse.color, .24); ctx.beginPath();ctx.ellipse(0,4,s*mass,s*.23,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle = colorAlpha(corpse.deathColor, .78); ctx.lineWidth = Math.max(2, s*.1); ctx.beginPath();ctx.arc(0,0,s*(.82-dissolve*.32),Math.PI*.08,Math.PI*.92);ctx.stroke();
    ctx.strokeStyle = colorAlpha("#fff1b8", .72);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-s*.72,s*.13);ctx.lineTo(s*.68,-s*.14);ctx.moveTo(s*.34,-s*.24);ctx.lineTo(s*.58,s*.2);ctx.stroke();
  }

  const dissolveParticles = game.performance.quality < .6 ? 3 : 8;
  for (let index = 0; index < dissolveParticles; index += 1) {
    const angle = corpse.seed + index * 2.17;
    const distance = s * (.25 + dissolve * (1.1 + (index % 3) * .25));
    ctx.globalAlpha = fade * residueAlpha * (1 - index / 11);
    ctx.fillStyle = corpse.deathColor || corpse.color;
    if (["freeze", "wreck", "depower", "ember"].includes(corpse.deathMode)) { ctx.save();ctx.translate(Math.cos(angle)*distance,Math.sin(angle)*distance-dissolve*s*.6);ctx.rotate(angle+dissolve*4);ctx.fillRect(-s*.04,-s*.09,s*.08,s*.18);ctx.restore(); }
    else { ctx.beginPath();ctx.arc(Math.cos(angle)*distance,Math.sin(angle)*distance-dissolve*s*(corpse.deathMode==="spirit"?1.15:.6),Math.max(1,s*.045),0,Math.PI*2);ctx.fill(); }
  }
  ctx.restore();
}

function drawBossDemise(demise) {
  const sequence = game.victorySequence;
  if (!sequence) return;
  const progress = Math.max(0, Math.min(1, sequence.time / sequence.duration));
  const stagger = Math.min(1, progress / .18);
  const fall = Math.max(0, Math.min(1, (progress - .16) / .48));
  const dissolve = Math.max(0, Math.min(1, (progress - .58) / .38));
  const s = demise.size;
  const wreck = ["wreck", "shutdown"].includes(demise.defeatMode);
  const ascend = demise.defeatMode === "ascend";
  const fallAngle = wreck ? 1.18 : ascend ? -.08 : .82;
  ctx.save();
  ctx.translate(demise.x, demise.y + (ascend ? -fall * s * .72 : fall * s * .58));
  ctx.rotate(Math.sin(stagger * Math.PI * 4) * (1 - stagger) * .1 + fall * fallAngle);
  ctx.scale(1 + stagger * .05, Math.max(.12, 1 - fall * .3 - dissolve * .48));
  ctx.globalAlpha = Math.max(0, 1 - dissolve * .92);
  drawBossDamageState(demise, s, "back");
  drawBossSignatureLayer(demise, s, "back");
  if (game.scene.id === "cultivation") drawCultivationEnemy(demise, s, false);
  else if (game.scene.id === "city" && cityZombieAtlas.complete && cityZombieAtlas.naturalWidth) drawCityZombieEnemy(demise, s, false);
  else if (enemyAtlas.complete && enemyAtlas.naturalWidth) drawAtlasEnemy(demise, s, false);
  else {
    if (game.scene.id === "city" || game.scene.id === "snow") drawHumanoidEnemy(demise, s, false, game.scene.id === "snow");
    if (game.scene.id === "hospital") drawPathogenEnemy(demise, s, false);
    if (game.scene.id === "orbit") drawVoidEnemy(demise, s, false);
    if (game.scene.id === "mars") drawMartianEnemy(demise, s, false);
    if (game.scene.id === "moon") drawLunarEnemy(demise, s, false);
  }
  drawBossDamageState(demise, s, "front");
  if (!LOW_POWER_DEVICE) drawBossSignatureLayer(demise, s, "front");
  ctx.restore();

  const fragmentCount = LOW_POWER_DEVICE ? 5 : 11;
  ctx.save(); ctx.translate(demise.x, demise.y);
  for (let index = 0; index < fragmentCount; index += 1) {
    const angle = demise.sway + index * 2.17;
    const distance = s * (.28 + dissolve * (1.1 + index % 3 * .24));
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance * .58 - (ascend ? dissolve * s * 1.2 : 0);
    ctx.globalAlpha = Math.max(0, dissolve * (1 - index / (fragmentCount + 2)));
    ctx.fillStyle = index % 3 ? sequence.profile.color : "#ffffff";
    if (["shatter", "crumble"].includes(demise.defeatMode)) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle + dissolve * 5); ctx.beginPath(); ctx.moveTo(0,-s*.11); ctx.lineTo(s*.09,s*.1); ctx.lineTo(-s*.08,s*.07); ctx.closePath(); ctx.fill(); ctx.restore();
    } else if (["wreck", "shutdown"].includes(demise.defeatMode)) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.fillRect(-s*.1,-s*.045,s*.2,s*.09); ctx.restore();
    } else if (demise.defeatMode === "dissolve") {
      ctx.beginPath(); ctx.arc(x, y, s * (.045 + index % 3 * .018), 0, Math.PI * 2); ctx.fill();
    } else if (ascend) {
      ctx.strokeStyle = sequence.profile.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + s*.16); ctx.lineTo(x, y - s*.18); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(x, y, s*.08, s*.045, angle, 0, Math.PI*2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawEnemyAttackCue(enemy, s) {
  if (!(enemy.attackWindup > 0) || !(enemy.attackWindupMax > 0)) return;
  const progress = Math.min(1, Math.max(0, 1 - enemy.attackWindup / enemy.attackWindupMax));
  const isRanged = enemy.type === "ranged" || enemy.type === "caster";
  const cueColor = enemy.type === "caster" ? game.scene.colors.hit : enemy.type === "ranged" ? game.scene.colors.shot : "#ff8a70";
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(enemy.attackAngle || 0);
  ctx.globalCompositeOperation = "source-over";
  if (isRanged) {
    const targetDistance = Math.hypot(enemy.attackTargetX - enemy.x, enemy.attackTargetY - enemy.y);
    const cueLength = Math.min(targetDistance, s * (enemy.type === "caster" ? 4.1 : 3.5));
    ctx.strokeStyle = "rgba(5,7,9,.82)"; ctx.lineWidth = enemy.type === "caster" ? 7 : 5;
    ctx.beginPath(); ctx.moveTo(s * .72, 0); ctx.lineTo(cueLength, 0); ctx.stroke();
    ctx.strokeStyle = colorAlpha(cueColor, .55 + progress * .4); ctx.lineWidth = enemy.type === "caster" ? 3.5 : 2;
    ctx.setLineDash(enemy.type === "caster" ? [7, 5] : [12, 7]); ctx.lineDashOffset = -ambienceTime * 36;
    ctx.beginPath(); ctx.moveTo(s * .72, 0); ctx.lineTo(cueLength, 0); ctx.stroke(); ctx.setLineDash([]);
    ctx.translate(cueLength, 0);
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 5 + progress * 7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = colorAlpha(cueColor, .38 + progress * .42);
    ctx.beginPath(); ctx.arc(0, 0, 3 + progress * 4, 0, Math.PI * 2); ctx.fill();
  } else {
    const profile = getEnemyMeleeAttackProfile();
    const glint = s * (.08 + progress * .12);
    enemy.meleeCueRendered = true;
    ctx.translate(s * (.46 + progress * .16), -s * .2);
    ctx.strokeStyle = colorAlpha(profile.accent, .52 + progress * .45);
    ctx.fillStyle = colorAlpha(profile.color, .42 + progress * .4);
    ctx.lineWidth = Math.max(1.2, s * .045);
    ctx.beginPath(); ctx.moveTo(-glint * 1.5, 0); ctx.lineTo(glint * 1.5, 0); ctx.moveTo(0, -glint); ctx.lineTo(0, glint); ctx.stroke();
    if (profile.motif === "frostClaw") {
      ctx.beginPath(); ctx.moveTo(0, -glint * 1.4); ctx.lineTo(glint, glint); ctx.lineTo(-glint, glint); ctx.closePath(); ctx.stroke();
    } else if (profile.motif === "membrane") {
      ctx.beginPath(); ctx.ellipse(0, 0, glint * 1.35, glint * .72, progress, 0, Math.PI * 2); ctx.stroke();
    } else if (profile.motif === "pincer") {
      ctx.beginPath(); ctx.moveTo(-glint, -glint); ctx.lineTo(glint * .4, 0); ctx.lineTo(-glint, glint); ctx.stroke();
    } else if (profile.motif === "piston") {
      ctx.strokeRect(-glint, -glint * .62, glint * 2, glint * 1.24);
    } else if (profile.motif === "sword") {
      ctx.rotate(-.35); ctx.fillRect(-glint * 1.35, -glint * .16, glint * 2.7, glint * .32);
    } else {
      ctx.beginPath(); ctx.moveTo(glint * 1.25, 0); ctx.lineTo(-glint * .65, -glint * .7); ctx.lineTo(-glint * .25, 0); ctx.lineTo(-glint * .65, glint * .7); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawBossDamageState(enemy, s, pass) {
  if (enemy.type !== "boss") return;
  const healthStage = enemy.hp / Math.max(1, enemy.maxHp) <= .32 ? 2 : enemy.hp / Math.max(1, enemy.maxHp) <= .68 ? 1 : 0;
  const stage = Math.max(enemy.bossDamageStage || 0, healthStage);
  if (stage <= 0) return;
  const profile = getBossDamageProfile();
  const pulse = Math.min(1, (enemy.bossDamagePulse || 0) / 1.15);
  enemy.bossDamageStage = stage;
  enemy.bossDamageRendered = true;
  if (pass === "back") enemy.bossDamageBackRendered = true;
  else enemy.bossDamageFrontRendered = true;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (pass === "back") {
    const leakCount = LOW_POWER_DEVICE ? 1 : stage + 1;
    ctx.globalCompositeOperation = allowExpensiveGlow() ? "lighter" : "source-over";
    for (let leak = 0; leak < leakCount; leak += 1) {
      const side = leak % 2 ? 1 : -1;
      const x = side * s * (.3 + leak * .13);
      const y = -s * (.2 + leak * .18);
      const drift = Math.sin(ambienceTime * (1.5 + leak * .2) + enemy.sway + leak) * s * .18;
      if (LOW_POWER_DEVICE) ctx.strokeStyle = colorAlpha(profile.primary, .32 + pulse * .18);
      else {
        const trail = ctx.createLinearGradient(x, y, x + drift, y - s * (.72 + stage * .18));
        trail.addColorStop(0, colorAlpha(profile.primary, .42 + pulse * .25));
        trail.addColorStop(1, colorAlpha(profile.primary, 0));
        ctx.strokeStyle = trail;
      }
      ctx.lineWidth = stage === 2 ? 5 : 3;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - drift * .3, y - s*.2, x + drift * .6, y - s*.48, x + drift, y - s*(.72 + stage*.18)); ctx.stroke();
    }
    ctx.restore();
    return;
  }

  const glow = LOW_POWER_DEVICE ? 0 : 7 + stage * 5 + pulse * 9;
  if (glow && allowExpensiveGlow()) { ctx.shadowColor = profile.primary; ctx.shadowBlur = glow; }
  const left = -s * .34;
  const right = s * .3;
  const upper = -s * .58;
  const lower = s * .22;
  if (profile.mode === "fleshArmor") {
    ctx.fillStyle = colorAlpha(profile.secondary, .88);
    ctx.beginPath(); ctx.ellipse(left, upper, s*.24, s*(.1 + stage*.035), -.48, 0, Math.PI*2); ctx.fill();
    if (stage >= 2) { ctx.beginPath(); ctx.ellipse(right, -s*.08, s*.29, s*.13, .35, 0, Math.PI*2); ctx.fill(); }
    ctx.strokeStyle = profile.primary; ctx.lineWidth = 2.4 + stage;
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side*s*.08,-s*.72);ctx.lineTo(side*s*.2,-s*.34);ctx.lineTo(side*s*.05,-s*.05);ctx.lineTo(side*s*.28,s*.32);ctx.stroke(); }
  } else if (profile.mode === "icePlate") {
    ctx.fillStyle = colorAlpha("#102e42", .72);
    ctx.beginPath(); ctx.moveTo(-s*.5,-s*.63);ctx.lineTo(-s*.12,-s*.82);ctx.lineTo(s*.04,-s*.42);ctx.lineTo(-s*.3,-s*.18);ctx.closePath();ctx.fill();
    ctx.strokeStyle = profile.primary; ctx.lineWidth = 2;
    for (let crack = 0; crack < 3 + stage; crack += 1) { const x = -s*.12 + crack*s*.1; ctx.beginPath();ctx.moveTo(x,-s*.7);ctx.lineTo(x+s*(crack%2?.18:-.14),-s*.3);ctx.lineTo(x+s*(crack%2?-.08:.12),s*.05);ctx.stroke(); }
    if (stage >= 2) { ctx.fillStyle=colorAlpha("#dffaff",.38);ctx.beginPath();ctx.moveTo(s*.08,-s*.48);ctx.lineTo(s*.5,-s*.34);ctx.lineTo(s*.33,s*.15);ctx.lineTo(s*.02,-s*.02);ctx.closePath();ctx.fill(); }
  } else if (profile.mode === "membraneRupture") {
    for (let lesion = 0; lesion < 2 + stage; lesion += 1) { const angle=enemy.sway+lesion*2.2;const x=Math.cos(angle)*s*.38;const y=-s*.22+Math.sin(angle)*s*.34;ctx.fillStyle=colorAlpha(profile.secondary,.78);ctx.beginPath();ctx.arc(x,y,s*(.13+lesion*.025),0,Math.PI*2);ctx.fill();ctx.strokeStyle=profile.primary;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,s*(.2+stage*.035),angle,angle+Math.PI*1.45);ctx.stroke(); }
    ctx.strokeStyle=colorAlpha("#effff9",.82);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(left,upper);ctx.bezierCurveTo(0,-s*.18,-s*.2,s*.08,right,lower);ctx.stroke();
  } else if (profile.mode === "hullBreach") {
    ctx.fillStyle = "rgba(3,8,17,.92)"; ctx.strokeStyle = profile.primary; ctx.lineWidth = 2.3;
    ctx.beginPath();ctx.moveTo(-s*.48,-s*.5);ctx.lineTo(-s*.12,-s*.7);ctx.lineTo(s*.05,-s*.36);ctx.lineTo(-s*.15,-s*.06);ctx.lineTo(-s*.5,-s*.18);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle=stage>=2?"#ff9a5e":"#9bf3ff";ctx.lineWidth=1.6;
    for(let wire=0;wire<2+stage;wire+=1){ctx.beginPath();ctx.moveTo(-s*.14,-s*.3+wire*s*.12);ctx.bezierCurveTo(s*.12,-s*.42+wire*s*.09,s*.04,s*.02+wire*s*.08,s*.38,s*.1+wire*s*.04);ctx.stroke();}
    if(stage>=2){ctx.fillStyle=colorAlpha("#ff613d",.72);ctx.fillRect(s*.14,-s*.56,s*.34,s*.08);}
  } else if (profile.mode === "magmaCrack") {
    ctx.strokeStyle = profile.secondary; ctx.lineWidth = 7; ctx.beginPath();ctx.moveTo(-s*.18,-s*.78);ctx.lineTo(s*.04,-s*.38);ctx.lineTo(-s*.12,-s*.05);ctx.lineTo(s*.26,s*.35);ctx.stroke();
    ctx.strokeStyle = profile.primary; ctx.lineWidth = 2.3 + stage; ctx.beginPath();ctx.moveTo(-s*.18,-s*.78);ctx.lineTo(s*.04,-s*.38);ctx.lineTo(-s*.12,-s*.05);ctx.lineTo(s*.26,s*.35);ctx.stroke();
    if(stage>=2){ctx.beginPath();ctx.moveTo(s*.04,-s*.38);ctx.lineTo(s*.45,-s*.6);ctx.moveTo(-s*.12,-s*.05);ctx.lineTo(-s*.48,s*.18);ctx.stroke();}
  } else if (profile.mode === "ceramicFracture") {
    ctx.fillStyle=colorAlpha(profile.secondary,.86);ctx.strokeStyle=profile.primary;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(left,upper);ctx.lineTo(s*.05,-s*.68);ctx.lineTo(s*.18,-s*.25);ctx.lineTo(-s*.12,-s*.05);ctx.lineTo(-s*.48,-s*.2);ctx.closePath();ctx.fill();ctx.stroke();
    for(let crack=0;crack<3+stage;crack+=1){const angle=-1.25+crack*.55;ctx.beginPath();ctx.moveTo(-s*.08,-s*.32);ctx.lineTo(-s*.08+Math.cos(angle)*s*(.42+crack*.05),-s*.32+Math.sin(angle)*s*(.42+crack*.05));ctx.stroke();}
    if(stage>=2){ctx.fillStyle=colorAlpha("#8fe7ff",.8);ctx.beginPath();ctx.arc(s*.3,s*.05,s*.09,0,Math.PI*2);ctx.fill();}
  } else {
    ctx.strokeStyle = profile.primary; ctx.lineWidth = 2.2 + stage;
    ctx.beginPath();ctx.moveTo(-s*.5,-s*.64);ctx.lineTo(-s*.12,-s*.28);ctx.lineTo(-s*.36,s*.18);ctx.moveTo(s*.42,-s*.7);ctx.lineTo(s*.14,-s*.22);ctx.lineTo(s*.4,s*.28);ctx.stroke();
    ctx.fillStyle = colorAlpha("#07140c", .72);
    ctx.beginPath();ctx.moveTo(-s*.32,-s*.46);ctx.lineTo(-s*.05,-s*.24);ctx.lineTo(-s*.2,s*.16);ctx.lineTo(-s*.46,-s*.06);ctx.closePath();ctx.fill();
    if(stage>=2){ctx.strokeStyle="#fff1b8";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s*.05,-s*.62);ctx.lineTo(s*.42,s*.18);ctx.moveTo(s*.32,-s*.16);ctx.lineTo(s*.56,-s*.32);ctx.stroke();}
  }
  ctx.shadowBlur = 0;
  ctx.globalCompositeOperation = "source-over";
  if (pulse > 0) {
    ctx.strokeStyle = colorAlpha(profile.primary, pulse * .75); ctx.lineWidth = 2 + pulse * 5;
    ctx.beginPath(); ctx.arc(0, -s*.2, s*(.7 + (1-pulse)*.42), 0, Math.PI*2); ctx.stroke();
  }
  ctx.restore();
}

function drawBossPhaseAura(enemy, s) {
  if (enemy.type !== "boss") return;
  const phase = enemy.bossPhase || 1;
  const damageStage = enemy.bossDamageStage || 0;
  const damageProfile = getBossDamageProfile();
  const transition = Math.min(1, (enemy.phaseTransition || 0) / 1.35);
  const color = phase === 3 ? "#ff4d6d" : phase === 2 ? game.scene.colors.hit : game.scene.colors.shot;
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.globalCompositeOperation = allowExpensiveGlow() ? "lighter" : "source-over";
  ctx.shadowColor = color;
  ctx.shadowBlur = allowExpensiveGlow() ? 12 + phase * 4 : 0;
  for (let ring = 0; ring < phase; ring += 1) {
    const radius = s * (1.08 + ring * .2) + transition * (32 + ring * 10);
    ctx.strokeStyle = colorAlpha(ring === phase - 1 ? "#ffffff" : color, .28 + phase * .09 + transition * .32);
    ctx.lineWidth = Math.max(1.5, 4.5 - ring);
    ctx.setLineDash(ring % 2 ? [8, 7] : [18, 9]);
    ctx.lineDashOffset = (ring % 2 ? 1 : -1) * ambienceTime * (22 + phase * 8);
    ctx.beginPath(); ctx.ellipse(0, s * .38, radius, radius * .34, ring * .18, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(7,5,10,.88)"; ctx.strokeStyle = color; ctx.lineWidth = 1.5;
  const plateHeight = damageStage > 0 ? 31 : 21;
  ctx.beginPath(); ctx.roundRect(-48, -s * 1.78, 96, plateHeight, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 9px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(`P${phase} · ${getBossPhaseName(phase)}`, 0, -s * 1.78 + (damageStage > 0 ? 9 : 10.5));
  if (damageStage > 0) { ctx.fillStyle = damageProfile.primary; ctx.font = "850 8px system-ui"; ctx.fillText(`${damageStage === 2 ? "重度" : "局部"} · ${damageProfile.label}`, 0, -s * 1.78 + 22); }
  ctx.restore();
}

function getBossActionPose(enemy) {
  const duration = Math.max(.001, enemy?.bossActionDuration || 0);
  const remaining = Math.max(0, enemy?.bossActionAnim || 0);
  if (!remaining || !duration) return { stage: "idle", progress: 0, charge: 0, strike: 0, impact: 0, recovery: 1, x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };
  const elapsed = Math.max(0, duration - remaining);
  const impactAt = Math.min(duration - .08, Math.max(.12, enemy.bossActionImpactDelay || duration * .72));
  const chargeRaw = Math.max(0, Math.min(1, elapsed / impactAt));
  const charge = chargeRaw * chargeRaw * (3 - 2 * chargeRaw);
  const recovery = Math.max(0, Math.min(1, (elapsed - impactAt) / Math.max(.12, duration - impactAt)));
  const impact = elapsed < impactAt ? 0 : Math.sin(Math.min(1, (elapsed - impactAt) / .2) * Math.PI);
  const strike = elapsed < impactAt ? charge * .94 : Math.max(0, 1 - recovery);
  const stage = elapsed < impactAt * .78 ? "windup" : elapsed < impactAt ? "locked" : recovery < .34 ? "impact" : "recovery";
  const motion = getBossSignature(enemy.sceneId || game?.scene?.id).motion;
  let x = 0; let y = 0; let rotation = 0; let scaleX = 1; let scaleY = 1;
  if (motion === "pounce") { y = -charge * 7 + impact * 15; rotation = -charge * .07 + impact * .1; scaleX += impact * .12; scaleY -= impact * .1; }
  else if (motion === "doubleSlam") { y = -charge * 9 + impact * 18; scaleX += impact * .16; scaleY -= impact * .14; }
  else if (motion === "bloom") { y = -charge * 5; rotation = charge * .06 - recovery * .06; scaleX += charge * .08 + impact * .09; scaleY += charge * .08 - impact * .06; }
  else if (motion === "broadside") { x = Math.sin(elapsed * 9) * charge * 2.5; y = -charge * 4; scaleX += charge * .14; scaleY -= charge * .04; }
  else if (motion === "hammerFall") { y = -charge * 10 + impact * 19; rotation = charge * -.11 + impact * .16; scaleX += impact * .14; scaleY -= impact * .13; }
  else if (motion === "gravityPress") { y = charge * 5 + impact * 10; scaleX += charge * .1 + impact * .08; scaleY -= charge * .07 + impact * .08; }
  else if (motion === "swordCommand") { y = -charge * 12 + impact * 8; rotation = Math.sin(elapsed * 8) * charge * .025; scaleX += impact * .06; scaleY += charge * .05 - impact * .05; }
  const comfort = preferences.reduceMotion ? .28 : 1;
  return { stage, progress: elapsed / duration, charge, strike, impact, recovery, x: x * comfort, y: y * comfort, rotation: rotation * comfort, scaleX: 1 + (scaleX - 1) * comfort, scaleY: 1 + (scaleY - 1) * comfort };
}

function drawBossSignatureLayer(enemy, s, pass) {
  if (enemy.type !== "boss") return;
  const profile = getBossSignature();
  const phase = enemy.bossPhase || 1;
  const active = enemy.bossActionAnim > 0;
  const actionPose = getBossActionPose(enemy);
  const strike = active ? actionPose.strike : Math.sin(ambienceTime * 2.1 + enemy.sway) * .08;
  const breathe = Math.sin(ambienceTime * 2.4 + enemy.sway) * s * .035;
  ctx.save();
  ctx.globalAlpha = .76 + phase * .07;
  if (allowExpensiveGlow()) { ctx.shadowColor = profile.color; ctx.shadowBlur = 7 + phase * 2; }

  if (LOW_POWER_DEVICE) {
    if (pass === "front" || (!active && !(enemy.phaseTransition > 0))) { ctx.restore(); return; }
    ctx.strokeStyle = profile.color; ctx.fillStyle = colorAlpha(profile.color, .58); ctx.lineWidth = Math.max(2, s * .055); ctx.lineCap = "round";
    const reach = s * (1.05 + strike * .28);
    if (profile.type === "mutantClaws") {
      for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side*s*.28,-s*.18); ctx.lineTo(side*reach,s*(.24+strike*.28)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(side*reach,s*.2); ctx.lineTo(side*s*1.3,s*.04); ctx.stroke(); }
    } else if (profile.type === "glacierFists") {
      for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(side*reach,s*(.12+strike*.52),s*.28,0,Math.PI*2); ctx.fill(); }
    } else if (profile.type === "viralTendrils") {
      for (let arm=0;arm<4;arm+=1){const a=arm/4*Math.PI*2+ambienceTime*.22;ctx.beginPath();ctx.moveTo(Math.cos(a)*s*.3,Math.sin(a)*s*.3);ctx.lineTo(Math.cos(a)*reach,Math.sin(a)*reach);ctx.stroke();}
    } else if (profile.type === "carrierCannons") {
      ctx.beginPath();ctx.moveTo(-s*.2,-s*.35);ctx.lineTo(-reach,-s*.55);ctx.lineTo(-s*.34,s*.2);ctx.moveTo(s*.2,-s*.35);ctx.lineTo(reach,-s*.55);ctx.lineTo(s*.34,s*.2);ctx.stroke();
    } else if (profile.type === "magmaHammer") {
      ctx.save();ctx.rotate(-.7+strike*1.25);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(s*1.45,-s*.72);ctx.stroke();ctx.fillRect(s*1.12,-s*.94,s*.5,s*.42);ctx.restore();
    } else if (profile.type === "gravityArms") {
      for(const side of[-1,1]){ctx.beginPath();ctx.moveTo(side*s*.28,-s*.2);ctx.lineTo(side*s*.78,0);ctx.lineTo(side*reach,s*(.3+strike*.3));ctx.stroke();}
    } else {
      for(let blade=0;blade<5;blade+=1){const a=blade/5*Math.PI*2+ambienceTime*.35;ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,-s*.72);ctx.lineTo(0,-reach);ctx.stroke();ctx.restore();}
    }
    ctx.restore();
    return;
  }

  if (profile.type === "mutantClaws") {
    if (pass === "back") {
      ctx.fillStyle = colorAlpha(profile.color, .45);
      for (const side of [-1, 1]) for (let spike = 0; spike < 3; spike += 1) {
        const y = -s * .66 + spike * s * .37;
        ctx.beginPath(); ctx.moveTo(side * s * .34, y); ctx.lineTo(side * s * (1.02 + phase * .08), y - s * .2); ctx.lineTo(side * s * .56, y + s * .13); ctx.closePath(); ctx.fill();
      }
    } else {
      ctx.strokeStyle = "#7b2725"; ctx.lineWidth = s * .22; ctx.lineCap = "round";
      for (const side of [-1, 1]) {
        const sweep = side * (.42 - strike * .72);
        ctx.save(); ctx.rotate(sweep); ctx.beginPath(); ctx.moveTo(side * s * .2, -s * .22); ctx.lineTo(side * s * 1.05, s * (.12 + strike * .3)); ctx.stroke();
        ctx.strokeStyle = "#f6c5a5"; ctx.lineWidth = Math.max(2, s * .045);
        for (let claw = -1; claw <= 1; claw += 1) { ctx.beginPath(); ctx.moveTo(side * s * 1.02, s * (.03 + claw * .12)); ctx.lineTo(side * s * 1.38, s * (-.06 + claw * .16)); ctx.stroke(); }
        ctx.restore();
      }
    }
  } else if (profile.type === "glacierFists") {
    if (pass === "back") {
      ctx.fillStyle = colorAlpha("#74cfe9", .55);
      for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side*s*.28,-s*.72); ctx.lineTo(side*s*.88,-s*1.05); ctx.lineTo(side*s*.72,-s*.35); ctx.closePath(); ctx.fill(); }
    } else {
      for (const side of [-1, 1]) {
        const x = side * s * (1.02 - strike * .46);
        const y = s * (.05 + strike * .78) + breathe;
        ctx.fillStyle = "#dffaff"; ctx.strokeStyle = "#79d7ef"; ctx.lineWidth = 3;
        ctx.beginPath(); for (let point = 0; point < 6; point += 1) { const a = point/6*Math.PI*2; const r = s*(point%2?.32:.43); const px=x+Math.cos(a)*r; const py=y+Math.sin(a)*r; if (!point) ctx.moveTo(px,py); else ctx.lineTo(px,py); } ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
  } else if (profile.type === "viralTendrils") {
    if (pass === "back") {
      ctx.strokeStyle = profile.color; ctx.lineWidth = Math.max(3, s * .08); ctx.lineCap = "round";
      for (let arm = 0; arm < 7; arm += 1) {
        const angle = arm / 7 * Math.PI * 2 + ambienceTime * .28;
        const length = s * (1.15 + phase * .12 + strike * .35);
        ctx.beginPath(); ctx.moveTo(Math.cos(angle)*s*.35, Math.sin(angle)*s*.35);
        ctx.bezierCurveTo(Math.cos(angle+.7)*length*.55, Math.sin(angle+.7)*length*.55, Math.cos(angle-.35)*length*.82, Math.sin(angle-.35)*length*.82, Math.cos(angle)*length, Math.sin(angle)*length); ctx.stroke();
      }
    } else {
      ctx.fillStyle = colorAlpha("#f5fff7", .82);
      for (let cell=0;cell<phase+2;cell+=1){const a=ambienceTime*(1.4+cell*.1)+cell*2.1;ctx.beginPath();ctx.arc(Math.cos(a)*s*.72,Math.sin(a)*s*.58,s*.08,0,Math.PI*2);ctx.fill();}
    }
  } else if (profile.type === "carrierCannons") {
    if (pass === "back") {
      const spread = .64 + strike * .34;
      ctx.fillStyle = "#293b72"; ctx.strokeStyle = profile.color; ctx.lineWidth = 2;
      for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side*s*.22,-s*.4); ctx.lineTo(side*s*(1.58+strike*.18),-s*spread); ctx.lineTo(side*s*1.28,s*.34); ctx.lineTo(side*s*.28,s*.2); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = "#eaffff";
      for (const side of [-1,1]) for(let gun=0;gun<phase;gun+=1){ctx.fillRect(side*s*(.62+gun*.24)-s*.06,-s*(.53+gun*.03),s*.12,s*.28);}
    } else {
      ctx.strokeStyle = colorAlpha(profile.color, active ? .9 : .45); ctx.lineWidth = 3 + phase;
      ctx.beginPath(); ctx.ellipse(0, s*.08, s*(.8+strike*.25), s*(.3+strike*.08), ambienceTime*.7, 0, Math.PI*2); ctx.stroke();
    }
  } else if (profile.type === "magmaHammer") {
    if (pass === "back") {
      const rotation = -.76 + strike * 1.36;
      ctx.save(); ctx.rotate(rotation); ctx.strokeStyle = "#5d2b22"; ctx.lineWidth = s*.18; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(-s*.08,s*.15); ctx.lineTo(s*1.45,-s*.72); ctx.stroke();
      const lava=ctx.createLinearGradient(s*1.05,-s*.98,s*1.7,-s*.38);lava.addColorStop(0,"#4a211b");lava.addColorStop(.5,"#ff6a36");lava.addColorStop(1,"#ffd06b");ctx.fillStyle=lava;ctx.strokeStyle="#ffb05c";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(s*1.02,-s*1.06,s*.72,s*.62,s*.12);ctx.fill();ctx.stroke();ctx.restore();
    } else {
      ctx.fillStyle=colorAlpha("#ff5b32",.3+strike*.35);ctx.beginPath();ctx.ellipse(0,s*.72,s*(.65+strike*.55),s*(.16+strike*.12),0,0,Math.PI*2);ctx.fill();
    }
  } else if (profile.type === "gravityArms") {
    if (pass === "back") {
      ctx.strokeStyle="#555577";ctx.lineWidth=s*.18;ctx.lineCap="round";
      for(const side of[-1,1]){const reach=1+strike*.42;ctx.beginPath();ctx.moveTo(side*s*.3,-s*.24);ctx.lineTo(side*s*.82,-s*.02);ctx.lineTo(side*s*reach,s*(.28+strike*.35));ctx.stroke();ctx.fillStyle=profile.color;ctx.beginPath();ctx.arc(side*s*reach,s*(.28+strike*.35),s*.22,0,Math.PI*2);ctx.fill();}
    } else {
      ctx.strokeStyle=profile.color;ctx.lineWidth=2.5;
      for(let ring=0;ring<phase;ring+=1){ctx.beginPath();ctx.ellipse(0,s*.04,s*(.72+ring*.2+strike*.18),s*(.22+ring*.06),ambienceTime*(ring%2?-.7:.7),0,Math.PI*2);ctx.stroke();}
    }
  } else if (profile.type === "swordHalo") {
    if (pass === "back") {
      const count = 5 + phase * 2;
      for(let blade=0;blade<count;blade+=1){const a=blade/count*Math.PI*2+ambienceTime*(active?1.8:.45);const radius=s*(1.05+strike*.32);ctx.save();ctx.rotate(a);ctx.translate(0,-radius);ctx.rotate(Math.PI);ctx.fillStyle=blade%2?"#effff5":profile.color;ctx.beginPath();ctx.moveTo(0,-s*.42);ctx.lineTo(s*.07,s*.18);ctx.lineTo(0,s*.31);ctx.lineTo(-s*.07,s*.18);ctx.closePath();ctx.fill();ctx.fillStyle="#d9b76d";ctx.fillRect(-s*.12,s*.17,s*.24,s*.045);ctx.restore();}
    } else {
      ctx.strokeStyle=colorAlpha(profile.color,.7);ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,s*(.78+strike*.12),0,Math.PI*2);ctx.stroke();
    }
  }
  ctx.restore();
}

function drawEnemyHitReactionLayer(enemy, s, pulse) {
  if (!enemy.hitReaction || enemy.hitReactionTimer <= 0 || pulse <= 0) return;
  enemy.hitReactionRendered = true;
  const profile = getImpactMaterialProfile();
  const strength = (enemy.hitReactionStrength || 1) * pulse;
  const incomingX = -Math.cos(enemy.hitAngle || 0) * s * .48;
  const incomingY = -Math.sin(enemy.hitAngle || 0) * s * .38 - s * .24;
  ctx.save();
  ctx.translate(incomingX, incomingY);
  ctx.globalAlpha = Math.min(.92, .34 + strength * .58);
  if (!LOW_POWER_DEVICE && allowExpensiveGlow()) { ctx.shadowColor = profile.color; ctx.shadowBlur = 8 + strength * 8; }
  if (enemy.hitReaction === "slash") {
    ctx.rotate((Math.cos(enemy.hitAngle || 0) >= 0 ? -1 : 1) * .72);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2 + strength * 2.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-s * .76, 0); ctx.quadraticCurveTo(0, -s * .22 * strength, s * .9, 0); ctx.stroke();
    ctx.strokeStyle = profile.color; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-s * .62, s * .11); ctx.lineTo(s * .75, -s * .08); ctx.stroke();
  } else if (enemy.hitReaction === "ballistic") {
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.4 + strength * 1.4;
    for (let ray = 0; ray < 6; ray += 1) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(s * .12, 0); ctx.lineTo(s * (.3 + strength * .34), 0); ctx.stroke(); }
    ctx.fillStyle = profile.color; ctx.beginPath(); ctx.arc(0, 0, s * (.1 + strength * .08), 0, Math.PI * 2); ctx.fill();
  } else if (enemy.hitReaction === "crush") {
    ctx.strokeStyle = profile.color; ctx.lineWidth = 2.5 + strength * 3;
    ctx.beginPath(); ctx.ellipse(0, s * .16, s * (.48 + strength * .42), s * (.18 + strength * .1), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.4;
    for (let crack = -2; crack <= 2; crack += 1) { ctx.beginPath(); ctx.moveTo(crack * s * .14, s * .08); ctx.lineTo(crack * s * .2, s * (.42 + strength * .18)); ctx.stroke(); }
  } else {
    ctx.strokeStyle = profile.color; ctx.lineWidth = 1.7 + strength;
    for (let ring = 0; ring < 2; ring += 1) { ctx.beginPath(); ctx.ellipse(0, 0, s * (.22 + ring * .21 + strength * .18), s * (.14 + ring * .12), ambienceTime * (ring ? -.8 : 1), 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = "#ffffff";
    for (let node = 0; node < 4; node += 1) { const angle = node / 4 * Math.PI * 2 + ambienceTime * 2; ctx.beginPath(); ctx.arc(Math.cos(angle) * s * .4, Math.sin(angle) * s * .24, 1.6 + strength * 1.2, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

function getEnemyMeleeAttackPose(enemy) {
  if (!enemy || enemy.type === "ranged" || enemy.type === "caster") {
    return { active: false, stage: "idle", charge: 0, impact: 0, facing: 1 };
  }
  const windup = enemy.attackWindup > 0 && enemy.attackWindupMax > 0
    ? Math.max(0, Math.min(1, 1 - enemy.attackWindup / enemy.attackWindupMax))
    : 0;
  const recovery = enemy.attackRecovery > 0 && enemy.attackRecoveryMax > 0
    ? Math.max(0, Math.min(1, enemy.attackRecovery / enemy.attackRecoveryMax))
    : 0;
  const charge = windup * windup * (3 - 2 * windup);
  const impact = recovery * recovery * (3 - 2 * recovery);
  const stage = windup > 0 ? (windup < .72 ? "windup" : "locked") : recovery > .56 ? "impact" : recovery > 0 ? "recovery" : "idle";
  return {
    active: windup > 0 || recovery > 0,
    stage,
    charge,
    impact,
    facing: Math.cos(enemy.attackAngle || 0) >= 0 ? 1 : -1,
  };
}

function isEnemyArticulationEligible(enemy) {
  return enemy.type !== "boss" && ["city", "snow", "mars", "moon", "cultivation"].includes(game.scene.id);
}

function drawArticulatedEnemySprite(image, sourceX, sourceWidth, sourceHeight, destinationX, destinationY, width, height, enemy) {
  const budget = LOW_POWER_DEVICE ? 10 : 20;
  if (!isEnemyArticulationEligible(enemy) || game.enemyArticulationRendered >= budget || !isAssetRenderable(image)) return false;
  game.enemyArticulationRendered += 1;
  enemy.locomotionPoseRendered = true;
  enemy.footPlantRendered = true;

  const moving = enemy.isMoving && enemy.attackWindup <= 0;
  const contactPose = getEnemyMeleeAttackPose(enemy);
  if (contactPose.active) {
    enemy.meleeAttackPoseRendered = true;
    enemy.meleeAttackStageRendered = contactPose.stage;
  }
  const motionWeight = moving ? Math.min(1, .34 + (enemy.motionSpeed || 0) / Math.max(42, enemy.speed || 42) * .66) : 0;
  const phase = enemy.walkPhase || 0;
  const step = Math.sin(phase) * motionWeight;
  const brace = contactPose.facing * (contactPose.impact * .62 - contactPose.charge * .32);
  const split = .565;
  const overlap = .024;
  const hipY = destinationY + height * split;
  const sourceSplitY = sourceHeight * split;
  const sourceLowerHeight = sourceHeight * (1 - split);
  const destinationLowerHeight = height * (1 - split);

  // The feet darken and compress against the same ground plane as the actor
  // shadow. This makes contact legible without adding particles per enemy.
  ctx.save();
  ctx.filter = "none";
  ctx.globalAlpha *= .17 + motionWeight * .08;
  ctx.fillStyle = game.scene.id === "cultivation" ? "#9bd8b2" : game.scene.id === "snow" ? "#dff8ff" : "#171c20";
  for (const side of [-1, 1]) {
    const footPhase = side < 0 ? step : -step;
    const planted = 1 - Math.max(0, footPhase) * .58;
    ctx.beginPath();
    ctx.ellipse(destinationX + width * (.5 + side * .105 + footPhase * .025), destinationY + height * .985, width * .105 * planted, height * .018, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Two independent lower-body crops create a genuine alternating stride.
  // The upper crop is then counter-balanced so the enemy no longer slides as
  // one rigid card across the battlefield.
  for (const side of [-1, 1]) {
    const legPhase = (side < 0 ? step : -step) + brace * (side === contactPose.facing ? .22 : -.12);
    const lift = Math.max(0, legPhase) * height * .024;
    const halfSourceWidth = sourceWidth * .5;
    const halfDestinationWidth = width * .5;
    const hipX = destinationX + width * (.5 + side * .105);
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(legPhase * (enemy.type === "runner" ? .105 : .068));
    ctx.translate(0, -lift);
    drawImageSafe(
      image,
      sourceX + (side < 0 ? 0 : halfSourceWidth), sourceSplitY,
      halfSourceWidth, sourceLowerHeight,
      destinationX + (side < 0 ? 0 : halfDestinationWidth) - hipX,
      0,
      halfDestinationWidth, destinationLowerHeight,
    );
    ctx.restore();
  }

  const torsoLean = step * (enemy.type === "runner" ? -.028 : -.016)
    + contactPose.facing * (contactPose.impact * .19 - contactPose.charge * .105);
  const torsoShift = step * width * .012
    + contactPose.facing * width * (contactPose.impact * .11 - contactPose.charge * .035);
  const torsoDrop = contactPose.impact * height * .018;
  ctx.save();
  ctx.translate(destinationX + width * .5 + torsoShift, hipY + torsoDrop);
  ctx.rotate(torsoLean);
  drawImageSafe(
    image,
    sourceX, 0, sourceWidth, sourceHeight * (split + overlap),
    -width * .5, -height * split,
    width, height * (split + overlap),
  );
  ctx.restore();
  return true;
}

function drawEnemyMeleeActionLayer(enemy, s) {
  const pose = getEnemyMeleeAttackPose(enemy);
  if (!pose.active || enemy.type === "ranged" || enemy.type === "caster") return;
  const profile = getEnemyMeleeAttackProfile();
  const force = Math.max(pose.charge * .42, pose.impact);
  const reach = s * (.48 + pose.charge * .16 + pose.impact * .62);
  enemy.meleeActionRendered = true;
  ctx.save();
  ctx.rotate(enemy.attackAngle || 0);
  ctx.translate(s * .28, -s * .18);
  ctx.globalAlpha *= .24 + force * .7;
  ctx.strokeStyle = profile.color;
  ctx.fillStyle = colorAlpha(profile.color, .54 + force * .28);
  ctx.lineWidth = Math.max(1.4, s * (.045 + pose.impact * .055));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (!LOW_POWER_DEVICE && allowExpensiveGlow()) { ctx.shadowColor = profile.color; ctx.shadowBlur = 5 + force * 9; }

  if (profile.motif === "claw") {
    for (let claw = -1; claw <= 1; claw += 1) {
      ctx.beginPath();
      ctx.moveTo(s * .05, claw * s * .16);
      ctx.quadraticCurveTo(reach * .58, claw * s * .1 - pose.impact * s * .2, reach, claw * s * .24);
      ctx.stroke();
    }
  } else if (profile.motif === "frostClaw") {
    for (let shard = -1; shard <= 1; shard += 1) {
      ctx.beginPath(); ctx.moveTo(0, shard * s * .14); ctx.lineTo(reach * .48, shard * s * .08); ctx.lineTo(reach, shard * s * .2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(reach * .48, shard * s * .08); ctx.lineTo(reach * .68, shard * s * .08 - s * .18); ctx.stroke();
    }
  } else if (profile.motif === "membrane") {
    for (let cell = 0; cell < 3; cell += 1) {
      const x = reach * (.28 + cell * .28);
      ctx.beginPath(); ctx.ellipse(x, (cell - 1) * s * .12, s * (.16 + pose.impact * .08), s * .1, cell * .4, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (profile.motif === "pincer") {
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, side * s * .18); ctx.lineTo(reach * .58, side * s * (.32 - pose.impact * .14)); ctx.lineTo(reach, side * s * .08); ctx.stroke();
    }
  } else if (profile.motif === "talon") {
    ctx.beginPath(); ctx.moveTo(0, s * .14); ctx.lineTo(reach * .82, -s * .24); ctx.lineTo(reach, 0); ctx.lineTo(reach * .36, s * .24); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = profile.accent; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(s * .16, s * .09); ctx.lineTo(reach * .78, -s * .12); ctx.stroke();
  } else if (profile.motif === "piston") {
    ctx.strokeRect(s * .05, -s * .12, reach * .72, s * .24);
    ctx.fillRect(reach * .66, -s * (.2 + pose.impact * .05), s * .28, s * (.4 + pose.impact * .1));
    ctx.strokeStyle = profile.accent; ctx.beginPath(); ctx.moveTo(s * .12, 0); ctx.lineTo(reach * .62, 0); ctx.stroke();
  } else {
    ctx.strokeStyle = profile.accent;
    ctx.lineWidth = Math.max(1.8, s * .07);
    ctx.beginPath(); ctx.moveTo(-s * .08, s * .14); ctx.lineTo(reach, -s * .12); ctx.stroke();
    ctx.strokeStyle = profile.color; ctx.lineWidth = Math.max(1.2, s * .04);
    ctx.beginPath(); ctx.arc(reach * .06, 0, reach * (.82 + pose.impact * .24), -.62, .55); ctx.stroke();
  }
  ctx.restore();
}

function drawEnemy(enemy, clarityPass = false) {
  const s = enemy.size;
  const frozen = enemy.slowTimer > 0;
  ctx.save();
  const openingProgress = getOpeningEntryProgress(enemy);
  const openingEase = 1 - Math.pow(1 - openingProgress, 3);
  if (enemy.openingEntrant && openingProgress < 1) {
    ctx.globalAlpha = .18 + openingEase * .82;
  }
  const kick = enemy.hitKick || 0;
  const kickAngle = enemy.hitAngle || 0;
  const reactionDuration = Math.max(.001, enemy.hitReactionMax || 0);
  const reactionProgress = enemy.hitReactionTimer > 0 ? 1 - enemy.hitReactionTimer / reactionDuration : 1;
  const reactionPulse = enemy.hitReactionTimer > 0 ? Math.sin(Math.min(1, reactionProgress) * Math.PI) * (enemy.hitReactionStrength || 1) : 0;
  const reactionMotion = preferences.reduceMotion ? .28 : 1;
  let reactionRotate = 0;
  let reactionScaleX = 1;
  let reactionScaleY = 1;
  let reactionJitterX = 0;
  let reactionJitterY = 0;
  const reactionSide = Math.cos(kickAngle) >= 0 ? 1 : -1;
  if (enemy.hitReaction === "slash") {
    reactionRotate = reactionSide * reactionPulse * -.13;
    reactionScaleX += reactionPulse * .08;
    reactionScaleY -= reactionPulse * .1;
  } else if (enemy.hitReaction === "ballistic") {
    reactionRotate = reactionSide * reactionPulse * -.045;
    reactionScaleX -= reactionPulse * .07;
    reactionScaleY += reactionPulse * .055;
  } else if (enemy.hitReaction === "crush") {
    reactionScaleX += reactionPulse * .17;
    reactionScaleY -= reactionPulse * .21;
    reactionJitterY = reactionPulse * s * .08;
  } else if (enemy.hitReaction === "elemental") {
    reactionScaleX += reactionPulse * .06;
    reactionScaleY += reactionPulse * .04;
    reactionJitterX = Math.sin(game.elapsed * 92 + enemy.sway) * reactionPulse * s * .055;
    reactionJitterY = Math.cos(game.elapsed * 78 + enemy.sway) * reactionPulse * s * .035;
  }
  const windupProgress = enemy.attackWindupMax > 0 && enemy.attackWindup > 0 ? 1 - enemy.attackWindup / enemy.attackWindupMax : 0;
  const attackLean = enemy.attackWindup > 0
    ? (enemy.type === "ranged" || enemy.type === "caster" ? -.055 : -.12 + windupProgress * .15)
    : enemy.attackRecovery > 0 ? .07 * Math.min(1, enemy.attackRecovery / .18) : 0;
  const bossPose = enemy.type === "boss" ? getBossActionPose(enemy) : { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };
  const bossCinematic = enemy.type === "boss" && game.bossCinematic?.bossId === enemy.id ? game.bossCinematic : null;
  const bossRevealProgress = bossCinematic ? Math.max(0, Math.min(1, bossCinematic.time / Math.max(.01, bossCinematic.duration))) : 1;
  const bossRevealEase = 1 - Math.pow(1 - Math.min(1, bossRevealProgress * 2.35), 3);
  const bossRevealEnvelope = bossCinematic ? Math.sin(bossRevealProgress * Math.PI) : 0;
  const bossRevealScale = bossCinematic?.type === "entrance" ? .7 + bossRevealEase * .3 : 1 + bossRevealEnvelope * .045;
  const bossRevealY = bossCinematic?.type === "entrance" ? -(1 - bossRevealEase) * s * .68 : -bossRevealEnvelope * s * .08;
  const entryOffset = enemy.openingEntrant ? (1 - openingEase) * 34 : 0;
  const entryAngle = enemy.openingEntryAngle || 0;
  const articulatedPose = isEnemyArticulationEligible(enemy);
  const contactPose = getEnemyMeleeAttackPose(enemy);
  const wholeBodyLunge = articulatedPose ? 0 : s * (contactPose.impact * .2 - contactPose.charge * .05);
  if (contactPose.active) {
    enemy.meleeAttackPoseRendered = true;
    enemy.meleeAttackStageRendered = contactPose.stage;
  }
  ctx.translate(
    enemy.x + Math.cos(entryAngle) * entryOffset + Math.cos(kickAngle) * kick + reactionJitterX * reactionMotion + bossPose.x + Math.cos(enemy.attackAngle || 0) * wholeBodyLunge,
    enemy.y + Math.sin(entryAngle) * entryOffset + Math.sin(kickAngle) * kick + reactionJitterY * reactionMotion + bossPose.y + bossRevealY + Math.sin(enemy.attackAngle || 0) * wholeBodyLunge,
  );
  if (bossCinematic?.type === "entrance") ctx.globalAlpha *= .34 + bossRevealEase * .66;
  if (enemy.openingEntrant && openingProgress < 1) ctx.scale(.68 + openingEase * .32, .76 + openingEase * .24);
  const idleRock = articulatedPose ? 0 : Math.sin(game.elapsed * 5 + enemy.sway) * (enemy.type === "runner" ? 0.12 : 0.06);
  const contactRotation = articulatedPose ? 0 : contactPose.facing * (contactPose.impact * .13 - contactPose.charge * .07);
  ctx.rotate(idleRock + attackLean * (articulatedPose ? .12 : .42) + contactRotation + reactionRotate * reactionMotion + bossPose.rotation);
  ctx.scale((1 + (reactionScaleX - 1) * reactionMotion) * bossPose.scaleX * bossRevealScale, (1 + (reactionScaleY - 1) * reactionMotion) * bossPose.scaleY * bossRevealScale);
  if (bossCinematic) bossCinematic.bossRendered = true;
  if (bossCinematic && !LOW_POWER_DEVICE) {
    ctx.shadowColor = getBossSignature().color;
    ctx.shadowBlur = 9 + bossRevealEnvelope * 8;
  }
  if (kick > 0) ctx.transform(1 - Math.min(.14, kick * .009), 0, 0, 1 + Math.min(.11, kick * .007), 0, 0);
  if (enemy.type === "boss" && enemy.bossReaction > 0) {
    const reaction = Math.min(1, enemy.bossReaction / .32);
    ctx.rotate((enemy.bossReactionSide || 1) * reaction * .075);
    ctx.scale(1 + reaction * .06, 1 - reaction * .09);
  }
  if (!clarityPass) {
    drawBossDamageState(enemy, s, "back");
    drawBossSignatureLayer(enemy, s, "back");
  }
  if (game.scene.id === "cultivation") drawCultivationEnemy(enemy, s, frozen);
  else if (game.scene.id === "city" && cityZombieAtlas.complete && cityZombieAtlas.naturalWidth) drawCityZombieEnemy(enemy, s, frozen);
  else if (enemyAtlas.complete && enemyAtlas.naturalWidth) drawAtlasEnemy(enemy, s, frozen);
  else {
    if (game.scene.id === "city" || game.scene.id === "snow") drawHumanoidEnemy(enemy, s, frozen, game.scene.id === "snow");
    if (game.scene.id === "hospital") drawPathogenEnemy(enemy, s, frozen);
    if (game.scene.id === "orbit") drawVoidEnemy(enemy, s, frozen);
    if (game.scene.id === "mars") drawMartianEnemy(enemy, s, frozen);
    if (game.scene.id === "moon") drawLunarEnemy(enemy, s, frozen);
  }
  if (bossCinematic) ctx.shadowBlur = 0;
  if (!clarityPass) {
    drawEnemyMeleeActionLayer(enemy, s);
    drawEnemyHitReactionLayer(enemy, s, reactionPulse);
    drawBossDamageState(enemy, s, "front");
    if (enemy.type === "ranged" || enemy.type === "caster") drawEnemyWeaponRole(enemy, s);
    if (!LOW_POWER_DEVICE) drawBossSignatureLayer(enemy, s, "front");
  }

  if (frozen) {
    ctx.strokeStyle = "rgba(151,235,255,.72)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, s * 1.02, 0, Math.PI * 2); ctx.stroke();
  }
  if (enemy.shield > 0 && game.scene.id !== "cultivation") {
    ctx.strokeStyle = "rgba(112,217,255,.72)";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, s * 1.16, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  if (clarityPass) return;
  drawBossPhaseAura(enemy, s);
  drawEnemyAttackCue(enemy, s);

  if ((enemy.type === "tank" || enemy.type === "boss") && enemy.hp < enemy.maxHp) {
    const width = s * 1.65;
    const barY = game.scene.endless ? enemy.y - s * (enemy.type === "boss" ? 2.15 : 2.62) : enemy.y - s * 1.48;
    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.fillRect(enemy.x - width / 2, barY, width, 4);
    ctx.fillStyle = enemy.type === "boss" ? "#ff5e52" : "#c6f476";
    ctx.fillRect(enemy.x - width / 2, barY, width * Math.max(0, enemy.hp / enemy.maxHp), 4);
  }
  if (game.scene.endless) {
    ctx.fillStyle = enemy.realm > game.player.level + 2 ? "#ff9c7d" : "rgba(226,255,221,.72)";
    ctx.font = "700 7px system-ui"; ctx.textAlign = "center";
    ctx.fillText(getRealmName(enemy.realm), enemy.x, enemy.y - s * (enemy.type === "boss" ? 2.26 : 2.76));
  }
}

function drawCityZombieEnemy(enemy, s, frozen) {
  const variants = { grunt: 0, shield: 1, runner: 2, mini: 2, tank: 3, splitter: 3, ranged: 4, caster: 4, boss: 5 };
  const variant = variants[enemy.type] ?? 0;
  const sourceWidth = cityZombieAtlas.naturalWidth / 6;
  const stride = Math.sin(game.elapsed * (enemy.type === "runner" ? 13 : 7) + enemy.sway);
  const scale = enemy.type === "boss" ? 1.08 : enemy.type === "tank" ? 1.03 : enemy.type === "mini" ? .72 : 1;
  const width = s * 2.42 * scale;
  const height = s * 3.28 * scale;
  const articulated = isEnemyArticulationEligible(enemy);
  ctx.save();
  if (!articulated) {
    ctx.translate(stride * s * .075, -Math.abs(stride) * s * .055);
    ctx.rotate(stride * (enemy.type === "runner" ? .075 : .025));
  }
  if (frozen) ctx.filter = "saturate(.45) hue-rotate(145deg) brightness(1.18)";
  if (enemy.flash > 0) ctx.filter = "brightness(2.25) saturate(.22)";
  const spriteRendered = articulated
    ? drawArticulatedEnemySprite(cityZombieAtlas, sourceWidth * variant, sourceWidth, cityZombieAtlas.naturalHeight, -width / 2, -height * .73, width, height, enemy)
    : drawImageSafe(cityZombieAtlas, sourceWidth * variant, 0, sourceWidth, cityZombieAtlas.naturalHeight, -width / 2, -height * .73, width, height);
  if (!spriteRendered) { ctx.fillStyle = enemy.color; ctx.beginPath(); ctx.roundRect(-s * .42, -s * 1.45, s * .84, s * 2.1, s * .3); ctx.fill(); }
  ctx.filter = "none";
  if (enemy.type === "runner") {
    ctx.strokeStyle = "rgba(180,235,220,.46)"; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.moveTo(-width * .3 - i * 7, height * .13 + i * 4); ctx.lineTo(-width * .56 - i * 10, height * .15 + i * 4); ctx.stroke(); }
  }
  if (enemy.type === "boss") {
    const aura = ctx.createRadialGradient(0, 0, s * .35, 0, 0, s * 1.55);
    aura.addColorStop(0, "rgba(255,74,46,0)"); aura.addColorStop(1, "rgba(255,74,46,.28)");
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, s * 1.55, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawAtlasEnemy(enemy, s, frozen) {
  const sceneIndex = Math.max(0, Math.min(5, game.sceneIndex));
  const sourceWidth = enemyAtlas.naturalWidth / 6;
  const scale = enemy.type === "runner" ? .88 : enemy.type === "tank" ? 1.14 : enemy.type === "boss" ? 1.06 : 1;
  const width = s * 2.35 * scale;
  const height = s * 3.05 * scale;
  const stride = Math.sin(game.elapsed * (enemy.type === "runner" ? 13 : 7) + enemy.sway) * s * .08;
  ctx.save();
  const grounded = !["hospital", "orbit"].includes(game.scene.id);
  const articulated = grounded && isEnemyArticulationEligible(enemy);
  ctx.translate(articulated ? 0 : grounded ? stride * .55 : 0, articulated ? 0 : grounded ? Math.abs(stride) * -.08 : stride * .55);
  if (grounded && !articulated) ctx.rotate(stride * (enemy.type === "runner" ? .006 : .003));
  if (frozen) ctx.filter = "saturate(.5) hue-rotate(145deg) brightness(1.2)";
  if (enemy.flash > 0) ctx.filter = "brightness(2.2) saturate(.2)";
  const spriteRendered = articulated
    ? drawArticulatedEnemySprite(enemyAtlas, sourceWidth * sceneIndex, sourceWidth, enemyAtlas.naturalHeight, -width / 2, -height * .69, width, height, enemy)
    : drawImageSafe(enemyAtlas, sourceWidth * sceneIndex, 0, sourceWidth, enemyAtlas.naturalHeight, -width / 2, -height * .69, width, height);
  if (!spriteRendered) { ctx.fillStyle = enemy.color; ctx.beginPath(); ctx.arc(0, -s * .28, s * .72, 0, Math.PI * 2); ctx.fill(); }
  ctx.filter = "none";
  if (enemy.type === "splitter") {
    ctx.fillStyle = colorAlpha(enemy.color, .7);
    for (const a of [0, 2.1, 4.2]) { ctx.beginPath(); ctx.arc(Math.cos(a) * s * .72, Math.sin(a) * s * .52, s * .13, 0, Math.PI * 2); ctx.fill(); }
  }
  if (enemy.type === "runner") {
    ctx.strokeStyle = colorAlpha(game.scene.colors.shot, .5); ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.moveTo(-width * .25 - i * 8, height * .12 + i * 4); ctx.lineTo(-width * .52 - i * 12, height * .15 + i * 4); ctx.stroke(); }
  }
  if (enemy.type === "tank") {
    ctx.strokeStyle = colorAlpha("#ffffff", .36); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -height * .18, width * .42, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  }
  if (enemy.type === "boss") {
    const bossAura = ctx.createRadialGradient(0, 0, s * .35, 0, 0, s * 1.45);
    bossAura.addColorStop(0, "rgba(255,75,50,0)"); bossAura.addColorStop(1, "rgba(255,75,50,.24)");
    ctx.fillStyle = bossAura; ctx.beginPath(); ctx.arc(0, 0, s * 1.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawCultivationEnemy(enemy, s, frozen) {
  const variants = { grunt: 0, runner: 1, mini: 1, tank: 2, splitter: 3, ranged: 4, caster: 4, boss: 5 };
  const variant = variants[enemy.type] ?? 4;
  const sourceWidth = cultivatorEnemyAtlas.naturalWidth / 6;
  const stride = Math.sin(game.elapsed * (enemy.type === "runner" ? 12 : 7) + enemy.sway);
  const scale = enemy.type === "boss" ? .92 : enemy.type === "tank" ? 1.04 : enemy.type === "mini" ? .78 : 1;
  const width = s * 2.15 * scale;
  const height = s * 3.55 * scale;
  const articulated = isEnemyArticulationEligible(enemy);
  ctx.save();
  if (!articulated) {
    ctx.translate(stride * s * .06, -Math.abs(stride) * s * .08);
    ctx.rotate(stride * (enemy.type === "runner" ? .08 : .035));
  }
  const aura = ctx.createRadialGradient(0, -s * .25, s * .2, 0, -s * .25, s * 1.45);
  aura.addColorStop(0, colorAlpha(enemy.color, .18)); aura.addColorStop(1, colorAlpha(enemy.color, 0));
  ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -s * .2, s * 1.45, 0, Math.PI * 2); ctx.fill();
  if (isAssetRenderable(cultivatorEnemyAtlas)) {
    if (frozen) ctx.filter = "saturate(.45) hue-rotate(125deg) brightness(1.15)";
    if (enemy.flash > 0) ctx.filter = "brightness(2.25) saturate(.25)";
    const spriteRendered = articulated
      ? drawArticulatedEnemySprite(cultivatorEnemyAtlas, sourceWidth * variant, sourceWidth, cultivatorEnemyAtlas.naturalHeight, -width / 2, -height * .76, width, height, enemy)
      : drawImageSafe(cultivatorEnemyAtlas, sourceWidth * variant, 0, sourceWidth, cultivatorEnemyAtlas.naturalHeight, -width / 2, -height * .76, width, height);
    if (!spriteRendered) { ctx.fillStyle = enemy.color; ctx.fillRect(-s * .35, -s * 1.4, s * .7, s * 2.1); }
    ctx.filter = "none";
  } else {
    ctx.fillStyle = enemy.color; ctx.fillRect(-s * .35, -s * 1.4, s * .7, s * 2.1);
  }
  if (enemy.type === "runner") {
    ctx.strokeStyle = colorAlpha("#dfffea", .72); ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.moveTo(-s * (1.1 + i * .22), s * (.1 + i * .14)); ctx.lineTo(-s * (.35 + i * .08), s * (.1 + i * .14)); ctx.stroke(); }
  }
  if (enemy.type === "splitter") {
    ctx.strokeStyle = colorAlpha("#ff7570", .68); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -s * .42, s * (1.05 + Math.sin(ambienceTime * 4) * .08), 0, Math.PI * 2); ctx.stroke();
  }
  if (enemy.shield > 0) {
    ctx.strokeStyle = colorAlpha("#8beac8", .82); ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.arc(0, -s * .25, s * 1.25, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  if (enemy.type === "boss") {
    ctx.save(); ctx.rotate(-ambienceTime * .38); ctx.strokeStyle = colorAlpha("#ffd889", .58); ctx.lineWidth = 3; ctx.setLineDash([15, 8]);
    ctx.beginPath(); ctx.arc(0, -s * .25, s * 1.34, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

function drawEnemyWeaponRole(enemy, s) {
  const winding = enemy.attackWindup > 0 && enemy.attackWindupMax > 0
    ? 1 - enemy.attackWindup / enemy.attackWindupMax
    : 0;
  const charging = Math.max(winding, Math.min(1, (enemy.rangedFlash || 0) / .24));
  const aimAngle = enemy.attackWindup > 0 ? enemy.attackAngle : Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
  ctx.save(); ctx.rotate(aimAngle);
  ctx.shadowColor = game.scene.colors.hit; ctx.shadowBlur = 6 + charging * 12;
  if (enemy.type === "ranged") {
    const weaponColor = game.scene.endless ? "#d8b778" : game.scene.id === "snow" ? "#d9f7ff" : "#d3dfdf";
    ctx.strokeStyle = weaponColor; ctx.lineWidth = Math.max(1.5, s * .09);
    ctx.beginPath(); ctx.arc(s * .18, 0, s * .58, -1.08, 1.08); ctx.stroke();
    ctx.strokeStyle = colorAlpha("#ffffff", .7); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(s * .45, -s * .5); ctx.lineTo(s * (.58 + charging * .1), 0); ctx.lineTo(s * .45, s * .5); ctx.stroke();
    ctx.strokeStyle = game.scene.colors.shot; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s * .2, 0); ctx.lineTo(s * 1.03, 0); ctx.stroke();
  } else {
    ctx.strokeStyle = game.scene.endless ? "#cba96b" : "#738a96"; ctx.lineWidth = Math.max(2, s * .12);
    ctx.beginPath(); ctx.moveTo(-s * .12, 0); ctx.lineTo(s * .82, 0); ctx.stroke();
    ctx.fillStyle = game.scene.colors.hit; ctx.beginPath(); ctx.arc(s * .92, 0, s * (.14 + charging * .08), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colorAlpha("#ffffff", .78); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(s * .92, 0, s * (.25 + charging * .12), -.9, .9); ctx.stroke();
  }
  ctx.restore();
}

function drawHumanoidEnemy(enemy, s, frozen, snowVariant) {
  const body = enemy.flash > 0 ? "#ffffff" : frozen ? "#76c9dc" : enemy.color;
  const skin = enemy.flash > 0 ? "#ffffff" : frozen ? "#a5e6ee" : snowVariant ? "#a8cdd2" : shade(enemy.color, 19);
  const step = Math.sin(game.elapsed * (enemy.type === "runner" ? 10 : 6) + enemy.sway) * s * 0.17;
  ctx.lineCap = "round";

  ctx.strokeStyle = shade(enemy.color, -37);
  ctx.lineWidth = Math.max(3, s * .2);
  ctx.beginPath();
  ctx.moveTo(-s * .22, s * .48); ctx.lineTo(-s * .3 + step, s * .95);
  ctx.moveTo(s * .22, s * .48); ctx.lineTo(s * .31 - step, s * .95);
  ctx.stroke();

  ctx.strokeStyle = frozen ? "#83e8ff" : shade(enemy.color, -20);
  ctx.lineWidth = Math.max(3.2, s * .2);
  ctx.beginPath();
  ctx.moveTo(-s * .42, -s * .07); ctx.lineTo(-s * .85, s * .2 + step * .25); ctx.lineTo(-s * .72, s * .38);
  ctx.moveTo(s * .42, -s * .06); ctx.lineTo(s * .88, s * .13 - step * .25); ctx.lineTo(s * .8, s * .34);
  ctx.stroke();

  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-s * .47, -s * .25); ctx.quadraticCurveTo(-s * .65, s * .2, -s * .39, s * .62);
  ctx.lineTo(s * .38, s * .62); ctx.quadraticCurveTo(s * .64, s * .15, s * .45, -s * .25); ctx.closePath(); ctx.fill();

  ctx.fillStyle = snowVariant ? "rgba(235,250,255,.5)" : "rgba(25,35,29,.32)";
  ctx.fillRect(-s * .05, -s * .23, s * .1, s * .78);
  ctx.fillRect(-s * .41, s * .28, s * .8, s * .1);
  if (!snowVariant) {
    ctx.fillStyle = "rgba(143,44,42,.6)";
    ctx.beginPath(); ctx.arc(-s * .28, s * .03, s * .11, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-s * .42, -s * .9); ctx.quadraticCurveTo(0, -s * 1.13, s * .45, -s * .82);
  ctx.lineTo(s * .38, -s * .43); ctx.quadraticCurveTo(0, -s * .27, -s * .43, -s * .5); ctx.closePath(); ctx.fill();

  if (snowVariant) {
    ctx.strokeStyle = "rgba(235,252,255,.82)";
    ctx.lineWidth = s * .13;
    ctx.beginPath(); ctx.arc(0, -s * .7, s * .52, Math.PI * .95, Math.PI * 2.06); ctx.stroke();
    ctx.fillStyle = "#eaf7fa"; ctx.fillRect(-s * .5, -s * .35, s, s * .13);
  } else {
    ctx.fillStyle = shade(enemy.color, -48);
    ctx.beginPath(); ctx.moveTo(-s*.42,-s*.88); ctx.lineTo(-s*.2,-s*1.12); ctx.lineTo(0,-s*.96); ctx.lineTo(s*.2,-s*1.1); ctx.lineTo(s*.42,-s*.87); ctx.closePath(); ctx.fill();
  }

  ctx.fillStyle = enemy.type === "boss" ? "#fff16a" : "#eaff89";
  ctx.beginPath(); ctx.arc(-s * .17, -s * .72, Math.max(1.5, s * .075), 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(s * .18, -s * .69, Math.max(1.5, s * .075), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade(enemy.color, -53);
  ctx.beginPath(); ctx.moveTo(-s*.2,-s*.48); ctx.lineTo(-s*.08,-s*.37); ctx.lineTo(s*.21,-s*.46); ctx.lineTo(s*.14,-s*.28); ctx.lineTo(-s*.18,-s*.31); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(238,240,208,.72)";
  for (let i = -1; i <= 1; i += 1) ctx.fillRect(i * s * .11 - 1, -s * .43, 2, s * .1);

  if (enemy.type === "tank") {
    ctx.strokeStyle = snowVariant ? "#dceef4" : "#b8aa86"; ctx.lineWidth = 3;
    ctx.strokeRect(-s * .55, -s * .24, s * 1.1, s * .78);
    ctx.fillStyle = "rgba(25,35,40,.45)"; ctx.fillRect(-s * .47, -s * .17, s * .94, s * .2);
  }
  if (enemy.type === "splitter") {
    ctx.fillStyle = colorAlpha(enemy.color, .78);
    for (const [x, y] of [[-.52,-.16],[.48,.05],[-.34,.43]]) { ctx.beginPath(); ctx.arc(x*s,y*s,s*.18,0,Math.PI*2); ctx.fill(); }
  }
  if (enemy.type === "boss") {
    ctx.fillStyle = shade(enemy.color, -30);
    ctx.beginPath();
    ctx.moveTo(-s*.33,-s*.98); ctx.lineTo(-s*.77,-s*1.48); ctx.lineTo(-s*.08,-s*1.08);
    ctx.moveTo(s*.33,-s*.98); ctx.lineTo(s*.77,-s*1.48); ctx.lineTo(s*.08,-s*1.08); ctx.fill();
    ctx.strokeStyle = colorAlpha(game.scene.colors.shot,.65); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0,0,s*.8,0,Math.PI*2); ctx.stroke();
  }
}

function drawPathogenEnemy(enemy, s, frozen) {
  const spikes = enemy.type === "boss" ? 16 : enemy.type === "tank" ? 12 : 9;
  ctx.save(); ctx.rotate(ambienceTime * (enemy.type === "runner" ? 2.5 : .8) + enemy.sway);
  ctx.strokeStyle = enemy.flash > 0 ? "#fff" : frozen ? "#9beaff" : shade(enemy.color, -8);
  ctx.lineWidth = Math.max(2, s * .1);
  for (let i = 0; i < spikes; i += 1) {
    const angle = i / spikes * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(angle)*s*.65,Math.sin(angle)*s*.65); ctx.lineTo(Math.cos(angle)*s*1.08,Math.sin(angle)*s*1.08); ctx.stroke();
    ctx.fillStyle = enemy.color; ctx.beginPath(); ctx.arc(Math.cos(angle)*s*1.1,Math.sin(angle)*s*1.1,s*.1,0,Math.PI*2); ctx.fill();
  }
  const membrane = ctx.createRadialGradient(-s*.22,-s*.3,s*.08,0,0,s*.76);
  membrane.addColorStop(0,"rgba(255,255,255,.72)"); membrane.addColorStop(.18,enemy.flash>0?"#fff":enemy.color); membrane.addColorStop(1,shade(enemy.color,-34));
  ctx.fillStyle = membrane; ctx.beginPath(); ctx.arc(0,0,s*.72,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = colorAlpha(game.scene.colors.shot,.62); ctx.beginPath(); ctx.ellipse(s*.12,s*.03,s*.27,s*.19,.6,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.58)";
  for (const [x,y,r] of [[-.28,-.2,.08],[.28,-.31,.06],[-.13,.29,.1]]) { ctx.beginPath(); ctx.arc(x*s,y*s,r*s,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}

function drawVoidEnemy(enemy, s, frozen) {
  const color = enemy.flash > 0 ? "#fff" : frozen ? "#8ee9ff" : enemy.color;
  ctx.strokeStyle = shade(enemy.color,-18); ctx.lineWidth = Math.max(2,s*.12); ctx.lineCap="round";
  for (const side of [-1,1]) {
    ctx.beginPath(); ctx.moveTo(side*s*.35,-s*.15); ctx.lineTo(side*s*.92,-s*.55); ctx.lineTo(side*s*1.12,-s*.22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side*s*.42,s*.1); ctx.lineTo(side*s*.9,s*.58); ctx.lineTo(side*s*1.12,s*.38); ctx.stroke();
  }
  ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(0,-s*.9); ctx.lineTo(s*.55,-s*.13); ctx.lineTo(s*.34,s*.68); ctx.lineTo(0,s*.88); ctx.lineTo(-s*.34,s*.68); ctx.lineTo(-s*.55,-s*.13); ctx.closePath(); ctx.fill();
  ctx.fillStyle=shade(enemy.color,-38); ctx.beginPath(); ctx.moveTo(0,-s*.57); ctx.lineTo(s*.27,s*.08); ctx.lineTo(0,s*.45); ctx.lineTo(-s*.27,s*.08); ctx.closePath(); ctx.fill();
  ctx.fillStyle=game.scene.colors.shot; ctx.beginPath(); ctx.ellipse(0,-s*.19,s*.18,s*.28,0,0,Math.PI*2); ctx.fill();
  if(enemy.type==="boss") { ctx.strokeStyle=colorAlpha(game.scene.colors.shot,.7);ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,s*1.2,s*.42,ambienceTime,0,Math.PI*2);ctx.stroke(); }
}

function drawMartianEnemy(enemy, s, frozen) {
  const color = enemy.flash > 0 ? "#fff" : frozen ? "#83dce6" : enemy.color;
  ctx.strokeStyle=shade(enemy.color,-28);ctx.lineWidth=Math.max(2.5,s*.16);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-s*.25,s*.36);ctx.lineTo(-s*.38,s*.91);ctx.moveTo(s*.25,s*.36);ctx.lineTo(s*.38,s*.91);ctx.stroke();
  ctx.fillStyle=shade(color,-15);ctx.beginPath();ctx.ellipse(0,s*.17,s*.48,s*.65,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=shade(enemy.color,-15);ctx.lineWidth=s*.09;ctx.beginPath();ctx.moveTo(-s*.38,-s*.05);ctx.lineTo(-s*.82,s*.2);ctx.moveTo(s*.38,-s*.05);ctx.lineTo(s*.82,s*.2);ctx.stroke();
  ctx.fillStyle="rgba(157,224,235,.24)";ctx.strokeStyle="rgba(210,249,255,.62)";ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(0,-s*.55,s*.58,s*.52,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,-s*.53,s*.39,s*.34,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#fff26f";ctx.beginPath();ctx.ellipse(-s*.16,-s*.58,s*.08,s*.13,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(s*.16,-s*.58,s*.08,s*.13,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-s*.86);ctx.lineTo(0,-s*1.2);ctx.stroke();ctx.fillStyle=game.scene.colors.shot;ctx.beginPath();ctx.arc(0,-s*1.25,s*.09,0,Math.PI*2);ctx.fill();
  if(enemy.type==="boss") {ctx.strokeStyle="#ffbd6b";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-s*.55,s*.73,Math.PI,Math.PI*2);ctx.stroke();}
}

function drawLunarEnemy(enemy, s, frozen) {
  const color=enemy.flash>0?"#fff":frozen?"#9fe6f4":enemy.color;
  const step=Math.sin(game.elapsed*6+enemy.sway)*s*.14;
  ctx.strokeStyle=shade(enemy.color,-30);ctx.lineWidth=Math.max(3,s*.18);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-s*.2,s*.35);ctx.lineTo(-s*.34+step,s*.92);ctx.moveTo(s*.2,s*.35);ctx.lineTo(s*.34-step,s*.92);ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,-s*.95);ctx.lineTo(s*.5,-s*.35);ctx.lineTo(s*.39,s*.59);ctx.lineTo(0,s*.72);ctx.lineTo(-s*.39,s*.59);ctx.lineTo(-s*.5,-s*.35);ctx.closePath();ctx.fill();
  ctx.fillStyle=shade(enemy.color,-38);ctx.beginPath();ctx.moveTo(-s*.34,-s*.52);ctx.lineTo(0,-s*.88);ctx.lineTo(s*.34,-s*.52);ctx.lineTo(s*.25,-s*.15);ctx.lineTo(-s*.25,-s*.15);ctx.closePath();ctx.fill();
  ctx.fillStyle=game.scene.colors.shot;ctx.fillRect(-s*.2,-s*.56,s*.4,s*.08);
  ctx.strokeStyle=shade(enemy.color,-20);ctx.lineWidth=2;for(const side of[-1,1]){ctx.beginPath();ctx.moveTo(side*s*.42,-s*.2);ctx.lineTo(side*s*.86,-s*.48);ctx.stroke();}
  if(enemy.type==="boss"||enemy.type==="splitter"){ctx.fillStyle=colorAlpha(game.scene.colors.shot,.65);for(let i=0;i<5;i+=1){const a=i/5*Math.PI*2;ctx.beginPath();ctx.moveTo(Math.cos(a)*s*.55,Math.sin(a)*s*.55);ctx.lineTo(Math.cos(a)*s*1.15,Math.sin(a)*s*1.15);ctx.lineTo(Math.cos(a+.18)*s*.62,Math.sin(a+.18)*s*.62);ctx.fill();}}
}

function drawThemeAtlasCell(sceneId, size, alpha = 1, rotation = 0) {
  if (!isAssetRenderable(themeVfxAtlas)) { ensureImageLoaded(themeVfxAtlas); return false; }
  const profile = getThemeCombatProfile(sceneId);
  const cellWidth = themeVfxAtlas.naturalWidth / 4;
  const cellHeight = themeVfxAtlas.naturalHeight / 2;
  const column = profile.atlas % 4;
  const row = Math.floor(profile.atlas / 4);
  ctx.save();
  ctx.rotate(rotation);
  ctx.globalAlpha *= alpha;
  // Preserve the pigment and dry-brush values from the atlas. Additive blend
  // turns pale paper texture into a white blob on bright maps.
  ctx.globalCompositeOperation = "source-over";
  const rendered = drawImageSafe(themeVfxAtlas, column * cellWidth, row * cellHeight, cellWidth, cellHeight, -size / 2, -size / 2, size, size);
  ctx.restore();
  return rendered;
}

function drawThemeProjectileSignature(bullet) {
  const theme = getThemeCombatProfile(bullet.themeId || game.scene.id);
  const age = bullet.age || 0;
  const radius = 7 + Math.min(9, (bullet.size || 3) * .38);
  ctx.save();
  ctx.globalCompositeOperation = game.performance.quality > .52 ? "lighter" : "source-over";
  ctx.strokeStyle = colorAlpha(theme.primary, .86);
  ctx.fillStyle = colorAlpha(theme.secondary, .7);
  ctx.lineWidth = 1.4;
  if (theme.motif === "rubble") {
    for (const y of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(-radius * 2.2, y); ctx.lineTo(radius * 1.1, y * .22); ctx.stroke(); }
    ctx.fillRect(radius * .2, -2, radius * 1.1, 4);
  } else if (theme.motif === "frost") {
    for (let arm = 0; arm < 4; arm += 1) { ctx.save(); ctx.rotate(arm * Math.PI / 2 + age); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(radius, 0); ctx.lineTo(radius * .64, -radius * .28); ctx.stroke(); ctx.restore(); }
  } else if (theme.motif === "helix") {
    for (const phase of [0, Math.PI]) { ctx.beginPath(); for (let step = -4; step <= 4; step += 1) { const x = step / 4 * radius * 1.45; const y = Math.sin(step * 1.05 + phase + age * 7) * radius * .34; if (step === -4) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  } else if (theme.motif === "starlance") {
    ctx.beginPath(); ctx.moveTo(radius * 1.8, 0); ctx.lineTo(-radius * .35, -radius * .45); ctx.lineTo(radius * .1, 0); ctx.lineTo(-radius * .35, radius * .45); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(-radius * 1.8, 0); ctx.lineTo(radius * 1.3, 0); ctx.stroke();
  } else if (theme.motif === "magma") {
    ctx.beginPath(); ctx.moveTo(radius * 1.45, 0); ctx.quadraticCurveTo(0, -radius, -radius * 1.3, -radius * .28); ctx.quadraticCurveTo(-radius * .4, 0, -radius * 1.3, radius * .48); ctx.quadraticCurveTo(0, radius * .72, radius * 1.45, 0); ctx.fill();
  } else if (theme.motif === "gravity") {
    for (let ring = 0; ring < 3; ring += 1) { ctx.save(); ctx.rotate(age * (ring % 2 ? -2 : 2) + ring); ctx.beginPath(); ctx.ellipse(0, 0, radius + ring * 3, radius * (.22 + ring * .05), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  } else {
    ctx.lineCap = "round"; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(-radius * .28, 0, radius * 1.3, -.86, .86); ctx.stroke();
    ctx.lineWidth = 1.1; for (const offset of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(-radius * 1.2, offset); ctx.lineTo(radius * 1.5, offset * .55); ctx.stroke(); }
  }
  ctx.restore();
}

function traceThemeImpactSilhouette(sceneId, radius, progress) {
  const spread = 1 + progress * .28;
  ctx.beginPath();
  if (sceneId === "city") {
    ctx.moveTo(-radius * .42, -radius * .12); ctx.lineTo(-radius * .08, -radius * .45);
    ctx.lineTo(radius * .38, -radius * .3); ctx.lineTo(radius * .72, -radius * .08);
    ctx.lineTo(radius * .48, radius * .08); ctx.lineTo(radius * .66, radius * .32);
    ctx.lineTo(radius * .06, radius * .44); ctx.lineTo(-radius * .44, radius * .16); ctx.closePath();
  } else if (sceneId === "snow") {
    ctx.moveTo(-radius * .34, 0);
    for (const point of [[-.08,-.2],[.12,-.62],[.22,-.24],[.64,-.46],[.4,-.08],[.86,0],[.4,.08],[.64,.46],[.22,.24],[.12,.62],[-.08,.2]]) ctx.lineTo(radius * point[0] * spread, radius * point[1]);
    ctx.closePath();
  } else if (sceneId === "hospital") {
    ctx.moveTo(-radius * .42, 0);
    ctx.bezierCurveTo(-radius * .24, -radius * .48, radius * .3, -radius * .54, radius * .7, -radius * .12);
    ctx.bezierCurveTo(radius * .48, radius * .04, radius * .72, radius * .18, radius * .38, radius * .42);
    ctx.bezierCurveTo(-radius * .04, radius * .56, -radius * .32, radius * .34, -radius * .42, 0); ctx.closePath();
  } else if (sceneId === "orbit") {
    ctx.moveTo(-radius * .48, -radius * .1); ctx.lineTo(radius * .08, -radius * .38);
    ctx.lineTo(radius * .86 * spread, 0); ctx.lineTo(radius * .08, radius * .38);
    ctx.lineTo(-radius * .48, radius * .1); ctx.lineTo(-radius * .2, 0); ctx.closePath();
  } else if (sceneId === "mars") {
    ctx.moveTo(-radius * .46, -radius * .08); ctx.lineTo(-radius * .08, -radius * .34);
    ctx.lineTo(radius * .14, -radius * .22); ctx.lineTo(radius * .46, -radius * .5);
    ctx.lineTo(radius * .82 * spread, -radius * .06); ctx.lineTo(radius * .48, radius * .14);
    ctx.lineTo(radius * .22, radius * .46); ctx.lineTo(-radius * .24, radius * .28); ctx.closePath();
  } else if (sceneId === "moon") {
    ctx.moveTo(-radius * .34, -radius * .42);
    ctx.bezierCurveTo(radius * .2, -radius * .58, radius * .78, -radius * .34, radius * .82 * spread, 0);
    ctx.bezierCurveTo(radius * .5, -radius * .1, radius * .02, radius * .12, -radius * .26, radius * .46);
    ctx.bezierCurveTo(-radius * .02, radius * .14, -radius * .02, -radius * .12, -radius * .34, -radius * .42); ctx.closePath();
  } else {
    ctx.moveTo(-radius * .48, -radius * .16);
    ctx.bezierCurveTo(-radius * .04, -radius * .46, radius * .48, -radius * .42, radius * .86 * spread, -radius * .1);
    ctx.bezierCurveTo(radius * .38, -radius * .02, radius * .54, radius * .24, radius * .12, radius * .3);
    ctx.bezierCurveTo(-radius * .08, radius * .38, -radius * .36, radius * .18, -radius * .48, -radius * .16); ctx.closePath();
  }
}

function drawThemeImpactTexture(burst, progress, alpha) {
  const sceneId = burst.sceneId || game.scene.id;
  const theme = getThemeCombatProfile(sceneId);
  const scale = burst.muzzle ? 38 : burst.critical ? 74 : burst.contactAttack ? 66 : 54;
  const radius = scale * (.82 + progress * .36);
  const reveal = Math.sin(Math.min(1, progress * 1.4) * Math.PI);
  ctx.save();
  traceThemeImpactSilhouette(sceneId, radius, progress);
  ctx.fillStyle = colorAlpha(shade(theme.secondary, -68), alpha * reveal * (burst.muzzle ? .12 : .34));
  ctx.fill();
  ctx.restore();
  ctx.save();
  traceThemeImpactSilhouette(sceneId, radius, progress);
  ctx.clip();
  drawThemeAtlasCell(sceneId, radius * 1.78, alpha * reveal * (burst.muzzle ? .28 : .56), (burst.seed || .1) * .1 - progress * .06);
  ctx.restore();
  ctx.save();
  traceThemeImpactSilhouette(sceneId, radius, progress);
  ctx.strokeStyle = colorAlpha(theme.secondary, alpha * reveal * .56);
  ctx.lineWidth = Math.max(1, 2.2 - progress * 1.1);
  ctx.stroke();
  ctx.restore();
  burst.themeSilhouetteRendered = true;
  burst.themeSilhouette = sceneId;
}

function drawThemeContactCore(burst, progress, alpha) {
  const sceneId = burst.sceneId || game.scene.id;
  const theme = getThemeCombatProfile(sceneId);
  const size = (burst.critical ? 18 : burst.contactAttack ? 15 : 11) * (1 - progress * .48);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colorAlpha(theme.primary, .9);
  ctx.strokeStyle = colorAlpha("#ffffff", .88);
  ctx.lineWidth = Math.max(1, 2.1 - progress);
  if (sceneId === "city") {
    ctx.beginPath(); ctx.moveTo(-size * .7, -size * .22); ctx.lineTo(size * .18, -size * .5); ctx.lineTo(size, 0); ctx.lineTo(size * .12, size * .38); ctx.lineTo(-size * .72, size * .18); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (sceneId === "snow") {
    for (let arm = 0; arm < 4; arm += 1) { ctx.save(); ctx.rotate(arm * Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(size, 0); ctx.lineTo(size * .42, size * .14); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (sceneId === "hospital") {
    ctx.fillRect(-size * .16, -size * .72, size * .32, size * 1.44); ctx.fillRect(-size * .72, -size * .16, size * 1.44, size * .32);
    ctx.beginPath(); ctx.ellipse(0, 0, size * .92, size * .54, progress * .6, 0, Math.PI * 2); ctx.stroke();
  } else if (sceneId === "orbit") {
    ctx.beginPath(); ctx.moveTo(-size, -size * .14); ctx.lineTo(size * .62, -size * .34); ctx.lineTo(size, 0); ctx.lineTo(size * .62, size * .34); ctx.lineTo(-size, size * .14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.fillRect(-size * .65, -1, size * 1.55, 2);
  } else if (sceneId === "mars") {
    ctx.beginPath(); ctx.moveTo(-size * .82, size * .38); ctx.lineTo(-size * .22, -size * .28); ctx.lineTo(size * .2, -size * .12); ctx.lineTo(size, -size * .64); ctx.lineTo(size * .56, size * .28); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (sceneId === "moon") {
    ctx.beginPath(); ctx.arc(-size * .16, 0, size, -.92, .92); ctx.stroke();
    ctx.beginPath(); ctx.arc(size * .26, 0, size * .72, Math.PI - .72, Math.PI + .72); ctx.stroke();
  } else {
    ctx.lineCap = "round"; ctx.lineWidth = Math.max(2, size * .24);
    ctx.beginPath(); ctx.moveTo(-size, size * .36); ctx.quadraticCurveTo(-size * .06, -size * .48, size, -size * .18); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-size * .72, size * .58); ctx.lineTo(size * .82, size * .08); ctx.stroke();
  }
  ctx.restore();
  burst.themeContactCoreRendered = true;
  burst.themeContactCore = sceneId;
}

// Critical contacts leave a short, material-specific edge instead of a generic
// expanding ring. These are two small paths, not an additional particle layer.
function drawCriticalContactAccent(burst, progress, alpha) {
  if (!burst.critical) return;
  const sceneId = burst.sceneId || game.scene.id;
  const theme = getThemeCombatProfile(sceneId);
  const size = 22 + progress * 13;
  ctx.save();
  ctx.translate(-12 - progress * 8, 0);
  ctx.scale(size, size);
  ctx.globalAlpha = alpha * Math.min(1, .25 + progress * 8);
  ctx.shadowBlur = 0;
  ctx.fillStyle = colorAlpha(theme.primary, .76);
  ctx.strokeStyle = theme.secondary;
  ctx.lineWidth = .065;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  if (sceneId === "city") {
    // Broken concrete plates, with a chipped edge facing the contact.
    ctx.moveTo(-1.1, -.48); ctx.lineTo(-.2, -.3); ctx.lineTo(-.43, -.04); ctx.lineTo(-.96, -.12); ctx.closePath();
    ctx.moveTo(-.95, .13); ctx.lineTo(-.26, .03); ctx.lineTo(-.44, .32); ctx.lineTo(-1.18, .52); ctx.closePath();
  } else if (sceneId === "snow") {
    // Long translucent ice facets.
    ctx.moveTo(-1.24, -.62); ctx.lineTo(-.26, -.19); ctx.lineTo(-.63, -.12); ctx.closePath();
    ctx.moveTo(-1.08, .62); ctx.lineTo(-.2, .11); ctx.lineTo(-.62, .48); ctx.closePath();
  } else if (sceneId === "hospital") {
    // Folded, luminous membrane edges.
    ctx.moveTo(-1.1, -.38); ctx.bezierCurveTo(-.7, -.74, -.36, -.42, -.2, -.14); ctx.bezierCurveTo(-.53, -.36, -.78, -.22, -1.1, -.38); ctx.closePath();
    ctx.moveTo(-1.12, .33); ctx.bezierCurveTo(-.76, .63, -.4, .42, -.2, .12); ctx.bezierCurveTo(-.54, .28, -.84, .18, -1.12, .33); ctx.closePath();
  } else if (sceneId === "orbit") {
    // Beveled, reflective hull splinters.
    ctx.moveTo(-1.22, -.44); ctx.lineTo(-.43, -.51); ctx.lineTo(-.18, -.23); ctx.lineTo(-.97, -.2); ctx.closePath();
    ctx.moveTo(-1.1, .2); ctx.lineTo(-.28, .06); ctx.lineTo(-.48, .38); ctx.lineTo(-1.22, .52); ctx.closePath();
  } else if (sceneId === "mars") {
    // Cooling crust split by two hot, angular seams.
    ctx.moveTo(-1.23, -.53); ctx.lineTo(-.71, -.5); ctx.lineTo(-.45, -.2); ctx.lineTo(-.15, -.17); ctx.lineTo(-.49, -.05); ctx.lineTo(-.81, -.31); ctx.closePath();
    ctx.moveTo(-1.16, .5); ctx.lineTo(-.75, .15); ctx.lineTo(-.49, .21); ctx.lineTo(-.2, .07); ctx.lineTo(-.5, .4); ctx.closePath();
  } else if (sceneId === "moon") {
    // Thin ceramic-like dust crescents.
    ctx.moveTo(-1.2, -.5); ctx.quadraticCurveTo(-.65, -.66, -.22, -.15); ctx.quadraticCurveTo(-.72, -.42, -1.2, -.5); ctx.closePath();
    ctx.moveTo(-1.13, .53); ctx.quadraticCurveTo(-.65, .55, -.23, .13); ctx.quadraticCurveTo(-.62, .42, -1.13, .53); ctx.closePath();
  } else {
    // Ink-brush split ends for the cultivation world.
    ctx.moveTo(-1.3, -.43); ctx.bezierCurveTo(-.78, -.62, -.45, -.3, -.12, -.08); ctx.bezierCurveTo(-.58, -.24, -.85, -.24, -1.3, -.43); ctx.closePath();
    ctx.moveTo(-1.12, .52); ctx.bezierCurveTo(-.66, .38, -.41, .13, -.15, .09); ctx.bezierCurveTo(-.5, .4, -.77, .57, -1.12, .52); ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  burst.criticalAccentTheme = sceneId;
}

function drawProjectileTrail(bullet) {
  if (!bullet.trail?.length) return;
  const evolutionTier = bullet.evolutionTier || 0;
  const accent = bullet.accent || bullet.color;
  const tail = bullet.trail[bullet.trail.length - 1];
  const dx = bullet.x - tail.x;
  const dy = bullet.y - tail.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / length;
  const ny = dx / length;
  const width = Math.max(2, bullet.size + (bullet.visual === "starbreaker" ? 5 : 2) + evolutionTier * 1.35);
  const glow = ctx.createLinearGradient(tail.x, tail.y, bullet.x, bullet.y);
  glow.addColorStop(0, colorAlpha(accent, 0));
  glow.addColorStop(.52, colorAlpha(accent, .28));
  glow.addColorStop(.84, colorAlpha(bullet.color, .72));
  glow.addColorStop(1, colorAlpha("#ffffff", .92));
  ctx.save();
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(tail.x + nx * .4, tail.y + ny * .4);
  ctx.lineTo(bullet.x + nx * width, bullet.y + ny * width);
  ctx.lineTo(bullet.x - nx * width, bullet.y - ny * width);
  ctx.lineTo(tail.x - nx * .4, tail.y - ny * .4);
  ctx.closePath();
  ctx.fill();
  if (game.performance.quality > .58) {
    ctx.strokeStyle = colorAlpha("#ffffff", .62);
    ctx.lineWidth = Math.max(.8, width * .22);
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(tail.x, tail.y); ctx.lineTo(bullet.x, bullet.y); ctx.stroke();
  }
  if (evolutionTier >= 2 && !LOW_POWER_DEVICE) {
    ctx.strokeStyle = colorAlpha(bullet.evolutionColor || accent, evolutionTier >= 3 ? .7 : .42);
    ctx.lineWidth = evolutionTier >= 3 ? 1.5 : 1;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(tail.x + nx * side * (width + 3), tail.y + ny * side * (width + 3));
      ctx.lineTo(bullet.x + nx * side * (width * .64), bullet.y + ny * side * (width * .64));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBullet(bullet) {
  if (bullet.contactAttack) return;
  drawProjectileTrail(bullet);
  const angle = Math.atan2(bullet.vy, bullet.vx);
  const pulse = 1 + Math.sin((bullet.age || 0) * 18) * .12;
  ctx.save(); ctx.translate(bullet.x, bullet.y); ctx.rotate(angle);
  if (bullet.derivedProc) ctx.scale(1.24, 1.24);
  if (game.performance.quality > .58 && allowExpensiveGlow()) {
    ctx.shadowColor = bullet.explosive ? "#ff9e45" : bullet.color;
    ctx.shadowBlur = bullet.visual === "starbreaker" ? 22 : 13;
  } else if (game.showcase) ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = bullet.explosive ? "#ffb54f" : bullet.color;

  if (bullet.fx === "shadowBlade") {
    ctx.fillStyle = "#fff2fb"; ctx.shadowColor = "#ff64c8"; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(21, 0); ctx.lineTo(-5, -5); ctx.lineTo(-16, 0); ctx.lineTo(-5, 5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = colorAlpha("#ff64c8", .72); ctx.lineWidth = 2;
    for (const offset of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(-32, offset); ctx.lineTo(8, offset * .22); ctx.stroke(); }
  } else if (bullet.fx === "ritualOrb") {
    ctx.rotate((bullet.age || 0) * 5); ctx.fillStyle = "#f8ebff"; ctx.beginPath(); ctx.arc(0, 0, 6.5 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = bullet.color; ctx.lineWidth = 2;
    for (let ring = 0; ring < 3; ring += 1) { ctx.beginPath(); ctx.ellipse(0, 0, 10 + ring * 5, 4 + ring * 2.5, ring * Math.PI / 3, 0, Math.PI * 2); ctx.stroke(); }
  } else if (bullet.fx === "tracer") {
    const casing = ctx.createLinearGradient(-18, 0, 12, 0); casing.addColorStop(0, colorAlpha("#ff9b46", 0)); casing.addColorStop(.55, "#ffc66b"); casing.addColorStop(1, "#ffffff");
    ctx.fillStyle = casing; rr(-22, -2.1, 36, 4.2, 2); ctx.fill(); ctx.fillStyle = "#ff743d"; ctx.fillRect(6, -3, 8, 6);
  } else if (bullet.fx === "icicle") {
    ctx.fillStyle = "#eaffff"; ctx.strokeStyle = "#7fdfff"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-8, -5); ctx.lineTo(-14, 0); ctx.lineTo(-8, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(7, 0); ctx.lineTo(-4, 8); ctx.stroke();
  } else if (bullet.fx === "antibody") {
    ctx.fillStyle = "#e9ffff"; rr(-15, -3.4, 25, 6.8, 2); ctx.fill(); ctx.fillStyle = bullet.color; ctx.fillRect(-9, -2.3, 11, 4.6); ctx.fillStyle = "#ffffff"; ctx.fillRect(10, -1.1, 10, 2.2);
    ctx.strokeStyle = bullet.accent; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-15, -7); ctx.lineTo(-15, 7); ctx.stroke();
  } else if (bullet.fx === "laser") {
    ctx.fillStyle = colorAlpha(bullet.color, .32); rr(-35, -6, 52, 12, 5); ctx.fill(); ctx.fillStyle = "#f3ffff"; rr(-32, -1.5, 53, 3, 1.5); ctx.fill();
  } else if (bullet.fx === "rail") {
    ctx.fillStyle = "#fff2c4"; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-7, -3); ctx.lineTo(-18, 0); ctx.lineTo(-7, 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ff8b4d"; ctx.lineWidth = 1.5; for (const offset of [-6, 6]) { ctx.beginPath(); ctx.moveTo(-26, offset); ctx.lineTo(9, offset * .3); ctx.stroke(); }
  } else if (bullet.fx === "lunarBolt") {
    ctx.strokeStyle = "#c8c6ff"; ctx.lineWidth = 3; for (let ring = 0; ring < 3; ring += 1) { ctx.beginPath(); ctx.ellipse(-ring * 7, 0, 8 + ring * 2, 12 - ring * 2, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = "#efffff"; ctx.fillRect(1, -2, 17, 4);
  } else if (bullet.fx === "flyingSword") {
    ctx.strokeStyle = colorAlpha("#b9ffe5", .28); ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, 26, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = "#eafff3"; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(0, 0, 27, -1.16, 1.16); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, 31, -1.03, 1.03); ctx.stroke();
    ctx.globalAlpha = .34; ctx.strokeStyle = bullet.color; ctx.lineWidth = 3;
    for (const offset of [10, 34]) { ctx.beginPath(); ctx.arc(-offset, 0, 25, -1.08, 1.08); ctx.stroke(); }
    ctx.globalAlpha = 1;
  } else if (bullet.fx === "spiritSword") {
    ctx.fillStyle = "#f6fff8"; ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-7, -3.2); ctx.lineTo(-12, 0); ctx.lineTo(-7, 3.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#d5ac5d"; ctx.fillRect(-12, -7, 3, 14); ctx.fillStyle = "#6e4c27"; ctx.fillRect(-18, -2, 7, 4);
  } else if (bullet.fx === "spiritPet") {
    ctx.strokeStyle = "#ffe6a2"; ctx.lineWidth = 2.8;
    for (const offset of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(-14, offset); ctx.quadraticCurveTo(0, offset - 5, 17, offset * .7); ctx.stroke(); }
  } else if (bullet.fx === "tesla") {
    ctx.fillStyle = colorAlpha(bullet.color, .72); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(0, -9); ctx.lineTo(10, 0); ctx.lineTo(0, 9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-21, 5); ctx.lineTo(-10, -5); ctx.lineTo(-2, 4); ctx.lineTo(7, -6); ctx.lineTo(21, 2); ctx.stroke();
  } else if (bullet.fx === "cryo") {
    ctx.strokeStyle = "#efffff"; ctx.lineWidth = 2.2; ctx.save(); ctx.rotate((bullet.age || 0) * 5);
    for (let arm = 0; arm < 6; arm += 1) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, 0); ctx.lineTo(9, -4); ctx.moveTo(9, 0); ctx.lineTo(12, 4); ctx.stroke(); } ctx.restore();
  } else if (bullet.fx === "serum") {
    ctx.fillStyle = "#effff9"; rr(-13, -5, 27, 10, 5); ctx.fill(); ctx.fillStyle = bullet.color; rr(-9, -3, 13, 6, 3); ctx.fill();
    ctx.strokeStyle = "#2c9778"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-7, -2); ctx.bezierCurveTo(0, 5, 2, -5, 9, 2); ctx.stroke();
  } else if (bullet.fx === "supportDrone") {
    ctx.strokeStyle = colorAlpha("#73e9ff", .42); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(9, 0); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(15, 0); ctx.stroke();
  } else if (bullet.fx === "drone") {
    ctx.fillStyle = "#dffaff"; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(2, -7); ctx.lineTo(-10, -5); ctx.lineTo(-5, 0); ctx.lineTo(-10, 5); ctx.lineTo(2, 7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = bullet.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3, -8); ctx.lineTo(-3, 8); ctx.stroke();
  } else if (bullet.fx === "plasma") {
    const heat = ctx.createLinearGradient(-24, 0, 18, 0); heat.addColorStop(0, colorAlpha("#ff493f", 0)); heat.addColorStop(.5, "#ff5a49"); heat.addColorStop(.82, "#ffd071"); heat.addColorStop(1, "#ffffff");
    ctx.fillStyle = heat; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-24, -8); ctx.lineTo(-10, 0); ctx.lineTo(-24, 8); ctx.closePath(); ctx.fill();
  } else if (bullet.fx === "graviton") {
    ctx.strokeStyle = "#eeeaff"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 14 * pulse, -1.2, 1.2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 14 * pulse, Math.PI - 1.2, Math.PI + 1.2); ctx.stroke();
    ctx.fillStyle = "#a8f5ff"; ctx.beginPath(); ctx.ellipse(0, 0, 11, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (bullet.fx === "spell") {
    ctx.rotate(Math.sin((bullet.age || 0) * 8) * .15); ctx.fillStyle = "#f4dea0"; ctx.fillRect(-12, -6, 25, 12); ctx.fillStyle = "#b64b43"; ctx.fillRect(-6, -3.5, 2, 7); ctx.fillRect(-1, -4, 2, 8); ctx.fillRect(4, -3, 2, 6);
  } else if (bullet.visual === "swarm") {
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, -4); ctx.lineTo(-1, 0); ctx.lineTo(-5, 4); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, bullet.explosive ? 5.2 : 3.4, 0, Math.PI * 2); ctx.fill();
  }
  drawThemeProjectileSignature(bullet);
  drawProjectileEvolutionCoating(bullet);
  if (bullet.divineWeapon) drawDivineProjectileCoating(bullet);
  ctx.restore();
}

function drawProjectileEvolutionCoating(bullet) {
  if (bullet.derivedProc && game.lastDerivedMechanic?.style === bullet.derivedStyle) game.lastDerivedMechanic.projectileRendered = true;
  if (bullet.derivedProc) {
    const procColor = bullet.evolutionColor || bullet.color;
    ctx.save();
    ctx.globalCompositeOperation = game.performance.quality > .52 ? "lighter" : "source-over";
    ctx.strokeStyle = colorAlpha(procColor, .9); ctx.lineWidth = 2.4;
    const procRadius = 14 + Math.sin((bullet.age || 0) * 15) * 2;
    ctx.beginPath(); ctx.ellipse(0, 0, procRadius * 1.45, procRadius * .66, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  const tier = bullet.evolutionTier || 0;
  if (tier <= 0) return;
  game.projectileEvolutionRendered = Math.max(game.projectileEvolutionRendered || 0, tier);
  if (LOW_POWER_DEVICE && !bullet.evolutionPrimary) return;
  const color = bullet.evolutionColor || bullet.accent || bullet.color;
  const pulse = .82 + Math.sin((bullet.age || 0) * 19) * .13;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = colorAlpha(color, tier >= 3 ? .92 : .62);
  ctx.fillStyle = colorAlpha(color, .82);
  ctx.lineWidth = tier >= 3 ? 2 : 1.25;
  const radius = 8 + tier * 3 + Math.min(5, (bullet.size || 3) * .24);
  ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.28 * pulse, radius * .58, 0, 0, Math.PI * 2); ctx.stroke();
  if (tier >= 2) {
    ctx.beginPath(); ctx.moveTo(-radius * 2.2, -radius * .58); ctx.lineTo(radius * .8, 0); ctx.lineTo(-radius * 2.2, radius * .58); ctx.stroke();
    const nodes = LOW_POWER_DEVICE ? 2 : tier >= 3 ? 4 : 3;
    for (let index = 0; index < nodes; index += 1) {
      const angle = (bullet.age || 0) * 7 + index / nodes * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.cos(angle) * radius, Math.sin(angle) * radius * .5, tier >= 3 ? 2 : 1.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (tier >= 3 && !LOW_POWER_DEVICE) {
    if (bullet.evolutionSignature) drawEvolutionProjectileGlyph(bullet, radius);
    else {
      ctx.rotate(Math.PI / 4 + (bullet.age || 0) * 2.6);
      ctx.strokeStyle = colorAlpha("#ffffff", .72);
      ctx.strokeRect(-radius * .58, -radius * .58, radius * 1.16, radius * 1.16);
    }
  }
  ctx.restore();
}

function drawEvolutionProjectileGlyph(bullet, radius) {
  const signature = bullet.evolutionSignature;
  const color = bullet.evolutionColor || bullet.color;
  game.evolutionSignatureRenders.projectile = signature;
  ctx.save();
  ctx.strokeStyle = colorAlpha("#ffffff", .78); ctx.fillStyle = colorAlpha(color, .85); ctx.lineWidth = 1.4;
  const spin = (bullet.age || 0) * 3.4;
  if (bullet.derivedStyle) {
    drawDerivedEvolutionGlyph(bullet.derivedStyle, bullet.evolutionMotif, radius, spin, color, "projectile");
    ctx.restore();
    return;
  }
  if (signature === "railLance" || signature === "starRail") {
    for (const y of [-radius * .36, radius * .36]) { ctx.beginPath(); ctx.moveTo(-radius * 1.3, y); ctx.lineTo(radius * 1.3, y * .25); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(radius * 1.35, 0); ctx.lineTo(radius * .42, -radius * .55); ctx.lineTo(-radius * .2, 0); ctx.lineTo(radius * .42, radius * .55); ctx.closePath(); ctx.stroke();
  } else if (signature === "auroraSpear") {
    ctx.beginPath(); ctx.moveTo(radius * 1.45, 0); ctx.lineTo(-radius * .6, -radius * .52); ctx.lineTo(-radius * .18, 0); ctx.lineTo(-radius * .6, radius * .52); ctx.closePath(); ctx.fill();
    for (const y of [-radius * .3, radius * .3]) { ctx.beginPath(); ctx.moveTo(-radius * .35, y); ctx.lineTo(-radius, y * 1.35); ctx.stroke(); }
  } else if (signature === "antibodyHelix") {
    for (const phase of [0, Math.PI]) { ctx.beginPath(); for (let i = -5; i <= 5; i += 1) { const x = i / 5 * radius; const y = Math.sin(i * .95 + phase + spin) * radius * .34; if (i === -5) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  } else if (signature === "tungstenComet") {
    ctx.beginPath(); ctx.moveTo(radius * 1.5, 0); ctx.lineTo(-radius * .7, -radius * .5); ctx.lineTo(-radius * .2, 0); ctx.lineTo(-radius * .7, radius * .5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fff3c2"; ctx.beginPath(); ctx.moveTo(-radius * .3, 0); ctx.lineTo(-radius * 1.45, 0); ctx.stroke();
  } else if (signature === "vacuumPulse") {
    for (let ring = 0; ring < 3; ring += 1) { ctx.beginPath(); ctx.ellipse(ring * radius * .3, 0, radius * (.55 + ring * .22), radius * (.24 + ring * .08), 0, 0, Math.PI * 2); ctx.stroke(); }
  } else if (signature === "flyingRainbow") {
    ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(-radius * .25, 0, radius * 1.2, -.86, .86); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-radius, 0); ctx.lineTo(radius * 1.25, 0); ctx.stroke();
  } else if (signature === "teslaCrown") {
    ctx.beginPath(); ctx.moveTo(-radius, radius * .55); ctx.lineTo(-radius * .3, -radius * .65); ctx.lineTo(radius * .2, radius * .28); ctx.lineTo(radius, -radius * .5); ctx.stroke();
  } else if (signature === "zeroMandala") {
    ctx.rotate(spin);
    for (let arm = 0; arm < 6; arm += 1) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(radius, 0); ctx.moveTo(radius * .55, 0); ctx.lineTo(radius * .78, -radius * .25); ctx.moveTo(radius * .55, 0); ctx.lineTo(radius * .78, radius * .25); ctx.stroke(); }
  } else if (signature === "lysisCross") {
    ctx.fillRect(-radius * .22, -radius, radius * .44, radius * 2); ctx.fillRect(-radius, -radius * .22, radius * 2, radius * .44);
  } else if (signature === "swarmGate") {
    ctx.rotate(spin); for (let node = 0; node < 3; node += 1) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.moveTo(radius, 0); ctx.lineTo(radius * .55, -radius * .24); ctx.lineTo(radius * .55, radius * .24); ctx.closePath(); ctx.fill(); }
  } else if (signature === "coronaBloom") {
    ctx.rotate(spin); for (let ray = 0; ray < 8; ray += 1) { ctx.rotate(Math.PI / 4); ctx.fillRect(radius * .38, -1, radius * .78, 2); }
  } else if (signature === "lensCollapse") {
    ctx.rotate(spin); ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.22, radius * .38, 0, 0, Math.PI * 2); ctx.stroke(); ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.22, radius * .38, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (signature === "starSeal") {
    ctx.rotate(spin); ctx.beginPath(); for (let point = 0; point <= 6; point += 1) { const angle = point * Math.PI * 4 / 6 - Math.PI / 2; if (!point) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius); else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius); } ctx.stroke();
  } else {
    ctx.rotate(Math.PI / 4 + spin); ctx.strokeRect(-radius * .58, -radius * .58, radius * 1.16, radius * 1.16);
  }
  ctx.restore();
}

function drawDerivedThemeMark(motif, radius, phase = 0) {
  ctx.save();
  if (motif === "circuit") {
    ctx.rotate(phase * .18); ctx.strokeRect(-radius * .36, -radius * .36, radius * .72, radius * .72);
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * radius * .36, 0); ctx.lineTo(side * radius * .84, 0); ctx.lineTo(side * radius, side * radius * .2); ctx.stroke(); }
  } else if (motif === "frost") {
    ctx.rotate(phase * .22); for (let arm = 0; arm < 6; arm += 1) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(radius, 0); ctx.moveTo(radius * .58, 0); ctx.lineTo(radius * .78, -radius * .2); ctx.moveTo(radius * .58, 0); ctx.lineTo(radius * .78, radius * .2); ctx.stroke(); }
  } else if (motif === "cross") {
    ctx.rotate(phase * .1); ctx.fillRect(-radius * .13, -radius * .58, radius * .26, radius * 1.16); ctx.fillRect(-radius * .58, -radius * .13, radius * 1.16, radius * .26);
  } else if (motif === "orbit") {
    for (let ring = 0; ring < 2; ring += 1) { ctx.save(); ctx.rotate(phase * (ring ? -.18 : .22) + ring * Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * .3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  } else if (motif === "flame") {
    ctx.rotate(phase * .16); for (let ray = 0; ray < 6; ray += 1) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(radius * .28, 0); ctx.lineTo(radius, 0); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, -radius * .42); ctx.lineTo(radius * .36, radius * .38); ctx.lineTo(-radius * .36, radius * .38); ctx.closePath(); ctx.fill();
  } else if (motif === "lunar") {
    ctx.rotate(phase * .12); ctx.beginPath(); ctx.arc(-radius * .16, 0, radius * .72, -.95, .95); ctx.stroke(); ctx.beginPath(); ctx.arc(radius * .16, 0, radius * .72, Math.PI - .95, Math.PI + .95); ctx.stroke();
  } else {
    ctx.rotate(phase * .14); ctx.beginPath(); for (let point = 0; point <= 6; point += 1) { const angle = point * Math.PI * 4 / 6 - Math.PI / 2; if (!point) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius); else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius); } ctx.stroke();
  }
  ctx.restore();
}

function drawDerivedEvolutionGlyph(style, motif, radius, phase, color, scale = "projectile") {
  const weight = scale === "attack" ? 1.25 : scale === "impact" ? 1.08 : 1;
  ctx.save(); ctx.strokeStyle = colorAlpha("#ffffff", .82); ctx.fillStyle = colorAlpha(color, .72); ctx.lineWidth *= weight;
  if (style === "bladeWave") {
    ctx.lineWidth = (scale === "attack" ? 4.6 : 2.8) * weight;
    ctx.beginPath(); ctx.arc(-radius * .25, 0, radius * 1.28, -.92, .92); ctx.stroke();
    ctx.lineWidth = 1.2 * weight; for (const offset of [-.28, .28]) { ctx.beginPath(); ctx.arc(-radius * .32, 0, radius * (1.05 + offset), -.78, .78); ctx.stroke(); }
  } else if (style === "assassin") {
    ctx.beginPath(); ctx.moveTo(radius * 1.35, 0); ctx.lineTo(-radius * .42, -radius * .42); ctx.lineTo(-radius * .08, 0); ctx.lineTo(-radius * .42, radius * .42); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 1.4 * weight; for (const y of [-radius * .42, 0, radius * .42]) { ctx.beginPath(); ctx.moveTo(-radius * 1.25, y); ctx.lineTo(radius * .45, y * .2); ctx.stroke(); }
  } else {
    ctx.rotate(phase * .28); ctx.beginPath(); for (let side = 0; side <= 6; side += 1) { const angle = side / 6 * Math.PI * 2; if (!side) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius); else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius); } ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, radius * .42, 0, Math.PI * 2); ctx.stroke();
    for (let node = 0; node < 3; node += 1) { const angle = node / 3 * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, radius * .12, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.globalAlpha *= .9;
  drawDerivedThemeMark(motif, radius * (style === "ritualSwarm" ? .72 : .58), phase);
  ctx.restore();
}

function drawDivineProjectileCoating(bullet) {
  const definition = divineGearDefinitions[bullet.divineClass] || divineGearDefinitions.ranger;
  const pulse = .72 + Math.sin((bullet.age || 0) * 24) * .18;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = definition.primary; ctx.fillStyle = definition.secondary; ctx.shadowColor = definition.primary; ctx.shadowBlur = 14;
  if (bullet.divineClass === "ranger") {
    ctx.lineWidth = 1.4; for (const offset of [-7, 7]) { ctx.beginPath(); ctx.moveTo(-30, offset); ctx.lineTo(13, offset * .22); ctx.stroke(); }
    ctx.rotate(Math.PI / 4); ctx.strokeRect(-6, -6, 12, 12);
  } else if (bullet.divineClass === "mage") {
    ctx.rotate((bullet.age || 0) * 7); ctx.lineWidth = 1.5;
    for (let ring = 0; ring < 3; ring += 1) { ctx.beginPath(); ctx.ellipse(0, 0, 9 + ring * 5, 4 + ring * 2, ring * Math.PI / 3, 0, Math.PI * 2); ctx.stroke(); }
    for (let node = 0; node < 3; node += 1) { const a = node / 3 * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(a) * 15, Math.sin(a) * 7, 1.8 * pulse, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-3, 0, 28, -1.08, 1.08); ctx.stroke();
  }
  ctx.restore();
}

function drawImpactMaterial(burst, progress, alpha) {
  const count = game.performance.quality > .58 ? 5 : 3;
  const sceneId = burst.sceneId || game.scene.id;
  const material = burst.material || getImpactMaterialProfile(sceneId).material;
  const seed = burst.seed || .37;
  ctx.save();
  ctx.globalAlpha = alpha * .86;
  for (let i = 0; i < count; i += 1) {
    const angle = -1.08 + i * (2.16 / Math.max(1, count - 1)) + Math.sin(seed * 7 + i * 4.3) * .13;
    const distance = 10 + progress * (23 + (i % 3) * 8);
    ctx.save();
    ctx.rotate(angle);
    ctx.translate(distance, 0);
    ctx.rotate(progress * (i % 2 ? -3.8 : 4.6) + seed);
    if (material === "ice") {
      ctx.fillStyle = i % 2 ? "#ffffff" : "#8de4ff";
      ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, -3); ctx.lineTo(-2, 5); ctx.closePath(); ctx.fill();
    } else if (material === "membrane") {
      ctx.fillStyle = i % 2 ? "#effff9" : "#72ffd0";
      ctx.fillRect(-2, -7, 4, 14); ctx.fillRect(-7, -2, 14, 4);
    } else if (material === "alloy") {
      ctx.strokeStyle = i % 2 ? "#ffffff" : "#6deaff"; ctx.lineWidth = 1.4;
      ctx.strokeRect(-5, -5, 10, 10); ctx.fillStyle = colorAlpha("#6deaff", .4); ctx.fillRect(-2, -2, 4, 4);
    } else if (material === "stone") {
      ctx.fillStyle = i % 2 ? "#ffc36b" : "#d94c2d";
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-4, -4); ctx.lineTo(-7, 3); ctx.closePath(); ctx.fill();
    } else if (material === "ceramic") {
      ctx.fillStyle = i % 2 ? "#ecebff" : "#8cdfff";
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    } else if (material === "spirit") {
      ctx.fillStyle = i % 2 ? "#fff3c7" : burst.color;
      ctx.fillRect(-7, -1.5, 14, 3); ctx.fillRect(1, -5, 2, 10);
    } else {
      ctx.fillStyle = i % 2 ? "#ffd36b" : "#ff6c42";
      ctx.fillRect(-7, -2, 14, 4);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawEnemyMeleeImpactBurst(burst, progress, alpha) {
  const profile = getEnemyMeleeAttackProfile(burst.sceneId);
  const motif = profile.motif;
  const travel = 18 + progress * 34;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = profile.color;
  ctx.fillStyle = colorAlpha(profile.color, .72);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(1.4, 5.4 - progress * 3.2);
  if (!LOW_POWER_DEVICE && allowExpensiveGlow()) { ctx.shadowColor = profile.color; ctx.shadowBlur = 8; }
  if (motif === "claw") {
    for (let slash = -1; slash <= 1; slash += 1) {
      ctx.beginPath(); ctx.moveTo(-12, slash * 8 - 8); ctx.quadraticCurveTo(travel * .42, slash * 3, travel, slash * 11 + 7); ctx.stroke();
    }
  } else if (motif === "frostClaw") {
    for (let shard = -2; shard <= 2; shard += 1) {
      ctx.save(); ctx.rotate(shard * .24); ctx.translate(progress * 12, shard * 2); ctx.beginPath(); ctx.moveTo(travel, 0); ctx.lineTo(4, -4); ctx.lineTo(10, 5); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  } else if (motif === "membrane") {
    for (let cell = 0; cell < 5; cell += 1) {
      const angle = cell / 5 * Math.PI * 2;
      const radius = 7 + progress * (15 + cell % 2 * 5);
      ctx.beginPath(); ctx.ellipse(Math.cos(angle) * radius, Math.sin(angle) * radius, 7 - progress * 3, 4 - progress, angle, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = profile.accent; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10 + progress * 14, 0); ctx.stroke();
  } else if (motif === "pincer") {
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(-10, side * 13); ctx.lineTo(travel * .48, side * 5); ctx.lineTo(travel, side * 16); ctx.stroke();
    }
    ctx.strokeStyle = profile.accent; ctx.beginPath(); ctx.moveTo(-4, -16); ctx.lineTo(9 + progress * 13, 0); ctx.lineTo(-4, 16); ctx.stroke();
  } else if (motif === "talon") {
    ctx.beginPath(); ctx.moveTo(-12, 9); ctx.lineTo(travel, -13); ctx.lineTo(travel * .68, 1); ctx.lineTo(5, 15); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = profile.accent; ctx.beginPath(); ctx.moveTo(-4, 7); ctx.lineTo(travel * .76, -8); ctx.stroke();
  } else if (motif === "piston") {
    for (let rail = -1; rail <= 1; rail += 1) { ctx.beginPath(); ctx.moveTo(-14, rail * 7); ctx.lineTo(travel, rail * 7); ctx.stroke(); }
    ctx.fillRect(travel * .42, -12, 8 + progress * 9, 24);
    ctx.strokeStyle = profile.accent; ctx.lineWidth = 1.4; ctx.strokeRect(travel * .42 - 4, -16, 16 + progress * 8, 32);
  } else {
    ctx.strokeStyle = profile.accent; ctx.lineWidth = 5 - progress * 2.6;
    ctx.beginPath(); ctx.moveTo(-travel * .35, -travel * .42); ctx.lineTo(travel, travel * .28); ctx.stroke();
    ctx.strokeStyle = profile.color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-travel * .18, travel * .48); ctx.lineTo(travel * .82, -travel * .38); ctx.stroke();
  }
  ctx.restore();
}

function drawImpactBurst(burst) {
  burst.rendered = true;
  if (burst.derivedProc && game.lastDerivedMechanic?.style === burst.derivedStyle) game.lastDerivedMechanic.impactRendered = true;
  const progress = 1 - burst.life / burst.maxLife;
  const alpha = Math.max(0, 1 - progress);
  const evolutionTier = burst.evolutionTier || 0;
  ctx.save(); ctx.translate(burst.x, burst.y); ctx.rotate(burst.angle);
  if (burst.heavyEnemyAttack) ctx.scale(1.22, 1.22);
  if (burst.derivedProc) ctx.scale(1.28, 1.28);
  if (evolutionTier > 0) ctx.scale(1 + evolutionTier * .13, 1 + evolutionTier * .13);
  ctx.globalAlpha = alpha; ctx.lineCap = "round";
  if (burst.enemyAttack) {
    drawEnemyMeleeImpactBurst(burst, progress, alpha);
    ctx.restore();
    return;
  }
  drawThemeImpactTexture(burst, progress, alpha);
  if (burst.muzzle) {
    const theme = getThemeCombatProfile(burst.sceneId);
    ctx.strokeStyle = colorAlpha(theme.primary, alpha * .9); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-18 - progress * 8, -5); ctx.quadraticCurveTo(2, 0, 25 + progress * 20, 0); ctx.quadraticCurveTo(2, 0, -18 - progress * 8, 5); ctx.stroke();
    ctx.restore();
    return;
  }
  if (game.performance.quality > .58 && allowExpensiveGlow()) { ctx.shadowColor = burst.color; ctx.shadowBlur = 12; }
  else if (game.showcase) ctx.globalCompositeOperation = "lighter";
  if (!burst.muzzle) drawThemeContactCore(burst, progress, alpha);
  const slashFx = ["powerArc", "flameArc", "qiArc", "flyingSword", "spiritSword", "spiritPet"].includes(burst.fx);
  const shieldFx = ["disinfectant", "ionArc"].includes(burst.fx);
  const heavyFx = ["snowball", "gravityArc"].includes(burst.fx);
  const ballisticFx = ["tracer", "laser", "rail", "lunarBolt", "antibody"].includes(burst.fx);
  if (slashFx) {
    ctx.strokeStyle = burst.fx === "flameArc" ? "#ff9d4e" : burst.fx === "snowball" ? "#c9f6ff" : burst.color; ctx.lineWidth = 7 - progress * 4;
    ctx.beginPath(); ctx.arc(-5, 0, 18 + progress * 25, -1.15, 1.15); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-4, 0, 24 + progress * 30, -.9, .9); ctx.stroke();
  } else if (heavyFx) {
    ctx.strokeStyle = burst.fx === "snowball" ? "#d8faff" : "#c9c3ff"; ctx.lineWidth = 6 - progress * 3;
    ctx.beginPath(); ctx.arc(0, 4, 13 + progress * 34, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) { ctx.beginPath(); ctx.moveTo(2, i * 5); ctx.lineTo(24 + progress * 31, i * (8 + progress * 5)); ctx.stroke(); }
  } else if (shieldFx) {
    ctx.strokeStyle = burst.color; ctx.lineWidth = 8 - progress * 5; ctx.beginPath(); ctx.arc(-9, 0, 20 + progress * 22, -1.3, 1.3); ctx.stroke();
    ctx.strokeStyle = colorAlpha("#ffffff", .85); ctx.lineWidth = 2; for (const y of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(-4 + progress * 8, y); ctx.lineTo(18 + progress * 25, y * 1.45); ctx.stroke(); }
  } else if (ballisticFx) {
    for (let i = -3; i <= 3; i += 1) { const spread = i * .19; ctx.save(); ctx.rotate(spread); ctx.strokeStyle = i ? burst.color : "#ffffff"; ctx.lineWidth = i ? 1.5 : 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20 + progress * (28 + Math.abs(i) * 5), 0); ctx.stroke(); ctx.restore(); }
  } else if (burst.fx === "tesla") {
    ctx.strokeStyle = "#f7eeff"; ctx.lineWidth = 2.2; for (let branch = -2; branch <= 2; branch += 1) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, branch * 5); ctx.lineTo(19 + progress * 18, branch * 9 - 4); ctx.lineTo(31 + progress * 22, branch * 12 + 3); ctx.stroke(); }
  } else if (burst.fx === "cryo" || burst.fx === "icicle") {
    ctx.fillStyle = "#eaffff"; for (let i = 0; i < 7; i += 1) { const a = -1.2 + i * .4; ctx.save(); ctx.rotate(a); ctx.translate(10 + progress * 25, 0); ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, -3); ctx.lineTo(-3, 4); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (burst.fx === "serum") {
    ctx.strokeStyle = "#effff9"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 9 + progress * 22, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = burst.color; ctx.fillRect(-2, -9, 4, 18); ctx.fillRect(-9, -2, 18, 4);
  } else if (burst.fx === "plasma") {
    ctx.strokeStyle = "#ff8956"; ctx.lineWidth = 5 - progress * 3; ctx.beginPath(); ctx.ellipse(0, 0, 11 + progress * 34, 20 + progress * 12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffe7a1"; ctx.lineWidth = 1.5; for (let i = 0; i < 8; i += 1) { const a = i / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * (22 + progress * 30), Math.sin(a) * (22 + progress * 30)); ctx.stroke(); }
  } else if (burst.fx === "graviton") {
    ctx.strokeStyle = "#d9d5ff"; ctx.lineWidth = 2.2; for (let ring = 0; ring < 3; ring += 1) { ctx.beginPath(); ctx.ellipse(0, 0, 12 + progress * (18 + ring * 8), 24 - ring * 5, ring * .7, 0, Math.PI * 2); ctx.stroke(); }
  } else if (burst.fx === "spell") {
    ctx.fillStyle = "#f4d997"; for (let i = 0; i < 6; i += 1) { const a = i / 6 * Math.PI * 2; ctx.save(); ctx.rotate(a); ctx.translate(9 + progress * 28, 0); ctx.rotate(progress * 2); ctx.fillRect(-5, -2, 10, 4); ctx.restore(); }
  } else if (burst.fx === "drone") {
    ctx.strokeStyle = "#baf5ff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-4, -15); ctx.lineTo(16 + progress * 22, -5); ctx.moveTo(-4, 15); ctx.lineTo(16 + progress * 22, 5); ctx.stroke();
  }
  drawImpactMaterial(burst, progress, alpha);
  drawEvolutionImpactSignature(burst, progress, alpha);
  drawCriticalContactAccent(burst, progress, alpha);
  if (burst.divineWeapon) {
    const definition = divineGearDefinitions[burst.divineClass] || divineGearDefinitions.ranger;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = definition.primary; ctx.fillStyle = definition.secondary; ctx.shadowColor = definition.primary; ctx.shadowBlur = 17;
    if (burst.divineClass === "melee") {
      ctx.lineWidth = 8 - progress * 5; ctx.beginPath(); ctx.arc(-8, 0, 22 + progress * 38, -1.16, 1.16); ctx.stroke();
      ctx.strokeStyle = definition.secondary; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-5, 0, 31 + progress * 48, -.94, .94); ctx.stroke();
    } else if (burst.divineClass === "ranger") {
      ctx.lineWidth = 2; for (let line = -4; line <= 4; line += 1) { ctx.save(); ctx.rotate(line * .15); ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(28 + progress * 48, 0); ctx.stroke(); ctx.restore(); }
      ctx.rotate(Math.PI / 4 + progress * 1.6); ctx.strokeRect(-10 - progress * 13, -10 - progress * 13, 20 + progress * 26, 20 + progress * 26);
    } else {
      ctx.rotate(progress * 2.4); ctx.lineWidth = 2; for (let ring = 0; ring < 3; ring += 1) { ctx.beginPath(); ctx.arc(0, 0, 13 + progress * (22 + ring * 11), 0, Math.PI * 2); ctx.stroke(); }
      for (let ray = 0; ray < 6; ray += 1) { ctx.rotate(Math.PI / 3); ctx.fillRect(12, -1.5, 22 + progress * 24, 3); }
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawEvolutionImpactSignature(burst, progress, alpha) {
  const tier = burst.evolutionTier || 0;
  if (tier <= 0) return;
  game.evolutionImpactRendered = Math.max(game.evolutionImpactRendered || 0, tier);
  if (LOW_POWER_DEVICE && !burst.evolutionPrimary) return;
  const color = burst.evolutionColor || burst.color;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = alpha * (tier >= 3 ? .9 : .68);
  ctx.strokeStyle = color; ctx.lineWidth = tier >= 3 ? 2.4 : 1.5;
  const reach = 18 + progress * (25 + tier * 9);
  const arcs = LOW_POWER_DEVICE ? 1 : tier;
  for (let index = 0; index < arcs; index += 1) {
    ctx.save(); ctx.rotate(index / Math.max(1, arcs) * Math.PI * 2 + progress * (tier >= 3 ? 1.8 : .7));
    ctx.beginPath(); ctx.arc(0, 0, reach + index * 5, -.7, .7); ctx.stroke();
    ctx.restore();
  }
  if (tier >= 2) {
    ctx.fillStyle = colorAlpha(color, .82);
    const rays = LOW_POWER_DEVICE ? 3 : 4 + tier * 2;
    for (let index = 0; index < rays; index += 1) {
      const angle = index / rays * Math.PI * 2;
      const inner = 12 + progress * 8;
      const outer = inner + 13 + tier * 5;
      ctx.save(); ctx.rotate(angle); ctx.fillRect(inner, -1, outer - inner, 2); ctx.restore();
    }
  }
  if (tier >= 3 && !LOW_POWER_DEVICE) {
    if (burst.evolutionSignature) drawThemedEvolutionImpactGlyph(burst, progress, color);
    else {
      ctx.rotate(Math.PI / 4 + progress * 2.2);
      ctx.strokeStyle = colorAlpha("#ffffff", .74);
      const sigil = 15 + progress * 22;
      ctx.strokeRect(-sigil, -sigil, sigil * 2, sigil * 2);
    }
  }
  ctx.restore();
}

function drawRangerFinisher(finisher) {
  const progress = 1 - finisher.time / finisher.maxTime;
  const reveal = Math.sin(Math.min(1, progress * 1.35) * Math.PI);
  const radius = 24 + progress * (42 + Math.min(30, finisher.enemySize));
  finisher.rendered = true;
  ctx.save(); ctx.translate(finisher.x, finisher.y);
  ctx.globalCompositeOperation = game.performance.quality > .52 ? "lighter" : "source-over";
  ctx.globalAlpha = .25 + reveal * .75;
  ctx.strokeStyle = finisher.color; ctx.fillStyle = colorAlpha(finisher.color, .68); ctx.shadowColor = finisher.color;
  ctx.shadowBlur = LOW_POWER_DEVICE ? 0 : 18; ctx.lineWidth = 2.5;
  if (finisher.derivedStyle === "assassin") {
    ctx.rotate(progress * .4); for (let slash = 0; slash < 3; slash += 1) { ctx.save(); ctx.rotate((slash - 1) * .38); ctx.beginPath(); ctx.moveTo(-radius * 1.05, -radius * .22); ctx.lineTo(radius * 1.25, radius * .12); ctx.stroke(); ctx.restore(); }
    drawDerivedThemeMark(finisher.motif, radius * .48, progress * 7);
  } else if (["railLance", "starRail"].includes(finisher.signature)) {
    for (const y of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(-radius, y); ctx.lineTo(radius * 1.4, y * .3); ctx.stroke(); }
    ctx.rotate(Math.PI / 4); ctx.strokeRect(-radius * .35, -radius * .35, radius * .7, radius * .7);
  } else if (finisher.signature === "auroraSpear") {
    for (let shard = 0; shard < 8; shard += 1) { ctx.save(); ctx.rotate(shard / 8 * Math.PI * 2); ctx.translate(radius, 0); ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-7, -4); ctx.lineTo(-3, 6); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (finisher.signature === "antibodyHelix") {
    for (const phase of [0, Math.PI]) { ctx.beginPath(); for (let i = -6; i <= 6; i += 1) { const x = i / 6 * radius; const y = Math.sin(i * .88 + phase + progress * 4) * radius * .25; if (i === -6) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  } else if (finisher.signature === "tungstenComet") {
    ctx.beginPath(); ctx.moveTo(radius * 1.3, 0); ctx.lineTo(-radius * .6, -radius * .45); ctx.lineTo(-radius * .15, 0); ctx.lineTo(-radius * .6, radius * .45); ctx.closePath(); ctx.stroke();
    for (const y of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(-radius * .25, y); ctx.lineTo(-radius * 1.15, y * 1.4); ctx.stroke(); }
  } else if (finisher.signature === "vacuumPulse") {
    for (let ring = 0; ring < 4; ring += 1) { ctx.beginPath(); ctx.ellipse(0, 0, radius + ring * 11, radius * (.22 + ring * .05), ring * .58 + progress, 0, Math.PI * 2); ctx.stroke(); }
  } else {
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-radius * .1, 0, radius, -.95, .95); ctx.stroke();
    ctx.lineWidth = 1.5; for (const y of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(radius * .1, y); ctx.lineTo(radius * 1.3, y * 1.6); ctx.stroke(); }
  }
  ctx.restore();
}

function drawThemedEvolutionImpactGlyph(burst, progress, color) {
  const id = burst.evolutionSignature;
  const radius = 15 + progress * 24;
  game.evolutionSignatureRenders.impact = id;
  ctx.save(); ctx.strokeStyle = colorAlpha("#ffffff", .76); ctx.fillStyle = colorAlpha(color, .62); ctx.lineWidth = 1.5;
  if (burst.derivedStyle) {
    drawDerivedEvolutionGlyph(burst.derivedStyle, burst.evolutionMotif, radius, progress * 6, color, "impact");
  } else if (id === "railLance" || id === "starRail") {
    for (const offset of [-.38, 0, .38]) { ctx.beginPath(); ctx.moveTo(-radius * .45, offset * radius); ctx.lineTo(radius * 1.45, offset * radius * .25); ctx.stroke(); }
    ctx.rotate(Math.PI / 4 + progress); ctx.strokeRect(-radius * .42, -radius * .42, radius * .84, radius * .84);
  } else if (id === "auroraSpear") {
    for (let shard = 0; shard < 8; shard += 1) { ctx.save(); ctx.rotate(shard / 8 * Math.PI * 2); ctx.translate(radius, 0); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -3); ctx.lineTo(-3, 5); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (id === "antibodyHelix") {
    for (const phase of [0, Math.PI]) { ctx.beginPath(); for (let i = -6; i <= 6; i += 1) { const x = i / 6 * radius; const y = Math.sin(i * .82 + phase + progress * 4) * radius * .3; if (i === -6) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  } else if (id === "tungstenComet") {
    for (let ray = 0; ray < 7; ray += 1) { ctx.save(); ctx.rotate(ray / 7 * Math.PI * 2); ctx.beginPath(); ctx.moveTo(radius * .3, 0); ctx.lineTo(radius * 1.45, ray % 2 ? 3 : -3); ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(radius, 0); ctx.lineTo(-radius * .5, -radius * .42); ctx.lineTo(-radius * .18, 0); ctx.lineTo(-radius * .5, radius * .42); ctx.closePath(); ctx.fill();
  } else if (id === "vacuumPulse") {
    for (let ring = 0; ring < 4; ring += 1) { ctx.beginPath(); ctx.ellipse(0, 0, radius + ring * 7, radius * (.2 + ring * .05), progress + ring * .55, 0, Math.PI * 2); ctx.stroke(); }
  } else if (id === "flyingRainbow") {
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-radius * .2, 0, radius * 1.15, -.95, .95); ctx.stroke(); ctx.lineWidth = 1.4;
    for (const y of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(radius * .1, y); ctx.lineTo(radius * 1.38, y * 1.7); ctx.stroke(); }
  } else if (id === "powerSaw") {
    ctx.setLineDash([5, 3]); for (let ring = 0; ring < 3; ring += 1) { ctx.beginPath(); ctx.arc(0, 0, radius + ring * 6, -.92, .92); ctx.stroke(); } ctx.setLineDash([]);
  } else if (id === "glacierFracture") {
    for (let shard = 0; shard < 7; shard += 1) { ctx.save(); ctx.rotate(shard / 7 * Math.PI * 2); ctx.translate(radius, 0); ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, -3); ctx.lineTo(-3, 5); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (id === "sterileBreach" || id === "lysisCross") {
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke(); ctx.fillRect(-radius * .12, -radius * .7, radius * .24, radius * 1.4); ctx.fillRect(-radius * .7, -radius * .12, radius * 1.4, radius * .24);
  } else if (["orbitalTide", "gravityTide", "lensCollapse"].includes(id)) {
    for (let ring = 0; ring < 3; ring += 1) { ctx.save(); ctx.rotate(progress * (ring % 2 ? -2 : 2) + ring * Math.PI / 3); ctx.beginPath(); ctx.ellipse(0, 0, radius + ring * 7, radius * (.24 + ring * .05), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  } else if (id === "magmaRift") {
    for (const offset of [-.45, 0, .45]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(radius * .5, offset * radius); ctx.lineTo(radius, offset * radius * .35); ctx.lineTo(radius * 1.4, offset * radius * .76); ctx.stroke(); }
  } else if (id === "swordDomain") {
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-4, 0, radius * 1.15, -.92, .92); ctx.stroke(); ctx.lineWidth = 1.3; for (const y of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(radius * .1, y); ctx.lineTo(radius * 1.35, y * 1.6); ctx.stroke(); }
  } else if (id === "teslaCrown") {
    for (const offset of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(-radius, offset); ctx.lineTo(-radius * .3, offset - 8); ctx.lineTo(radius * .15, offset + 5); ctx.lineTo(radius, offset - 4); ctx.stroke(); }
  } else if (id === "zeroMandala") {
    ctx.rotate(progress * 3); for (let arm = 0; arm < 6; arm += 1) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(radius, 0); ctx.moveTo(radius * .55, 0); ctx.lineTo(radius * .78, -radius * .22); ctx.moveTo(radius * .55, 0); ctx.lineTo(radius * .78, radius * .22); ctx.stroke(); }
  } else if (id === "swarmGate") {
    ctx.rotate(progress * 3); ctx.beginPath(); for (let side = 0; side <= 6; side += 1) { const angle = side / 6 * Math.PI * 2; if (!side) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius); else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius); } ctx.stroke();
    for (let node = 0; node < 3; node += 1) { ctx.rotate(Math.PI * 2 / 3); ctx.fillRect(radius * .75, -2, radius * .45, 4); }
  } else if (id === "coronaBloom") {
    ctx.rotate(progress * 3); for (let ray = 0; ray < 10; ray += 1) { ctx.rotate(Math.PI / 5); ctx.fillRect(radius * .35, -1.5, radius, 3); } ctx.beginPath(); ctx.arc(0, 0, radius * .42, 0, Math.PI * 2); ctx.stroke();
  } else if (id === "starSeal") {
    ctx.rotate(progress * 2); ctx.beginPath(); for (let point = 0; point <= 6; point += 1) { const angle = point * Math.PI * 4 / 6 - Math.PI / 2; if (!point) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius); else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius); } ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, radius * .42, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawThemedUltimate(ultimate) {
  const progress = 1 - Math.max(0, ultimate.time) / ultimate.maxTime;
  const power = Math.sin(Math.min(1, progress * 1.8) * Math.PI);
  const skin = getEquippedSkin();
  const color = skin.primary;
  ctx.save();
  ctx.globalCompositeOperation = allowExpensiveGlow() ? "lighter" : "source-over";
  drawUltimateSkinCosmetic(ultimate, progress, skin);
  if (ultimate.family === "impact") {
    ctx.translate(ultimate.x, ultimate.y);
    ctx.rotate(ultimate.angle || 0);
    const impact = Math.min(1, progress / .52);
    const burst = Math.max(0, 1 - Math.abs(progress - .52) * 4.5);
    const trail = ctx.createLinearGradient(-260, 0, 120, 0);
    trail.addColorStop(0, colorAlpha(color, 0)); trail.addColorStop(.7, colorAlpha(color, .22 + power * .3)); trail.addColorStop(1, colorAlpha("#ffffff", .82));
    ctx.fillStyle = trail;
    ctx.beginPath(); ctx.moveTo(-260, -16); ctx.lineTo(65, -46 - power * 22); ctx.lineTo(138, 0); ctx.lineTo(65, 46 + power * 22); ctx.lineTo(-260, 16); ctx.closePath(); ctx.fill();
    if (ultimate.type === "breach") {
      for (let i = 0; i < 3; i += 1) { ctx.strokeStyle = colorAlpha(i === 1 ? "#ffffff" : color, .35 + burst * .6); ctx.lineWidth = 4 + i * 4; ctx.beginPath(); ctx.arc(8 + i * 16, 0, 72 + impact * 88 + i * 18, -.78, .78); ctx.stroke(); }
      ctx.fillStyle = "#fff4d2"; for (let i = 0; i < 16; i += 1) { const a = -1.05 + i / 15 * 2.1; ctx.fillRect(Math.cos(a) * (75 + impact * 120), Math.sin(a) * (75 + impact * 120), 14 + burst * 17, 2); }
    } else if (ultimate.type === "avalanche") {
      ctx.rotate(-(ultimate.angle || 0));
      ctx.fillStyle = colorAlpha("#eaffff", .72); ctx.strokeStyle = colorAlpha("#7cdaff", .9); ctx.lineWidth = 2;
      for (let i = -5; i <= 5; i += 1) { const x = i * 28; const h = 38 + (5 - Math.abs(i)) * 9 + impact * 60; ctx.beginPath(); ctx.moveTo(x - 16, 46); ctx.lineTo(x, 46 - h); ctx.lineTo(x + 15, 46); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = colorAlpha("#ffffff", .22); ctx.beginPath(); ctx.arc(0, 0, 70 + impact * 160, 0, Math.PI * 2); ctx.fill();
    } else if (ultimate.type === "deconRush") {
      ctx.strokeStyle = colorAlpha("#eafff8", .82); ctx.lineWidth = 9;
      for (let i = -2; i <= 2; i += 1) { ctx.beginPath(); ctx.moveTo(-220 + impact * 180, i * 24); ctx.lineTo(150, i * 34); ctx.stroke(); }
      ctx.fillStyle = colorAlpha("#72ffd0", .5); for (let i = 0; i < 7; i += 1) { ctx.save(); ctx.translate(-130 + i * 46, 0); ctx.beginPath(); ctx.moveTo(-12,-22);ctx.lineTo(15,0);ctx.lineTo(-12,22);ctx.closePath();ctx.fill();ctx.restore(); }
    } else if (ultimate.type === "faultline") {
      ctx.rotate(-(ultimate.angle || 0)); ctx.strokeStyle = "#ffb34f"; ctx.shadowColor="#ff4a1f";ctx.shadowBlur=20;ctx.lineWidth=10;
      ctx.beginPath();ctx.moveTo(-210,45);for(let i=0;i<9;i+=1)ctx.lineTo(-180+i*47,45+Math.sin(i*4.7)*30);ctx.stroke();
      ctx.strokeStyle="#fff0a8";ctx.lineWidth=3;ctx.stroke();
      ctx.fillStyle=colorAlpha("#ff5b29",.35);ctx.beginPath();ctx.ellipse(0,38,220*impact,66,0,0,Math.PI*2);ctx.fill();
    } else if (ultimate.type === "moonQuake") {
      ctx.rotate(-(ultimate.angle || 0));
      for(let i=0;i<5;i+=1){ctx.strokeStyle=colorAlpha(i%2?"#ffffff":"#b8b5ff",.7-i*.1);ctx.lineWidth=8-i;ctx.beginPath();ctx.ellipse(0,0,45+impact*(70+i*35),18+impact*(23+i*12),0,0,Math.PI*2);ctx.stroke();}
      ctx.fillStyle="#ecebff";for(let i=0;i<18;i+=1){const a=i/18*Math.PI*2;const r=45+impact*(60+(i%4)*22);ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r*.55,3+i%3,0,Math.PI*2);ctx.fill();}
    } else {
      ctx.rotate(-(ultimate.angle || 0));
      for(let i=0;i<9;i+=1){const a=i/9*Math.PI*2+ambienceTime*.35;ctx.save();ctx.rotate(a);ctx.translate(52+impact*115,0);ctx.rotate(Math.PI/2);ctx.fillStyle=colorAlpha(i===0?"#ffffff":"#ffd77d",.85);ctx.fillRect(-3,-54,6,82);ctx.beginPath();ctx.moveTo(0,-74);ctx.lineTo(-9,-51);ctx.lineTo(9,-51);ctx.closePath();ctx.fill();ctx.restore();}
      ctx.strokeStyle=colorAlpha("#ffe6a1",.9);ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,62+impact*150,0,Math.PI*2);ctx.stroke();
    }
  } else if (ultimate.family === "field") {
    ctx.translate(ultimate.x, ultimate.y);
    const radius = 65 + Math.min(1, progress / .55) * 380;
    if (ultimate.type === "teslaStorm") {
      ctx.strokeStyle=colorAlpha("#d6f4ff",.82);ctx.lineWidth=2.5;
      const nodes=8;for(let i=0;i<nodes;i+=1){const a=i/nodes*Math.PI*2+ambienceTime*.18;const x=Math.cos(a)*radius*.72,y=Math.sin(a)*radius*.5;ctx.fillStyle=colorAlpha("#8ebdff",.8);ctx.fillRect(x-7,y-14,14,28);const next=(i+3)%nodes,nx=Math.cos(next/nodes*Math.PI*2+ambienceTime*.18)*radius*.72,ny=Math.sin(next/nodes*Math.PI*2+ambienceTime*.18)*radius*.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo((x+nx)/2+Math.sin(i*8+ambienceTime*12)*18,(y+ny)/2);ctx.lineTo(nx,ny);ctx.stroke();}
    } else if (ultimate.type === "blizzard") {
      const snow=LOW_POWER_DEVICE?18:42;for(let i=0;i<snow;i+=1){const a=i*.91+ambienceTime*(1.8+i%4*.16);const r=(i%snow)/snow*radius;ctx.fillStyle=colorAlpha(i%3?"#dff8ff":"#8cddff",.38+i%4*.12);ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r*.64,1.4+i%3,0,Math.PI*2);ctx.fill();}ctx.strokeStyle=colorAlpha("#eaffff",.6);ctx.lineWidth=18;ctx.beginPath();ctx.arc(0,0,radius*.62,0,Math.PI*1.65);ctx.stroke();
    } else if (ultimate.type === "sterilePurge") {
      const glow=ctx.createRadialGradient(0,0,4,0,0,radius);glow.addColorStop(0,colorAlpha("#ffffff",.5));glow.addColorStop(.55,colorAlpha("#72ffd0",.18));glow.addColorStop(1,colorAlpha("#72ffd0",0));ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();
      for(let i=0;i<12;i+=1){const a=i/12*Math.PI*2;ctx.save();ctx.translate(Math.cos(a)*radius*.68,Math.sin(a)*radius*.68);ctx.rotate(a);ctx.fillStyle=colorAlpha("#eafff8",.82);ctx.fillRect(-4,-18,8,36);ctx.fillRect(-18,-4,36,8);ctx.restore();}
    } else if (ultimate.type === "solarCore") {
      const glow=ctx.createRadialGradient(0,0,2,0,0,radius);glow.addColorStop(0,"rgba(255,255,255,.95)");glow.addColorStop(.12,"rgba(255,224,104,.9)");glow.addColorStop(.42,"rgba(255,83,61,.34)");glow.addColorStop(1,"rgba(255,45,108,0)");ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();for(let i=0;i<9;i+=1){ctx.save();ctx.rotate(i/9*Math.PI*2+ambienceTime*.3);ctx.fillStyle=colorAlpha(i%2?"#ffdd73":"#ff6c94",.5);ctx.fillRect(radius*.15,-3,radius*.72,6);ctx.restore();}
    } else if (ultimate.type === "gravityCollapse") {
      const core=30+power*24;const lens=ctx.createRadialGradient(0,0,2,0,0,radius);lens.addColorStop(0,"rgba(0,0,0,.98)");lens.addColorStop(core/radius,"rgba(45,30,90,.92)");lens.addColorStop(.38,"rgba(159,135,255,.23)");lens.addColorStop(1,"rgba(110,90,255,0)");ctx.fillStyle=lens;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();ctx.strokeStyle=colorAlpha("#e4dcff",.8);ctx.lineWidth=4;for(let i=0;i<4;i+=1){ctx.beginPath();ctx.ellipse(0,0,core+35+i*34,(core+35+i*34)*.34,ambienceTime*(i%2?.45:-.35)+i,0,Math.PI*2);ctx.stroke();}
    } else {
      const cloudCount=LOW_POWER_DEVICE?4:8;ctx.fillStyle=colorAlpha("#d8deee",.2);for(let i=0;i<cloudCount;i+=1){const a=i/cloudCount*Math.PI*2;ctx.beginPath();ctx.ellipse(Math.cos(a)*radius*.45-35,Math.sin(a)*radius*.2-150,120,46,a*.4,0,Math.PI*2);ctx.fill();}ctx.strokeStyle=colorAlpha("#fff4b5",.85);ctx.lineWidth=3;const boltCount=LOW_POWER_DEVICE?4:7;for(let i=0;i<boltCount;i+=1){const x=-radius*.7+i*radius*1.4/Math.max(1,boltCount-1);ctx.beginPath();ctx.moveTo(x-20,-430);ctx.lineTo(x+Math.sin(i*12+ambienceTime*20)*26,-110);ctx.lineTo(x,20);ctx.stroke();}
    }
  } else if (ultimate.family === "orbit") {
    ctx.translate(game.player.x, game.player.y);
    const state = getOrbitGalaxyState();
    const breathe = .5 + Math.sin(ambienceTime * 8) * .5;
    ctx.strokeStyle = colorAlpha(color, .45 + breathe * .35); ctx.lineWidth = 4;
    for (let ring = 0; ring < 3; ring += 1) {
      ctx.beginPath(); ctx.ellipse(0, 0, state.radius + ring * 23, state.radius * .52 + ring * 11, ambienceTime * (ring % 2 ? -.35 : .45), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = colorAlpha("#eaf9ff", .18 + breathe * .16); ctx.beginPath(); ctx.arc(0, 0, 38 + breathe * 13, 0, Math.PI * 2); ctx.fill();
  } else if (ultimate.family === "barrage") {
    drawUltimateCarrier(ultimate, progress, color);
    for (let index = 0; index < game.airstrikes.length; index += 1) drawUltimateStrike(game.airstrikes[index], ultimate, index, color);
  }
  ctx.restore();
}

function drawUltimateSkinCosmetic(ultimate, progress, skin) {
  const tier = skin.tier || 0;
  if (!tier) return;
  const x = ultimate.family === "barrage" ? game.player.x : ultimate.x;
  const y = ultimate.family === "barrage" ? game.player.y : ultimate.y;
  const reveal = Math.sin(Math.min(1, progress * 1.45) * Math.PI);
  const radius = 58 + progress * (58 + tier * 34);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ambienceTime * (.16 + tier * .05));
  ctx.globalAlpha = .28 + reveal * .46;
  ctx.strokeStyle = skin.secondary; ctx.fillStyle = skin.primary; ctx.shadowColor = skin.primary; ctx.shadowBlur = 8 + tier * 7;
  if (["orbit", "eclipse", "sigil"].includes(skin.motif)) {
    ctx.lineWidth = 1.5 + tier * .75;
    for (let ring = 0; ring < tier + 1; ring += 1) {
      ctx.beginPath(); ctx.ellipse(0, 0, radius + ring * 24, (radius + ring * 24) * (.42 + ring * .06), ring * .72, 0, Math.PI * 2); ctx.stroke();
    }
  }
  const count = LOW_POWER_DEVICE ? 3 + tier * 2 : 5 + tier * 5;
  for (let i = 0; i < count; i += 1) {
    const angle = i / count * Math.PI * 2 + ambienceTime * (i % 2 ? -.5 : .65);
    const distance = radius * (.62 + (i % 3) * .18);
    ctx.save(); ctx.translate(Math.cos(angle) * distance, Math.sin(angle) * distance * .68); ctx.rotate(angle);
    if (skin.motif === "shard") { ctx.beginPath(); ctx.moveTo(9 + tier * 2, 0); ctx.lineTo(-5, -3); ctx.lineTo(-2, 5); ctx.closePath(); ctx.fill(); }
    else if (skin.motif === "cross") { ctx.fillRect(-2, -8, 4, 16); ctx.fillRect(-8, -2, 16, 4); }
    else if (skin.motif === "flare") { ctx.fillRect(-2, -2, 15 + tier * 5, 4); }
    else if (skin.motif === "sigil") { ctx.strokeRect(-7, -7, 14, 14); ctx.rotate(Math.PI / 4); ctx.strokeRect(-5, -5, 10, 10); }
    else { ctx.beginPath(); ctx.arc(0, 0, 2 + tier, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  if (tier >= 3 && !LOW_POWER_DEVICE) {
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i += 1) { ctx.save(); ctx.rotate(i / 10 * Math.PI * 2); ctx.globalAlpha *= .65; ctx.beginPath(); ctx.moveTo(radius * .45, 0); ctx.lineTo(radius * 1.55, 0); ctx.stroke(); ctx.restore(); }
  }
  ctx.restore();
}

function drawUltimateCarrier(ultimate, progress, color) {
  const x = game.player.x - 330 + progress * 660;
  const y = game.player.y - 235 - Math.sin(progress * Math.PI) * 42;
  ctx.save();ctx.translate(x,y);if(allowExpensiveGlow()){ctx.shadowColor=color;ctx.shadowBlur=24;}
  if (["droneBarrage","antibodyRain","swarmProtocol"].includes(ultimate.type)) {
    const count=ultimate.type==="swarmProtocol"?7:4;for(let i=0;i<count;i+=1){const ox=(i-(count-1)/2)*34,oy=Math.sin(i*3+ambienceTime*4)*9;ctx.save();ctx.translate(ox,oy);ctx.fillStyle=ultimate.type==="antibodyRain"?"#eafff8":color;ctx.beginPath();ctx.moveTo(19,0);ctx.lineTo(1,-9);ctx.lineTo(-16,-5);ctx.lineTo(-22,0);ctx.lineTo(-16,5);ctx.lineTo(1,9);ctx.closePath();ctx.fill();ctx.strokeStyle="#ffffff";ctx.beginPath();ctx.moveTo(-26,0);ctx.lineTo(26,0);ctx.stroke();ctx.restore();}
  } else if (ultimate.type==="railSalvo") {
    ctx.fillStyle="#a8cbe0";ctx.beginPath();ctx.moveTo(112,0);ctx.lineTo(30,-28);ctx.lineTo(-100,-19);ctx.lineTo(-125,0);ctx.lineTo(-100,19);ctx.lineTo(30,28);ctx.closePath();ctx.fill();ctx.fillStyle="#ffffff";ctx.fillRect(-14,-4,132,8);
  } else if (ultimate.type==="lunarSupport") {
    ctx.strokeStyle="#e6e8ff";ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,31,-1.2,1.2);ctx.stroke();ctx.fillStyle="#b2f3ff";ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.fill();ctx.fillStyle="#8c8dba";ctx.fillRect(-72,-9,46,18);ctx.fillRect(26,-9,46,18);
  } else if (ultimate.type==="marsBarrage") {
    ctx.fillStyle="#6b3828";for(let i=-2;i<=2;i+=1){ctx.save();ctx.translate(i*29,0);ctx.fillRect(-10,-20,20,40);ctx.fillStyle="#ffdf8a";ctx.beginPath();ctx.moveTo(-8,20);ctx.lineTo(0,37+Math.random()*8);ctx.lineTo(8,20);ctx.fill();ctx.restore();}
  } else if (ultimate.type==="swordRain") {
    ctx.strokeStyle=colorAlpha("#dffff0",.8);ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,120,27,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#f4fff4";for(let i=0;i<11;i+=1){ctx.save();ctx.translate((i-5)*19,0);ctx.fillRect(-2,-35,4,52);ctx.beginPath();ctx.moveTo(0,29);ctx.lineTo(-7,14);ctx.lineTo(7,14);ctx.closePath();ctx.fill();ctx.restore();}
  } else {
    ctx.strokeStyle=colorAlpha(color,.75);ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,84,0,Math.PI*2);ctx.stroke();ctx.fillStyle=colorAlpha(color,.35);ctx.beginPath();ctx.arc(0,0,58,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

function drawUltimateStrike(strike, ultimate, index, color) {
  if (strike.exploded) return;
  const warning=.48+Math.sin(ambienceTime*20+index)*.35;const r=Math.max(13,43-Math.max(0,strike.delay)*16);
  ctx.save();ctx.translate(strike.x,strike.y);ctx.strokeStyle=colorAlpha(ultimate.type==="marsBarrage"?"#ff874a":ultimate.type==="antibodyRain"?"#72ffd0":color,warning);ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
  const drop=-28-Math.max(0,strike.delay)*210;ctx.shadowColor=color;ctx.shadowBlur=16;
  if (["auroraSpears","swordRain"].includes(ultimate.type)){ctx.fillStyle=ultimate.type==="auroraSpears"?"#dffaff":"#eaffee";ctx.fillRect(-2,drop-38,4,55);ctx.beginPath();ctx.moveTo(0,drop+28);ctx.lineTo(-8,drop+12);ctx.lineTo(8,drop+12);ctx.closePath();ctx.fill();}
  else if (ultimate.type==="antibodyRain"){ctx.fillStyle="#effff8";ctx.fillRect(-4,drop-25,8,34);ctx.fillStyle="#72ffd0";ctx.fillRect(-3,drop-19,6,14);ctx.fillStyle="#ffffff";ctx.fillRect(-1,drop+8,2,15);}
  else {ctx.strokeStyle=ultimate.type==="railSalvo"?"#ffffff":color;ctx.lineWidth=ultimate.type==="railSalvo"?7:3;ctx.beginPath();ctx.moveTo(0,-460);ctx.lineTo(0,drop+24);ctx.stroke();ctx.fillStyle=ultimate.type==="marsBarrage"?"#ffb35a":color;ctx.beginPath();ctx.moveTo(0,drop+24);ctx.lineTo(-7,drop+5);ctx.lineTo(7,drop+5);ctx.closePath();ctx.fill();}
  ctx.restore();
}

function drawUltimateEffect() {
  const ultimate = game.ultimate;
  if (!ultimate) return;
  if (ultimate.family) { drawThemedUltimate(ultimate); return; }
  const progress = 1 - Math.max(0, ultimate.time) / ultimate.maxTime;
  ctx.save();
  if (ultimate.type === "greatsword" && ultimate.variant === "disinfectant") {
    const impact = Math.min(1, progress / .46);
    ctx.translate(ultimate.x, ultimate.y);
    const glow = ctx.createRadialGradient(0, 0, 5, 0, 0, 210);
    glow.addColorStop(0, colorAlpha("#edfff8", .46)); glow.addColorStop(1, colorAlpha("#72ffd0", 0));
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 210, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colorAlpha("#dffff5", .5 + impact * .45); ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(-18, 0, 72 + impact * 100, -1.15, 1.15); ctx.stroke();
    ctx.strokeStyle = colorAlpha("#72ffd0", .78); ctx.lineWidth = 3; for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.arc(0, 0, 45 + impact * (45 + i * 27), 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = "#ffffff"; ctx.shadowColor = "#72ffd0"; ctx.shadowBlur = 25; ctx.fillRect(-8, -45, 16, 90); ctx.fillRect(-45, -8, 90, 16);
  } else if (ultimate.type === "greatsword") {
    const impact = Math.min(1, progress / .46);
    const pulse = 1 + Math.sin(ambienceTime * 16) * .08;
    ctx.translate(ultimate.x, ultimate.y);
    ctx.strokeStyle = colorAlpha("#ffd66e", .45 + impact * .4);
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, (54 + impact * 128) * pulse, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const angle = i / 8 * Math.PI * 2 + .18;
      ctx.strokeStyle = colorAlpha("#fff0a3", .18 + impact * .42);
      ctx.lineWidth = 2 + impact * 3;
      ctx.beginPath(); ctx.moveTo(Math.cos(angle) * 34, Math.sin(angle) * 34); ctx.lineTo(Math.cos(angle) * (70 + impact * 105), Math.sin(angle) * (70 + impact * 105)); ctx.stroke();
    }
    const swordY = -190 + impact * 190;
    ctx.translate(0, swordY);
    ctx.shadowColor = "#ffd66e"; ctx.shadowBlur = 28;
    const blade = ctx.createLinearGradient(-12, -110, 15, 70);
    blade.addColorStop(0, "#fffbe2"); blade.addColorStop(.48, "#ffd66e"); blade.addColorStop(1, "#ff8b3d");
    ctx.fillStyle = blade;
    ctx.beginPath(); ctx.moveTo(0, 82); ctx.lineTo(-18, 45); ctx.lineTo(-13, -92); ctx.lineTo(0, -122); ctx.lineTo(13, -92); ctx.lineTo(18, 45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff5b8"; ctx.fillRect(-42, 42, 84, 10);
    ctx.fillStyle = "#8d4826"; ctx.fillRect(-6, 49, 12, 52);
  } else if (ultimate.type === "spell" && ultimate.variant === "serum") {
    const grow = Math.min(1, progress / .5);
    const radius = 72 + grow * 350;
    ctx.translate(ultimate.x, ultimate.y);
    const sterileGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, radius);
    sterileGlow.addColorStop(0, colorAlpha("#effff9", .34)); sterileGlow.addColorStop(.55, colorAlpha("#72ffd0", .14)); sterileGlow.addColorStop(1, colorAlpha("#72ffd0", 0));
    ctx.fillStyle = sterileGlow; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
    for (let ring = 0; ring < 4; ring += 1) {
      ctx.save(); ctx.rotate((ring % 2 ? -1 : 1) * ambienceTime * (.55 + ring * .2));
      ctx.strokeStyle = colorAlpha(ring % 2 ? "#ffffff" : "#72ffd0", .8 - ring * .12); ctx.lineWidth = 2.5; ctx.setLineDash(ring % 2 ? [10, 8] : [3, 7]);
      ctx.beginPath(); ctx.arc(0, 0, radius * (.24 + ring * .23), 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    }
    ctx.fillStyle = colorAlpha("#effff9", .85); for (let i = 0; i < 8; i += 1) { const a = i / 8 * Math.PI * 2; const r = radius * .66; ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.fillRect(-3, -13, 6, 26); ctx.fillRect(-13, -3, 26, 6); ctx.restore(); }
  } else if (ultimate.type === "spell") {
    const grow = Math.min(1, progress / .5);
    const radius = 72 + grow * 350;
    ctx.translate(ultimate.x, ultimate.y);
    const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, radius);
    glow.addColorStop(0, colorAlpha("#efe0ff", .28)); glow.addColorStop(.55, colorAlpha("#ba67ff", .13)); glow.addColorStop(1, colorAlpha("#7c2fc7", 0));
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
    for (let ring = 0; ring < 3; ring += 1) {
      ctx.save(); ctx.rotate((ring % 2 ? -1 : 1) * ambienceTime * (.8 + ring * .3));
      ctx.strokeStyle = colorAlpha(ring === 1 ? "#ffffff" : "#d69cff", .72 - ring * .12);
      ctx.lineWidth = 2 + (ring === 1 ? 1 : 0);
      ctx.setLineDash(ring === 1 ? [14, 9] : [3, 12]);
      ctx.beginPath(); ctx.arc(0, 0, radius * (.32 + ring * .29), 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      const marks = 6 + ring * 2;
      for (let i = 0; i < marks; i += 1) {
        const angle = i / marks * Math.PI * 2;
        const r = radius * (.32 + ring * .29);
        ctx.save(); ctx.translate(Math.cos(angle) * r, Math.sin(angle) * r); ctx.rotate(angle);
        ctx.fillStyle = colorAlpha("#f3ddff", .78); ctx.fillRect(-5, -1.5, 10, 3); ctx.restore();
      }
      ctx.restore();
    }
    ctx.strokeStyle = colorAlpha("#eed8ff", .72); ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 6; i += 1) { const a = i * Math.PI * 4 / 6 - Math.PI / 2; const r = radius * .57; if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.stroke();
  } else if (ultimate.type === "airship" || ultimate.type === "swordrain") {
    if (ultimate.type === "airship" && ultimate.variant === "antibody") {
      const droneX = game.player.x - 270 + progress * 540;
      const droneY = game.player.y - 190 + Math.sin(progress * Math.PI) * -24;
      ctx.translate(droneX, droneY); ctx.shadowColor = "#72ffd0"; ctx.shadowBlur = 22;
      ctx.fillStyle = "#e9f7f4"; rr(-45, -15, 90, 30, 12); ctx.fill();
      ctx.strokeStyle = "#72d9c0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.stroke();
      ctx.fillStyle = "#233a38"; for (const x of [-61, 61]) { ctx.beginPath(); ctx.ellipse(x, 0, 22, 5, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#25bf9a"; ctx.fillRect(-4, -10, 8, 20); ctx.fillRect(-10, -4, 20, 8);
      ctx.fillStyle = "#bffff0"; for (let i = -2; i <= 2; i += 1) { ctx.beginPath(); ctx.arc(i * 13, 13, 3, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); ctx.save();
    } else if (ultimate.type === "airship") {
      const shipX = game.player.x - 310 + progress * 620;
      const shipY = game.player.y - 225 + Math.sin(progress * Math.PI) * -32;
      ctx.translate(shipX, shipY);
      ctx.shadowColor = "#72efff"; ctx.shadowBlur = 22;
      ctx.fillStyle = "#152d43";
      ctx.beginPath(); ctx.moveTo(86, 0); ctx.lineTo(24, -22); ctx.lineTo(-72, -14); ctx.lineTo(-98, 0); ctx.lineTo(-65, 15); ctx.lineTo(28, 19); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#5ddff3"; ctx.beginPath(); ctx.moveTo(30, -17); ctx.lineTo(-15, -38); ctx.lineTo(-48, -31); ctx.lineTo(-20, -8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#9af6ff"; for (let i = -2; i <= 2; i += 1) ctx.fillRect(i * 20 - 6, -4, 12, 5);
      ctx.fillStyle = "#ffb85a"; ctx.beginPath(); ctx.moveTo(-94, -7); ctx.lineTo(-126 - Math.random() * 12, 0); ctx.lineTo(-94, 7); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.save();
    }
    for (const strike of game.airstrikes) {
      if (strike.exploded) continue;
      const warning = .55 + Math.sin(ambienceTime * 18) * .25;
      const strikeColor = ultimate.variant === "antibody" ? "#72ffd0" : ultimate.type === "swordrain" ? "#b7ffce" : "#ff6d63";
      ctx.strokeStyle = colorAlpha(strikeColor, warning); ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(strike.x, strike.y, 40 - Math.max(0, strike.delay) * 12, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = colorAlpha(ultimate.variant === "antibody" ? "#eafff8" : ultimate.type === "swordrain" ? "#dffff0" : "#8ff7ff", .65); ctx.beginPath(); ctx.moveTo(strike.x, strike.y - 180); ctx.lineTo(strike.x, strike.y - 12); ctx.stroke();
      const dropY = strike.y - 22 - Math.max(0, strike.delay) * 170;
      ctx.fillStyle = ultimate.variant === "antibody" ? "#eafff8" : ultimate.type === "swordrain" ? "#dffff0" : "#ffda73";
      if (ultimate.type === "swordrain") { ctx.fillRect(strike.x - 2, dropY - 24, 4, 30); ctx.fillRect(strike.x - 8, dropY, 16, 3); }
      else if (ultimate.variant === "antibody") { rr(strike.x - 3, dropY - 17, 6, 23, 2); ctx.fill(); ctx.fillStyle = "#72ffd0"; ctx.fillRect(strike.x - 2, dropY - 11, 4, 8); ctx.fillStyle = "#ffffff"; ctx.fillRect(strike.x - 1, dropY + 5, 2, 8); }
      else { ctx.beginPath(); ctx.moveTo(strike.x, dropY); ctx.lineTo(strike.x - 5, dropY - 15); ctx.lineTo(strike.x + 5, dropY - 15); ctx.closePath(); ctx.fill(); }
    }
  }
  ctx.restore();
}

function drawAttackTimingAccent(player, eased) {
  if (eased < .08) return;
  const theme = getThemeCombatProfile();
  const classId = player.combatClass.id;
  const anchorX = classId === "melee" ? 47 : 60 + eased * 7;
  const brushSize = classId === "melee" ? 185 : classId === "ranger" ? 132 : 152;
  ctx.save(); ctx.translate(anchorX, 0);
  drawThemeAtlasCell(game.scene.id, brushSize * (.86 + eased * .16), (.1 + eased * .28) * (LOW_POWER_DEVICE ? .72 : 1), classId === "mage" ? ambienceTime * .08 : 0);
  ctx.globalCompositeOperation = game.performance.quality > .52 ? "lighter" : "source-over";
  ctx.strokeStyle = colorAlpha(theme.primary, .55 + eased * .4); ctx.fillStyle = colorAlpha(theme.secondary, .58 + eased * .3); ctx.lineWidth = 2;
  const r = 18 + eased * 10;
  if (theme.motif === "rubble") {
    for (let chip = 0; chip < 5; chip += 1) { ctx.save(); ctx.rotate((chip - 2) * .25); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 1.8, -3); ctx.lineTo(r * 1.15, 4); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (theme.motif === "frost") {
    for (let arm = 0; arm < 6; arm += 1) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r, 0); ctx.lineTo(r * .64, -r * .25); ctx.moveTo(r * .64, 0); ctx.lineTo(r * .82, r * .22); ctx.stroke(); }
  } else if (theme.motif === "helix") {
    for (const phase of [0, Math.PI]) { ctx.beginPath(); for (let step = -6; step <= 6; step += 1) { const x = step / 6 * r * 1.5; const y = Math.sin(step * .78 + phase + ambienceTime * 5) * r * .45; if (step === -6) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  } else if (theme.motif === "starlance") {
    ctx.beginPath(); ctx.moveTo(r * 2.1, 0); ctx.lineTo(-r * .5, -r * .48); ctx.lineTo(0, 0); ctx.lineTo(-r * .5, r * .48); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; for (const y of [-7, 0, 7]) { ctx.beginPath(); ctx.moveTo(-r * 2, y); ctx.lineTo(r * 1.55, y * .2); ctx.stroke(); }
  } else if (theme.motif === "magma") {
    ctx.beginPath(); ctx.moveTo(r * 1.7, 0); ctx.quadraticCurveTo(r * .25, -r * 1.15, -r * 1.4, -r * .28); ctx.quadraticCurveTo(-r * .35, 0, -r * 1.4, r * .58); ctx.quadraticCurveTo(r * .35, r, r * 1.7, 0); ctx.fill();
  } else if (theme.motif === "gravity") {
    for (let ring = 0; ring < 3; ring += 1) { ctx.save(); ctx.rotate(ambienceTime * (ring % 2 ? -.9 : 1.1) + ring); ctx.beginPath(); ctx.ellipse(0, 0, r + ring * 8, r * (.25 + ring * .06), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  } else {
    ctx.strokeStyle = colorAlpha(theme.secondary, .9); ctx.lineCap = "round"; ctx.lineWidth = 5 + eased * 3;
    ctx.beginPath(); ctx.moveTo(-r * 1.4, r * .62); ctx.quadraticCurveTo(0, -r * 1.4, r * 2.2, -r * .22); ctx.stroke();
    ctx.strokeStyle = colorAlpha(theme.primary, .86); ctx.lineWidth = 1.4;
    for (const y of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(-r * 1.3, y); ctx.lineTo(r * 1.9, y * .38); ctx.stroke(); }
  }
  ctx.restore();
}

function drawClassAttackAnimation(player, attack) {
  if (attack <= 0) return;
  const eased = Math.sin(Math.min(1, attack) * Math.PI);
  const color = player.combatClass.color;
  const fx = player.combatClass.fx;
  ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(player.aimAngle);
  if (game.scene.endless) {
    if (player.combatClass.id === "ranger") {
      const slash = ctx.createLinearGradient(18, 0, 132, 0);
      slash.addColorStop(0, colorAlpha("#eafff3", .9));
      slash.addColorStop(.48, colorAlpha(color, .72));
      slash.addColorStop(1, colorAlpha(color, 0));
      ctx.strokeStyle = slash; ctx.lineWidth = 12; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(5, 0, 72 + eased * 10, -1.02, .77); ctx.stroke();
      ctx.strokeStyle = colorAlpha("#ffffff", .72 + eased * .2); ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(5, 0, 79 + eased * 14, -.93, .64); ctx.stroke();
      for (let i = 0; i < 4; i += 1) {
        const offset = 51 + i * 18 + eased * 8;
        ctx.save(); ctx.translate(offset, (i - 1.5) * 4); ctx.rotate(.04 * (i - 1.5));
        ctx.fillStyle = colorAlpha(color, .72 - i * .11); ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-8, -3); ctx.lineTo(-3, 0); ctx.lineTo(-8, 3); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    } else if (player.combatClass.id === "melee") {
      ctx.strokeStyle = colorAlpha(color, .3 + eased * .65); ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(0, 0, 48 + eased * 34, -.92, .92); ctx.stroke();
      ctx.strokeStyle = colorAlpha("#fff3bf", .82); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 58 + eased * 38, -.8, .72); ctx.stroke();
    } else {
      ctx.strokeStyle = colorAlpha(color, .3 + eased * .65); ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 45 + eased * 42, -.9, .9); ctx.stroke();
      ctx.save(); ctx.translate(48 + eased * 9, 0); ctx.rotate(ambienceTime * 3.5);
      ctx.strokeStyle = colorAlpha("#eaffee", .75); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 15 + eased * 7, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 5; i += 1) { const a = i / 5 * Math.PI * 2; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(Math.cos(a) * 19, Math.sin(a) * 19, 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  } else if (game.scene.id === "orbit") {
    if (player.combatClass.id === "melee") {
      ctx.strokeStyle = colorAlpha("#dffbff", .18 + eased * .32); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 88 + eased * 34, 46 + eased * 16, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (player.combatClass.id === "ranger") {
      ctx.strokeStyle = colorAlpha(color, .46); ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(148, 0); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(42, 0); ctx.lineTo(168, 0); ctx.stroke();
    } else {
      for (let i = 0; i < 5; i += 1) { const a = i / 5 * Math.PI * 2 + ambienceTime * 2; ctx.save(); ctx.translate(48 + Math.cos(a) * 27, Math.sin(a) * 27); ctx.rotate(a); ctx.fillStyle = colorAlpha(color, .85); ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -4); ctx.lineTo(-3, 0); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.strokeStyle = colorAlpha(color, .65); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(48, 0, 31 + eased * 8, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (game.scene.id === "hospital") {
    const actionX = 51 + eased * 12;
    if (player.combatClass.id === "melee") {
      ctx.strokeStyle = colorAlpha("#eafff8", .35 + eased * .6); ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(7, 0, 58 + eased * 19, -.93, .93); ctx.stroke();
      ctx.strokeStyle = colorAlpha(color, .72); ctx.lineWidth = 2;
      for (const offset of [-19, -7, 7, 19]) { ctx.beginPath(); ctx.moveTo(27 + eased * 18, offset); ctx.lineTo(92 + eased * 26, offset * 1.35); ctx.stroke(); }
    } else if (player.combatClass.id === "ranger") {
      ctx.strokeStyle = colorAlpha(color, .38 + eased * .6); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(103 + eased * 20, 0); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(38, 0); ctx.lineTo(124 + eased * 14, 0); ctx.stroke();
      for (let i = 0; i < 3; i += 1) { ctx.strokeStyle = colorAlpha(color, .8 - i * .2); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(actionX + i * 18, 0, 8 + eased * 7 + i * 3, 0, Math.PI * 2); ctx.stroke(); }
    } else {
      ctx.save(); ctx.translate(actionX, 0); ctx.rotate(ambienceTime * 4.2);
      ctx.strokeStyle = colorAlpha(color, .9); ctx.lineWidth = 2; ctx.setLineDash([7, 4]); ctx.beginPath(); ctx.arc(0, 0, 22 + eased * 10, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.rotate(-ambienceTime * 7.4); ctx.strokeStyle = "#effff9"; ctx.beginPath(); ctx.arc(0, 0, 11 + eased * 5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = color; ctx.fillRect(-3, -16, 6, 32); ctx.fillRect(-16, -3, 32, 6); ctx.restore();
      ctx.strokeStyle = colorAlpha(color, .7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, -18); ctx.quadraticCurveTo(28, -31 - eased * 8, 43, -8); ctx.stroke();
    }
  } else if (["city", "snow", "mars", "moon"].includes(game.scene.id)) {
    drawSurfaceThemeAttack(player, eased);
  } else if (player.combatClass.id === "mage") {
    const castX = 54 + eased * 9;
    ctx.shadowColor = color; ctx.shadowBlur = 20;
    ctx.strokeStyle = colorAlpha(color, .45 + eased * .5); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(castX, 0, 19 + eased * 11, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.translate(castX, 0); ctx.rotate(ambienceTime * 4.5);
    ctx.strokeStyle = colorAlpha(color, .82); ctx.lineWidth = 2;
    const sides = fx === "drone" ? 4 : fx === "plasma" ? 8 : 6;
    ctx.beginPath(); for (let i = 0; i <= sides; i += 1) { const a = i * Math.PI * 2 / sides; if (i === 0) ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16); else ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); } ctx.stroke();
    for (let i = 0; i < sides; i += 1) { const a = i / sides * Math.PI * 2; ctx.fillStyle = "#f5faff"; ctx.beginPath(); ctx.arc(Math.cos(a) * 24, Math.sin(a) * 24, 2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = colorAlpha(color, .9); ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(4, -10); ctx.quadraticCurveTo(21, -24 - eased * 11, 40, -6); ctx.stroke();
  } else if (player.combatClass.id === "melee") {
    ctx.strokeStyle = colorAlpha(color, .22 + eased * .7); ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(5, 0, 65 + eased * 9, -1.05, .95); ctx.stroke();
    ctx.strokeStyle = colorAlpha("#ffffff", eased * .8); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(5, 0, 70, -.92, .72); ctx.stroke();
    for (let i = 0; i < 4; i += 1) { const x = 38 + i * 13; ctx.fillStyle = colorAlpha(color, .55 - i * .1); ctx.fillRect(x, -2 - i, 9, 4 + i * 2); }
  } else {
    const recoil = eased * 11;
    ctx.strokeStyle = colorAlpha(color, .35 + eased * .6); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(36 - recoil, 0); ctx.lineTo(96 + eased * 24, 0); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(42, 0); ctx.lineTo(122 + eased * 20, 0); ctx.stroke();
    ctx.fillStyle = "#e8ffff";
    for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.arc(44 + i * 8 + Math.sin(i * 9) * 3, Math.sin(i * 4.3) * 8, 1.7 + i * .18, 0, Math.PI * 2); ctx.fill(); }
  }
  drawEvolvedClassAttackSignature(player, eased);
  drawAttackTimingAccent(player, eased);
  ctx.restore();
}

function drawEvolvedClassAttackSignature(player, eased) {
  const evolution = getProjectileEvolutionState(player);
  const profile = getActiveEvolutionSignatureProfile(game.scene.id, player.combatClass.id, player);
  if (!profile || evolution.tier <= 0) return;
  game.evolutionSignatureRenders.attack = profile.id;
  const tier = evolution.tier;
  const strength = .34 + tier * .18;
  const radius = (player.combatClass.id === "melee" ? 60 : 25) + tier * 7 + eased * 11;
  const originX = player.combatClass.id === "melee" ? 8 : 54 + eased * 8;
  ctx.save(); ctx.translate(originX, 0);
  ctx.globalCompositeOperation = game.performance.quality > .58 ? "lighter" : "source-over";
  ctx.globalAlpha = Math.min(1, strength + eased * .22);
  ctx.strokeStyle = profile.color; ctx.fillStyle = colorAlpha(profile.color, .78); ctx.lineWidth = 1.4 + tier * .65;
  const spin = ambienceTime * (profile.id === "swarmGate" ? 4.2 : 1.8);

  if (profile.derivedStyle) {
    const derivedRadius = profile.derivedStyle === "bladeWave" ? radius * 1.08 : profile.derivedStyle === "assassin" ? radius * 1.12 : radius;
    drawDerivedEvolutionGlyph(profile.derivedStyle, profile.motif, derivedRadius, spin + eased * 2, profile.color, "attack");
  } else if (profile.id === "railLance" || profile.id === "starRail") {
    const rails = LOW_POWER_DEVICE ? 2 : 3;
    for (let rail = 0; rail < rails; rail += 1) { const y = (rail - (rails - 1) / 2) * 10; ctx.beginPath(); ctx.moveTo(-radius * .55, y); ctx.lineTo(radius * 2.15, y * .22); ctx.stroke(); }
    ctx.save(); ctx.translate(radius * .75, 0); ctx.rotate(Math.PI / 4); ctx.strokeRect(-radius * .24, -radius * .24, radius * .48, radius * .48); ctx.restore();
  } else if (profile.id === "auroraSpear") {
    const spears = LOW_POWER_DEVICE ? 3 : 3 + tier;
    for (let spear = 0; spear < spears; spear += 1) { const y = (spear - (spears - 1) / 2) * 8; ctx.save(); ctx.translate(radius * .45, y); ctx.beginPath(); ctx.moveTo(radius * 1.5, 0); ctx.lineTo(-radius * .32, -5); ctx.lineTo(-radius * .1, 0); ctx.lineTo(-radius * .32, 5); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (profile.id === "antibodyHelix") {
    for (const phase of [0, Math.PI]) { ctx.beginPath(); for (let step = -7; step <= 7; step += 1) { const x = step / 7 * radius * 1.65; const y = Math.sin(step * .72 + phase + spin * 2) * radius * .28; if (step === -7) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  } else if (profile.id === "tungstenComet") {
    ctx.beginPath(); ctx.moveTo(radius * 2.05, 0); ctx.lineTo(-radius * .2, -radius * .42); ctx.lineTo(radius * .15, 0); ctx.lineTo(-radius * .2, radius * .42); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fff4c8"; for (const y of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(-radius, y * 1.4); ctx.stroke(); }
  } else if (profile.id === "vacuumPulse") {
    for (let ring = 0; ring < Math.min(4, tier + 1); ring += 1) { ctx.beginPath(); ctx.ellipse(radius * (.15 + ring * .35), 0, radius * (.55 + ring * .18), radius * (.2 + ring * .05), 0, 0, Math.PI * 2); ctx.stroke(); }
  } else if (profile.id === "flyingRainbow") {
    ctx.lineWidth = 3 + tier; ctx.beginPath(); ctx.arc(0, 0, radius * 1.35, -.92, .92); ctx.stroke(); ctx.strokeStyle = "#f3fff8"; ctx.lineWidth = 1.3;
    for (const y of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(radius * .1, y); ctx.lineTo(radius * 1.8, y * 1.7); ctx.stroke(); }
  } else if (profile.id === "powerSaw") {
    for (let ring = 0; ring < Math.min(3, tier); ring += 1) { ctx.setLineDash([7 + ring * 2, 4]); ctx.beginPath(); ctx.arc(0, 0, radius + ring * 8, -.95, .86); ctx.stroke(); } ctx.setLineDash([]);
  } else if (profile.id === "glacierFracture") {
    const shards = LOW_POWER_DEVICE ? 4 : 5 + tier;
    for (let index = 0; index < shards; index += 1) { const angle = -.86 + index / Math.max(1, shards - 1) * 1.72; ctx.save(); ctx.rotate(angle); ctx.translate(radius, 0); ctx.beginPath(); ctx.moveTo(11 + tier * 2, 0); ctx.lineTo(-6, -4); ctx.lineTo(-3, 6); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (profile.id === "sterileBreach") {
    ctx.beginPath(); for (let side = 0; side <= 6; side += 1) { const angle = side / 6 * Math.PI * 2; if (!side) ctx.moveTo(Math.cos(angle) * radius * .72, Math.sin(angle) * radius * .72); else ctx.lineTo(Math.cos(angle) * radius * .72, Math.sin(angle) * radius * .72); } ctx.stroke();
    ctx.fillRect(radius * .05, -radius * .36, radius * .16, radius * .72); ctx.fillRect(-radius * .21, -radius * .1, radius * .68, radius * .2);
  } else if (profile.id === "orbitalTide") {
    for (let ring = 0; ring < Math.min(3, tier); ring += 1) { ctx.save(); ctx.rotate(spin + ring * 1.04); ctx.beginPath(); ctx.ellipse(0, 0, radius + ring * 9, radius * (.28 + ring * .06), 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = ring % 2 ? "#ffffff" : profile.color; ctx.beginPath(); ctx.arc(radius + ring * 9, 0, 3 + ring, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  } else if (profile.id === "magmaRift") {
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(radius * 1.2, -radius * .6); ctx.lineTo(radius * .74, 0); ctx.lineTo(radius * 1.2, radius * .6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffe19a"; for (const offset of [-.34, 0, .34]) { ctx.beginPath(); ctx.moveTo(radius * .28, offset * radius); ctx.lineTo(radius * .58, offset * radius * .35); ctx.lineTo(radius * .92, offset * radius * .7); ctx.stroke(); }
  } else if (profile.id === "gravityTide") {
    for (let ring = 0; ring < Math.min(3, tier); ring += 1) { ctx.save(); ctx.rotate(spin * (ring % 2 ? -1 : 1) + ring * .8); ctx.beginPath(); ctx.ellipse(0, 0, radius + ring * 9, radius * (.22 + ring * .05), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  } else if (profile.id === "swordDomain") {
    ctx.lineWidth = 4 + tier; ctx.beginPath(); ctx.arc(0, 0, radius, -.98, .84); ctx.stroke(); ctx.strokeStyle = "#fff6c8"; ctx.lineWidth = 1.4;
    for (let blade = 0; blade < Math.min(5, 2 + tier); blade += 1) { const y = (blade - (1 + tier) / 2) * 9; ctx.beginPath(); ctx.moveTo(radius * .28, y); ctx.lineTo(radius * 1.18, y * 1.65); ctx.stroke(); }
  } else if (profile.id === "teslaCrown") {
    const branches = LOW_POWER_DEVICE ? 3 : 3 + tier;
    for (let branch = 0; branch < branches; branch += 1) { const y = (branch - (branches - 1) / 2) * 8; ctx.beginPath(); ctx.moveTo(-radius * .45, y); ctx.lineTo(-radius * .08, y - 7); ctx.lineTo(radius * .18, y + 5); ctx.lineTo(radius * .72, y - 4); ctx.stroke(); }
  } else if (profile.id === "zeroMandala") {
    ctx.rotate(spin); for (let arm = 0; arm < 6; arm += 1) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(radius, 0); ctx.moveTo(radius * .58, 0); ctx.lineTo(radius * .8, -radius * .2); ctx.moveTo(radius * .58, 0); ctx.lineTo(radius * .8, radius * .2); ctx.stroke(); }
  } else if (profile.id === "lysisCross") {
    ctx.rotate(spin * .35); ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke(); ctx.fillRect(-radius * .13, -radius * .72, radius * .26, radius * 1.44); ctx.fillRect(-radius * .72, -radius * .13, radius * 1.44, radius * .26);
  } else if (profile.id === "swarmGate") {
    ctx.rotate(spin); ctx.beginPath(); for (let side = 0; side <= 6; side += 1) { const angle = side / 6 * Math.PI * 2; if (!side) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius); else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius); } ctx.stroke();
    const nodes = LOW_POWER_DEVICE ? 3 : 3 + tier; for (let node = 0; node < nodes; node += 1) { const angle = node / nodes * Math.PI * 2; ctx.save(); ctx.translate(Math.cos(angle) * radius, Math.sin(angle) * radius); ctx.rotate(angle); ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, -3); ctx.lineTo(-2, 0); ctx.lineTo(-5, 3); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (profile.id === "coronaBloom") {
    ctx.rotate(spin); ctx.beginPath(); ctx.arc(0, 0, radius * .38, 0, Math.PI * 2); ctx.stroke(); const rays = LOW_POWER_DEVICE ? 6 : 6 + tier * 2; for (let ray = 0; ray < rays; ray += 1) { ctx.rotate(Math.PI * 2 / rays); ctx.fillRect(radius * .42, -1.5, radius * .62, 3); }
  } else if (profile.id === "lensCollapse") {
    for (let ring = 0; ring < Math.min(3, tier); ring += 1) { ctx.save(); ctx.rotate(spin * (ring % 2 ? -1 : 1) + ring * Math.PI / 3); ctx.beginPath(); ctx.ellipse(0, 0, radius + ring * 5, radius * .3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  } else if (profile.id === "starSeal") {
    ctx.rotate(spin * .45); ctx.beginPath(); for (let point = 0; point <= 6; point += 1) { const angle = point * Math.PI * 4 / 6 - Math.PI / 2; if (!point) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius); else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius); } ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, radius * .48, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawSurfaceThemeAttack(player, eased) {
  const sceneId = game.scene.id;
  const classId = player.combatClass.id;
  const color = player.combatClass.color;
  ctx.lineCap = "round";
  ctx.shadowColor = color;
  ctx.shadowBlur = 9 + eased * 12;

  if (sceneId === "snow") {
    if (classId === "melee") {
      ctx.strokeStyle = colorAlpha("#eaffff", .3 + eased * .7); ctx.lineWidth = 13;
      ctx.beginPath(); ctx.arc(4, 0, 61 + eased * 10, -1.08, .93); ctx.stroke();
      for (let i = 0; i < 8; i += 1) { const a = -.85 + i * .23; const radius = 68 + eased * 7; ctx.save(); ctx.translate(Math.cos(a) * radius, Math.sin(a) * radius); ctx.rotate(a); ctx.fillStyle = i % 2 ? "#9ee8ff" : "#ffffff"; ctx.beginPath(); ctx.moveTo(8 + i % 3, 0); ctx.lineTo(-4, -2.5); ctx.lineTo(-3, 3); ctx.closePath(); ctx.fill(); ctx.restore(); }
    } else if (classId === "ranger") {
      ctx.strokeStyle = colorAlpha("#9be9ff", .42 + eased * .5); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(126 + eased * 24, 0); ctx.stroke();
      ctx.fillStyle = "#f8ffff"; for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(53 + i * 21, 0); ctx.lineTo(40 + i * 21, -5); ctx.lineTo(40 + i * 21, 5); ctx.closePath(); ctx.fill(); }
    } else {
      ctx.save(); ctx.translate(55 + eased * 8, 0); ctx.rotate(ambienceTime * 2.1);
      ctx.strokeStyle = colorAlpha("#dffbff", .8); ctx.lineWidth = 2;
      for (let arm = 0; arm < 6; arm += 1) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(25 + eased * 9, 0); ctx.lineTo(19 + eased * 7, -6); ctx.moveTo(19 + eased * 7, 0); ctx.lineTo(24 + eased * 8, 6); ctx.stroke(); }
      ctx.restore();
    }
    return;
  }

  if (sceneId === "mars") {
    if (classId === "melee") {
      const flame = ctx.createLinearGradient(15, 0, 112, 0); flame.addColorStop(0, colorAlpha("#ffd06a", .8)); flame.addColorStop(.45, colorAlpha("#ff683c", .65)); flame.addColorStop(1, "rgba(255,55,20,0)");
      ctx.fillStyle = flame; ctx.beginPath(); ctx.moveTo(17, -9); ctx.quadraticCurveTo(68, -42 - eased * 12, 119, -17); ctx.lineTo(134, 0); ctx.lineTo(119, 17); ctx.quadraticCurveTo(68, 42 + eased * 12, 17, 9); ctx.closePath(); ctx.fill();
    } else if (classId === "ranger") {
      ctx.strokeStyle = colorAlpha("#ffac5d", .5); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(35, 0); ctx.lineTo(139, 0); ctx.stroke();
      ctx.strokeStyle = "#fff0c5"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(38, 0); ctx.lineTo(168 + eased * 16, 0); ctx.stroke();
      ctx.fillStyle = "#ff6b42"; for (let i = 0; i < 5; i += 1) ctx.fillRect(45 + i * 18, (i % 2 ? -1 : 1) * (5 + eased * 4), 10, 2);
    } else {
      ctx.save(); ctx.translate(57 + eased * 8, 0);
      ctx.fillStyle = colorAlpha("#ff7a45", .18 + eased * .35); ctx.beginPath(); ctx.arc(0, 0, 29 + eased * 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffd88f"; ctx.lineWidth = 2.5; for (let ring = 0; ring < 3; ring += 1) { ctx.beginPath(); ctx.ellipse(0, 0, 17 + ring * 9, 7 + ring * 4, ambienceTime * (ring % 2 ? -.8 : .7), 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    }
    return;
  }

  if (sceneId === "moon") {
    if (classId === "melee") {
      ctx.strokeStyle = colorAlpha("#d8d7ff", .35 + eased * .55); ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(4, 0, 60 + eased * 13, -1.02, .92); ctx.stroke();
      ctx.strokeStyle = "#94f4ff"; ctx.lineWidth = 2; for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(8, 0, 48 + i * 13 + eased * 5, -.82, .7); ctx.stroke(); }
    } else if (classId === "ranger") {
      for (let lane = -1; lane <= 1; lane += 1) { ctx.strokeStyle = lane ? colorAlpha("#9ef5ff", .48) : "#ffffff"; ctx.lineWidth = lane ? 3 : 1.7; ctx.beginPath(); ctx.moveTo(36, lane * 7); ctx.lineTo(145 + eased * 24, lane * 3); ctx.stroke(); }
    } else {
      ctx.save(); ctx.translate(57 + eased * 8, 0);
      ctx.strokeStyle = colorAlpha("#c4bfff", .75); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 31 + eased * 10, 13 + eased * 5, ambienceTime, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 13 + eased * 5, 31 + eased * 10, -ambienceTime * .7, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#efffff"; ctx.beginPath(); ctx.arc(0, 0, 7 + eased * 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  if (classId === "melee") {
    ctx.strokeStyle = colorAlpha("#ffdf74", .25 + eased * .72); ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(4, 0, 65 + eased * 9, -1.04, .93); ctx.stroke();
    ctx.fillStyle = colorAlpha("#ff923d", .75); for (let i = 0; i < 5; i += 1) ctx.fillRect(43 + i * 12, -3 + Math.sin(i * 3) * 8, 9, 5);
  } else if (classId === "ranger") {
    ctx.strokeStyle = colorAlpha("#ffdf8c", .5); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(31, 0); ctx.lineTo(138 + eased * 22, 0); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(38, 0); ctx.lineTo(174, 0); ctx.stroke();
    ctx.fillStyle = "#ffd057"; ctx.beginPath(); ctx.moveTo(35, 0); ctx.lineTo(21, -9); ctx.lineTo(21, 9); ctx.closePath(); ctx.fill();
  } else {
    ctx.save(); ctx.translate(54 + eased * 10, 0); ctx.rotate(ambienceTime * 2.8);
    ctx.strokeStyle = colorAlpha("#83eaff", .82); ctx.lineWidth = 2.2; ctx.beginPath(); for (let i = 0; i <= 6; i += 1) { const a = i * Math.PI / 3; const radius = i % 2 ? 18 : 29 + eased * 7; if (!i) ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius); else ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius); } ctx.closePath(); ctx.stroke();
    ctx.fillStyle = "#f5ffff"; for (let i = 0; i < 4; i += 1) { const a = i * Math.PI / 2; ctx.beginPath(); ctx.arc(Math.cos(a) * 24, Math.sin(a) * 24, 3, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
  }
}

function drawSceneHeroOverlay(sceneId, color) {
  ctx.save();
  if (sceneId === "snow") {
    ctx.strokeStyle = "rgba(231,250,255,.88)"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -31, 20, Math.PI * .92, Math.PI * 2.08); ctx.stroke();
    ctx.fillStyle = "#88cde0"; ctx.fillRect(-22, -13, 42, 7);
    ctx.fillStyle = "#d9f5fa"; ctx.beginPath(); ctx.moveTo(15, -9); ctx.lineTo(29, 13); ctx.lineTo(18, 17); ctx.closePath(); ctx.fill();
  } else if (sceneId === "hospital") {
    ctx.fillStyle = "rgba(224,248,241,.9)";
    ctx.beginPath(); ctx.moveTo(-21, -12); ctx.lineTo(-29, 43); ctx.lineTo(29, 43); ctx.lineTo(20, -12); ctx.lineTo(0, 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#31c99b"; ctx.fillRect(10, 7, 4, 15); ctx.fillRect(4, 12, 16, 4);
    ctx.strokeStyle = "#5a8f83"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-11, 7, 7, 0, Math.PI * 2); ctx.stroke();
  } else if (sceneId === "orbit") {
    ctx.fillStyle = "rgba(105,224,247,.18)"; ctx.strokeStyle = "rgba(155,244,255,.82)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -31, 25, 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(36,82,112,.78)"; ctx.beginPath(); ctx.ellipse(0, -34, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#506c91"; ctx.fillRect(-31, 0, 9, 25); ctx.fillRect(22, 0, 9, 25);
  } else if (sceneId === "mars") {
    ctx.fillStyle = "rgba(131,59,39,.84)"; ctx.beginPath(); ctx.moveTo(-24, -7); ctx.lineTo(-34, 47); ctx.lineTo(-8, 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,188,103,.65)"; ctx.fillRect(-18, -37, 36, 7);
    ctx.fillStyle = "#43251e"; ctx.beginPath(); ctx.roundRect(-11, -27, 22, 12, 5); ctx.fill();
    ctx.strokeStyle = colorAlpha(color, .7); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -21, 7, 0, Math.PI * 2); ctx.stroke();
  } else if (sceneId === "moon") {
    ctx.fillStyle = "rgba(224,229,255,.1)"; ctx.strokeStyle = "rgba(223,227,255,.78)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -31, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(82,80,117,.68)"; ctx.beginPath(); ctx.ellipse(0, -33, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d9d6ff"; ctx.beginPath(); ctx.moveTo(17, -49); ctx.lineTo(26, -65); ctx.stroke();
    ctx.fillStyle = "#b5f7ff"; ctx.beginPath(); ctx.arc(27, -67, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawCultivationAvatar(player, attack, facing) {
  const cast = Math.sin(attack * Math.PI);
  const realmTier = Math.floor((player.level - 1) / 3);
  const visualTier = Math.min(14, 1 + Math.floor(Math.sqrt(realmTier + 1) * 2));
  ctx.save();
  for (let ring = 0; ring < Math.min(5, 1 + Math.floor(visualTier / 3)); ring += 1) {
    ctx.strokeStyle = colorAlpha(player.weapon.color, .38 - ring * .045); ctx.lineWidth = 1.4 + ring * .22;
    ctx.setLineDash(ring % 2 ? [7, 6] : []);
    ctx.beginPath(); ctx.ellipse(0, 29, 34 + ring * 11, 10 + ring * 4, ambienceTime * ((ring % 2 ? -1 : 1) * (.2 + ring * .05)), 0, Math.PI * 2); ctx.stroke();
  }
  ctx.setLineDash([]);
  const sprite = getHeroSprite("cultivation", player.combatClass.id);
  let spriteRendered = false;
  if (isAssetRenderable(sprite)) {
    const moving = Math.hypot(game.move.x, game.move.y) > .05 || movementKeys.size > 0;
    spriteRendered = drawAnimatedHeroSprite(
      sprite,
      0,
      sprite.naturalWidth,
      92,
      124,
      moving,
      Math.sin(player.walkPhase),
      attack,
      player.combatClass.id,
      "cultivation",
    );
  }
  if (!spriteRendered) drawFallbackPlayerAvatar(player, Math.hypot(game.move.x, game.move.y) > .05 || movementKeys.size > 0, Math.sin(player.walkPhase), attack, "cultivation");
  const bladeCount = Math.min(12, player.swordCount);
  for (let i = 0; i < bladeCount; i += 1) {
    const angle = ambienceTime * (.72 + visualTier * .018) + i / bladeCount * Math.PI * 2;
    const radius = 54 + Math.min(34, visualTier * 2.4) + Math.sin(ambienceTime * 3 + i) * 4;
    ctx.save(); ctx.translate(Math.cos(angle) * radius, Math.sin(angle) * radius * .42 - 18); ctx.rotate(angle + Math.PI / 2);
    ctx.shadowColor = player.weapon.color; ctx.shadowBlur = 16;
    ctx.fillStyle = colorAlpha(player.weapon.color, .24); ctx.fillRect(-4, -18, 8, 34);
    ctx.fillStyle = "#f4fff7"; ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(3.2, 9); ctx.lineTo(0, 14); ctx.lineTo(-3.2, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#d8ae61"; ctx.fillRect(-7, 9, 14, 2.5); ctx.fillStyle = "#6f4e2e"; ctx.fillRect(-1.5, 11, 3, 8);
    ctx.strokeStyle = colorAlpha(player.weapon.color, .52); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, 31 + cast * 9); ctx.stroke(); ctx.restore();
  }
  if (cast > .08 && player.combatClass.id === "mage") {
    ctx.save(); ctx.translate(player.combatClass.id === "mage" ? 43 : 36, -18); ctx.rotate(ambienceTime * 4);
    ctx.strokeStyle = colorAlpha(player.weapon.color, .88); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 17 + cast * 10, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i += 1) { const a = i / 6 * Math.PI * 2; ctx.fillStyle = "#eaffee"; ctx.beginPath(); ctx.arc(Math.cos(a) * (20 + cast * 7), Math.sin(a) * (20 + cast * 7), 2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
  return spriteRendered;
}

function drawCultivatorSwordArm(player, attack, cast) {
  const active = attack > 0;
  const phase = active ? 1 - Math.min(1, attack) : 0;
  const smooth = phase * phase * (3 - 2 * phase);
  const hand = {
    x: active ? 11 + smooth * 22 : 18,
    y: active ? -29 - Math.sin(smooth * Math.PI) * 13 + smooth * 10 : -25,
  };
  const bladeAngle = active ? -1.34 + smooth * 2.18 : -.56;
  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.fillStyle = "#24463c"; ctx.beginPath(); ctx.arc(hand.x - 3, hand.y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#edc7a2"; ctx.beginPath(); ctx.arc(hand.x, hand.y, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.translate(hand.x, hand.y); ctx.rotate(bladeAngle);
  ctx.fillStyle = "#6d4a25"; rr(-8, -3, 19, 6, 2); ctx.fill();
  ctx.fillStyle = "#d8ad5e"; ctx.fillRect(7, -8, 4, 16);
  const swordGlow = ctx.createLinearGradient(10, 0, 77, 0);
  swordGlow.addColorStop(0, "#ffffff"); swordGlow.addColorStop(.55, player.weapon.color); swordGlow.addColorStop(1, "rgba(169,255,224,.2)");
  ctx.fillStyle = swordGlow; ctx.shadowColor = player.weapon.color; ctx.shadowBlur = 9 + cast * 14;
  ctx.beginPath(); ctx.moveTo(10, -3.8); ctx.lineTo(70, -2); ctx.lineTo(84, 0); ctx.lineTo(70, 2.7); ctx.lineTo(10, 3.8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = colorAlpha("#ffffff", .9); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(14, -1.5); ctx.lineTo(72, -.7); ctx.stroke();
  ctx.restore();
}

function drawMeleeWeaponAction(sceneId, attack, color) {
  const active = attack > 0;
  const phase = active ? 1 - Math.min(1, attack) : 0;
  const smooth = phase * phase * (3 - 2 * phase);
  const pushStyle = ["hospital", "moon", "cultivation"].includes(sceneId);
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (pushStyle) {
    const push = active ? Math.sin(Math.min(1, phase) * Math.PI * .82) : 0;
    const shieldX = 29 + push * 25;
    const armor = sceneId === "hospital" ? "#d9f4eb" : sceneId === "moon" ? "#d9dcf3" : "#e8d8a4";
    ctx.fillStyle = colorAlpha(armor, .95);
    for (const yOffset of [-10, 10]) { ctx.beginPath(); ctx.arc(shieldX - 8, -4 + yOffset, 5.5, 0, Math.PI * 2); ctx.fill(); }
    const shieldGradient = ctx.createLinearGradient(shieldX - 9, -35, shieldX + 15, 27);
    shieldGradient.addColorStop(0, colorAlpha("#ffffff", .92));
    shieldGradient.addColorStop(.38, colorAlpha(color, .82));
    shieldGradient.addColorStop(1, colorAlpha(sceneId === "hospital" ? "#145f55" : sceneId === "moon" ? "#39385f" : "#70582d", .9));
    ctx.fillStyle = shieldGradient; ctx.strokeStyle = colorAlpha("#ffffff", .78); ctx.lineWidth = 2.2; ctx.shadowColor = color; ctx.shadowBlur = 9 + push * 15;
    ctx.beginPath(); ctx.moveTo(shieldX - 7, -37); ctx.quadraticCurveTo(shieldX + 20, -30, shieldX + 20, -4); ctx.quadraticCurveTo(shieldX + 17, 25, shieldX - 7, 33); ctx.quadraticCurveTo(shieldX - 17, -2, shieldX - 7, -37); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = colorAlpha("#ffffff", .42); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(shieldX - 3, -27); ctx.lineTo(shieldX + 9, 20); ctx.stroke();
    if (sceneId === "hospital") { ctx.fillStyle = "#effff9"; ctx.fillRect(shieldX + 2, -13, 5, 21); ctx.fillRect(shieldX - 6, -5, 21, 5); }
    else if (sceneId === "moon") { ctx.strokeStyle = "#a9f6ff"; ctx.beginPath(); ctx.arc(shieldX + 3, -3, 11 + push * 4, 0, Math.PI * 2); ctx.stroke(); }
    else { ctx.strokeStyle = "#fff0a8"; ctx.beginPath(); ctx.arc(shieldX + 3, -3, 13 + push * 6, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
    return;
  }

  const hand = { x: active ? 12 + smooth * 21 : 19, y: active ? -23 - Math.sin(smooth * Math.PI) * 12 + smooth * 8 : -20 };
  const weaponAngle = active ? -1.38 + smooth * 2.24 : -.58;
  ctx.fillStyle = sceneId === "snow" ? "#d8eff4" : sceneId === "mars" ? "#714032" : "#4a5560"; ctx.beginPath(); ctx.arc(hand.x - 3, hand.y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d7a982"; ctx.beginPath(); ctx.arc(hand.x, hand.y, 4, 0, Math.PI * 2); ctx.fill();
  ctx.translate(hand.x, hand.y); ctx.rotate(weaponAngle);
  ctx.fillStyle = "#252b2c"; rr(-8, -3, 21, 6, 2); ctx.fill();
  ctx.fillStyle = sceneId === "mars" ? "#ffc06d" : sceneId === "snow" ? "#e8ffff" : "#e9f4f5"; ctx.fillRect(8, -7, 4, 14);
  const blade = ctx.createLinearGradient(11, 0, 74, 0);
  if (sceneId === "mars") { blade.addColorStop(0, "#fff2b0");blade.addColorStop(.55, "#ff7045");blade.addColorStop(1, "rgba(255,55,25,.15)"); }
  else if (sceneId === "snow") { blade.addColorStop(0, "#ffffff");blade.addColorStop(.55, "#8eeaff");blade.addColorStop(1, "rgba(130,230,255,.15)"); }
  else { blade.addColorStop(0, "#ffffff");blade.addColorStop(.52, color);blade.addColorStop(1, colorAlpha(color, .12)); }
  ctx.fillStyle = blade; ctx.shadowColor = color; ctx.shadowBlur = 8 + (active ? 12 : 0);
  ctx.beginPath(); ctx.moveTo(11, -4); ctx.lineTo(67, -2.2); ctx.lineTo(80, 0); ctx.lineTo(67, 2.8); ctx.lineTo(11, 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.82)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(14, -1.6); ctx.lineTo(69, -.7); ctx.stroke();
  ctx.restore();
}

function drawEquippedGearVisuals() {
  const classGear = getClassGear(game.player.combatClass.id);
  const equipped = Object.fromEntries(gearSlots.map((slot) => [slot, getGearById(classGear[slot])]));
  const rarityColor = (item) => rarityDefinitions[item.rarity].color;
  const sceneAccent = game.scene.colors.shot;
  ctx.save();
  if (game.scene.id === "hospital") ctx.scale(1.08, 1.08);
  if (equipped.armor) {
    const color = rarityColor(equipped.armor);
    const plate = ctx.createLinearGradient(-22, -10, 22, 24); plate.addColorStop(0, colorAlpha("#ffffff", .35)); plate.addColorStop(.35, colorAlpha(sceneAccent, .42)); plate.addColorStop(1, colorAlpha(game.scene.colors.dark, .56));
    ctx.fillStyle = plate; ctx.strokeStyle = colorAlpha(sceneAccent, .82); ctx.lineWidth = 1.25; ctx.shadowColor = sceneAccent; ctx.shadowBlur = 4;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 8, -11); ctx.lineTo(side * 24, -8); ctx.lineTo(side * 27, 0); ctx.lineTo(side * 17, 3); ctx.lineTo(side * 7, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-12, -5); ctx.lineTo(-11, 14); ctx.lineTo(0, 20); ctx.lineTo(11, 14); ctx.lineTo(12, -5); ctx.stroke();
    ctx.strokeStyle = colorAlpha(sceneAccent, .62); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-9, 4); ctx.lineTo(9, 4); ctx.moveTo(-10, 11); ctx.lineTo(10, 11); ctx.stroke();
    ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 5; ctx.beginPath(); ctx.arc(0, 8, 1.8, 0, Math.PI * 2); ctx.fill();
    if (game.scene.id === "hospital") { ctx.fillStyle = "#eafff8"; ctx.fillRect(-1, 1, 2, 8); ctx.fillRect(-4, 4, 8, 2); }
  }
  if (equipped.helmet) {
    const color = rarityColor(equipped.helmet);
    ctx.strokeStyle = colorAlpha(color, .95); ctx.fillStyle = colorAlpha(color, .28); ctx.lineWidth = 3; ctx.shadowColor = color; ctx.shadowBlur = 7;
    ctx.beginPath(); ctx.arc(0, -35, 20, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, -38); ctx.quadraticCurveTo(0, -59, 18, -38); ctx.lineTo(14, -29); ctx.quadraticCurveTo(0, -39, -14, -29); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = colorAlpha(sceneAccent, .9); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-13, -35); ctx.quadraticCurveTo(0, -28, 13, -35); ctx.stroke();
    if (game.scene.id === "hospital") { ctx.fillStyle = "#dffff8"; ctx.fillRect(-2, -53, 4, 12); ctx.fillRect(-6, -49, 12, 4); }
    else { ctx.fillStyle = sceneAccent; ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(5, -49); ctx.lineTo(0, -43); ctx.lineTo(-5, -49); ctx.closePath(); ctx.fill(); }
  }
  if (equipped.gloves) {
    const color = rarityColor(equipped.gloves);
    ctx.fillStyle = colorAlpha(color, .72); ctx.strokeStyle = color; ctx.lineWidth = 1.2; ctx.shadowColor = color; ctx.shadowBlur = 7;
    for (const side of [-1, 1]) { ctx.save(); ctx.translate(side * 27, 7); ctx.rotate(side * -.18); rr(-6, -7, 12, 15, 4); ctx.fill(); ctx.stroke(); ctx.strokeStyle = colorAlpha("#ffffff", .6); for (let y = -3; y <= 4; y += 3.5) { ctx.beginPath(); ctx.moveTo(-4, y); ctx.lineTo(4, y); ctx.stroke(); } ctx.restore(); }
  }
  if (equipped.boots) {
    const color = rarityColor(equipped.boots);
    ctx.strokeStyle = colorAlpha(sceneAccent, .86); ctx.lineWidth = 2.2; ctx.shadowColor = sceneAccent; ctx.shadowBlur = 5;
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 6, 42); ctx.lineTo(side * 18, 43); ctx.lineTo(side * 21, 47); ctx.stroke(); }
  }
  if (equipped.relic) {
    const color = rarityColor(equipped.relic);
    const angle = ambienceTime * 1.8; const rx = Math.cos(angle) * 37; const ry = Math.sin(angle) * 12 - 12;
    ctx.save();
    ctx.translate(rx, ry); ctx.rotate(angle); ctx.fillStyle = colorAlpha(color, .78); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1; ctx.shadowColor = color; ctx.shadowBlur = 13;
    if (game.scene.id === "hospital") { rr(-7, -10, 14, 20, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#eafff8"; ctx.fillRect(-2, -6, 4, 12); ctx.fillRect(-5, -3, 10, 4); }
    else { ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(7, -2); ctx.lineTo(4, 8); ctx.lineTo(-4, 8); ctx.lineTo(-7, -2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = sceneAccent; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  if (equipped.chip) {
    const color = rarityColor(equipped.chip);
    ctx.fillStyle = colorAlpha("#091315", .86); ctx.strokeStyle = color; ctx.lineWidth = 1.2; rr(-8, 12, 16, 12, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; for (let x = -5; x <= 5; x += 5) ctx.fillRect(x, 15, 2, 5);
    ctx.strokeStyle = colorAlpha(color, .7); ctx.beginPath(); ctx.moveTo(-12, 15); ctx.lineTo(-8, 15); ctx.moveTo(8, 15); ctx.lineTo(12, 15); ctx.stroke();
  }
  ctx.restore();
}

function drawCultivationSystems(player) {
  ctx.save(); ctx.translate(player.x, player.y);
  if (player.wardLevel > 0) {
    const radius = 55 + Math.min(38, player.wardLevel * 5);
    const wardGlow = ctx.createRadialGradient(0, 0, 15, 0, 0, radius); wardGlow.addColorStop(0, colorAlpha("#fff4bc", .07)); wardGlow.addColorStop(.72, colorAlpha("#f5d97e", .13)); wardGlow.addColorStop(1, colorAlpha("#f5d97e", 0));
    ctx.fillStyle = wardGlow; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.rotate(ambienceTime * .5); ctx.strokeStyle = colorAlpha("#fff0a3", .7 + Math.sin(ambienceTime * 4) * .12); ctx.lineWidth = 3; ctx.setLineDash([13, 7]);
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = colorAlpha("#fff8d0", .62); ctx.lineWidth = 1.7; ctx.beginPath(); ctx.arc(0, 0, radius * .72, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i += 1) { const a = i / 8 * Math.PI * 2; ctx.save(); ctx.translate(Math.cos(a) * radius, Math.sin(a) * radius); ctx.rotate(a); ctx.fillStyle = "#fff1a7"; ctx.shadowColor = "#ffe074"; ctx.shadowBlur = 12; ctx.fillRect(-7, -2.5, 14, 5); ctx.restore(); }
    ctx.restore();
  }
  if (player.tribulationLevel > 0) {
    const stormWidth = 46 + player.tribulationLevel * 3;
    ctx.save(); ctx.translate(0, -88);
    const cloud = ctx.createRadialGradient(0, 0, 2, 0, 0, stormWidth); cloud.addColorStop(0, colorAlpha("#eefbd8", .34)); cloud.addColorStop(.45, colorAlpha("#57677b", .52)); cloud.addColorStop(1, colorAlpha("#1a2032", 0));
    ctx.fillStyle = cloud; ctx.beginPath(); ctx.ellipse(0, 0, stormWidth, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colorAlpha("#efffb6", .72); ctx.lineWidth = 2.4; ctx.shadowColor = "#dbff9d"; ctx.shadowBlur = 12;
    for (let bolt = 0; bolt < Math.min(4, 1 + Math.floor(player.tribulationLevel / 2)); bolt += 1) {
      const bx = -stormWidth * .55 + bolt * stormWidth * .37 + Math.sin(ambienceTime * 5 + bolt) * 5;
      ctx.beginPath(); ctx.moveTo(bx, 5); ctx.lineTo(bx - 5, 16); ctx.lineTo(bx + 3, 24); ctx.lineTo(bx - 2, 36); ctx.stroke();
    }
    ctx.restore();
  }
  if (player.talismanLevel > 0) {
    const count = Math.min(6, 2 + Math.floor(player.talismanLevel / 2));
    for (let i = 0; i < count; i += 1) {
      const a = -ambienceTime * .8 + i / count * Math.PI * 2;
      ctx.save(); ctx.translate(Math.cos(a) * 64, Math.sin(a) * 24 - 18); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = "#f4dda0"; ctx.fillRect(-3, -7, 6, 14); ctx.fillStyle = "#b84b42"; ctx.fillRect(-1, -4, 2, 8); ctx.restore();
    }
  }
  if (player.spiritPets > 0) {
    for (let i = 0; i < player.spiritPets; i += 1) {
      const a = ambienceTime * 1.7 + i / player.spiritPets * Math.PI * 2;
      const px = Math.cos(a) * 66; const py = Math.sin(a) * 31 - 16 + Math.sin(ambienceTime * 5 + i) * 4;
      ctx.save(); ctx.translate(px, py); if (Math.cos(a) < 0) ctx.scale(-1, 1);
      ctx.fillStyle = "#ffe1a0"; ctx.strokeStyle = "#fff4ca"; ctx.lineWidth = 1.5; ctx.shadowColor = "#ffca67"; ctx.shadowBlur = 17;
      ctx.beginPath(); ctx.ellipse(0, 4, 13, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(12, -4, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, -10); ctx.lineTo(9, -20); ctx.lineTo(14, -11); ctx.lineTo(18, -19); ctx.lineTo(19, -8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#6c3d2f"; ctx.beginPath(); ctx.arc(15, -5, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffd07b"; ctx.lineWidth = 4; for (let tail = 0; tail < Math.min(3, player.spiritPetLevel); tail += 1) { ctx.beginPath(); ctx.moveTo(-11, 4); ctx.quadraticCurveTo(-25 - tail * 5, -7 + tail * 8, -31 - tail * 5, 4 + tail * 5); ctx.stroke(); }
      ctx.strokeStyle = colorAlpha("#ffe2a0", .35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-19, 3); ctx.lineTo(-45, 3); ctx.stroke();
      ctx.restore();
    }
  }
  if (player.lotusLevel > 0) {
    ctx.fillStyle = colorAlpha("#ffe9a6", .18 + Math.sin(ambienceTime * 3) * .05);
    for (let i = 0; i < 8; i += 1) { const a = i / 8 * Math.PI * 2; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 28, 8, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }
  ctx.restore();
}

function drawSupportDroneSystems(player) {
  if (!player.supportDroneLevel || game.scene.id === "cultivation") return;
  const count = Math.min(5, 1 + Math.floor((player.supportDroneLevel - 1) / 2));
  ctx.save(); ctx.translate(player.x, player.y - 12);
  for (let index = 0; index < count; index += 1) {
    const angle = ambienceTime * 1.35 + index / count * Math.PI * 2;
    const x = Math.cos(angle) * 52, y = Math.sin(angle) * 25;
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle + Math.PI / 2);
    if (allowExpensiveGlow()) { ctx.shadowColor = "#73e9ff"; ctx.shadowBlur = 11; }
    else ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "#dffbff";
    ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(1, -6); ctx.lineTo(-9, -4); ctx.lineTo(-5, 0); ctx.lineTo(-9, 4); ctx.lineTo(1, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#62d9ff"; ctx.fillRect(-2, -7, 4, 14); ctx.restore();
  }
  ctx.restore();
}

function drawOrbitGalaxyDefense(player) {
  if (game.scene.id !== "orbit" || player.combatClass.id !== "melee") return;
  const state = getOrbitGalaxyState();
  ctx.save(); ctx.translate(player.x, player.y);
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = colorAlpha("#8feaff", state.overdrive ? .72 : .3); ctx.lineWidth = state.overdrive ? 3 : 1.5;
  ctx.beginPath(); ctx.ellipse(0, 0, state.radius, state.radius * .52, 0, 0, Math.PI * 2); ctx.stroke();
  for (let index = 0; index < state.count; index += 1) {
    const angle = game.elapsed * state.speed + index / state.count * Math.PI * 2;
    const x = Math.cos(angle) * state.radius, y = Math.sin(angle) * state.radius * .52;
    const size = (state.overdrive ? 14 : 10) + index % 3 * 2;
    const color = ["#75eaff", "#b69cff", "#ffe391"][index % 3];
    const planet = ctx.createRadialGradient(x - size * .3, y - size * .35, 1, x, y, size);
    planet.addColorStop(0, "#ffffff"); planet.addColorStop(.28, color); planet.addColorStop(1, colorAlpha(color, .08));
    ctx.fillStyle = planet; ctx.shadowColor = color; ctx.shadowBlur = state.overdrive ? 24 : 13;
    ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colorAlpha("#ffffff", .65); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y, size * 1.65, size * .42, angle, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawFallbackPlayerAvatar(player, moving, stride, attack, sceneId = game.scene.id) {
  const attackPulse = Math.sin(Math.max(0, attack) * Math.PI);
  const step = moving ? stride : 0;
  const palette = {
    city: ["#232d34", "#50616a", "#d8c6a7"],
    snow: ["#d8f3f6", "#4e91aa", "#f2d0b4"],
    hospital: ["#e9f8f3", "#32a887", "#e6bea0"],
    orbit: ["#425a7c", "#8edff2", "#d6b99e"],
    mars: ["#7f3f2d", "#e59653", "#d6aa8c"],
    moon: ["#d5d6ea", "#7773ae", "#d8b79c"],
    cultivation: ["#dce5d8", "#3d7260", "#e2bea0"],
  }[sceneId] || ["#343f4b", player.combatClass.color, "#deb99c"];
  ctx.save();
  ctx.translate(0, -2);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const rearLeg = step >= 0 ? -1 : 1;
  for (const side of [-1, 1]) {
    const phase = side * step;
    ctx.strokeStyle = palette[0];
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(side * 7, 21);
    ctx.lineTo(side * 9 + phase * 6, 39 - Math.max(0, phase) * 4);
    ctx.lineTo(side * 12 + phase * 9, 51 - Math.max(0, phase) * 8);
    ctx.stroke();
    ctx.strokeStyle = sceneId === "snow" ? "#eaf9fb" : "#151c22";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(side * 12 + phase * 9, 50 - Math.max(0, phase) * 8);
    ctx.lineTo(side * 18 + phase * 10, 52 - Math.max(0, phase) * 8);
    ctx.stroke();
  }
  ctx.fillStyle = colorAlpha(palette[1], .26);
  ctx.beginPath();
  ctx.moveTo(-22, -11); ctx.quadraticCurveTo(-31 - rearLeg * step * 7, 23, -18, 43); ctx.lineTo(0, 31); ctx.lineTo(18, 43); ctx.quadraticCurveTo(31 + rearLeg * step * 7, 23, 22, -11); ctx.closePath(); ctx.fill();
  const body = ctx.createLinearGradient(-18, -19, 22, 30);
  body.addColorStop(0, palette[1]); body.addColorStop(1, palette[0]);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.roundRect(-20, -17, 40, 49, 12); ctx.fill();
  ctx.strokeStyle = colorAlpha("#ffffff", .38); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-15, 2); ctx.lineTo(15, 2); ctx.moveTo(0, -14); ctx.lineTo(0, 29); ctx.stroke();
  if (sceneId === "hospital") {
    ctx.fillStyle = "#37c79b"; ctx.fillRect(8, 8, 4, 14); ctx.fillRect(3, 13, 14, 4);
  }
  ctx.fillStyle = palette[2];
  ctx.beginPath(); ctx.ellipse(0, -35, 14, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = sceneId === "cultivation" ? "#202a27" : "#25262a";
  ctx.beginPath(); ctx.arc(0, -39, 15, Math.PI, Math.PI * 2); ctx.lineTo(13, -30); ctx.quadraticCurveTo(4, -38, -13, -29); ctx.closePath(); ctx.fill();
  if (sceneId === "cultivation") { ctx.fillRect(-4, -57, 8, 12); ctx.beginPath(); ctx.ellipse(0, -58, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#27231f";
  ctx.beginPath(); ctx.arc(-5, -35, 1.25, 0, Math.PI * 2); ctx.arc(5, -35, 1.25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = palette[2]; ctx.lineWidth = 9;
  const classId = player.combatClass.id;
  if (classId === "melee") {
    const swing = -.72 + attackPulse * 1.1;
    ctx.save(); ctx.translate(14, -3); ctx.rotate(swing);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18, 9); ctx.stroke();
    ctx.fillStyle = "#66513c"; ctx.fillRect(13, 5, 17, 7);
    ctx.fillStyle = "#effaff"; ctx.shadowColor = player.combatClass.color; ctx.shadowBlur = 11;
    ctx.beginPath(); ctx.moveTo(28, 8); ctx.lineTo(77, 3); ctx.lineTo(83, 8); ctx.lineTo(77, 13); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(-22, 15); ctx.stroke();
  } else if (classId === "ranger") {
    ctx.beginPath(); ctx.moveTo(-13, -3); ctx.lineTo(13 + attackPulse * 3, 3); ctx.moveTo(12, -4); ctx.lineTo(24 - attackPulse * 4, 4); ctx.stroke();
    ctx.fillStyle = palette[0]; ctx.shadowColor = player.combatClass.color; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.roundRect(17 - attackPulse * 4, -2, 48, 12, 5); ctx.fill();
    ctx.fillStyle = player.combatClass.color; ctx.fillRect(54 - attackPulse * 4, 1, 18, 5);
  } else {
    ctx.beginPath(); ctx.moveTo(-14, -3); ctx.lineTo(-24, 14); ctx.moveTo(13, -4); ctx.lineTo(29 + attackPulse * 5, -11 - attackPulse * 5); ctx.stroke();
    const orb = ctx.createRadialGradient(35, -17, 1, 35, -17, 14 + attackPulse * 5);
    orb.addColorStop(0, "#ffffff"); orb.addColorStop(.35, player.combatClass.color); orb.addColorStop(1, colorAlpha(player.combatClass.color, 0));
    ctx.fillStyle = orb; ctx.beginPath(); ctx.arc(35, -17, 14 + attackPulse * 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (attack > 0) {
    const pose = getAttackChoreography(attack, classId, sceneId, player.attackSequence || 0);
    player.attackPoseRendered = true;
    player.attackFootPlantRendered = true;
    player.attackStageRendered = pose.stage;
  }
}

function drawBase() {
  const player = game.player;
  const x = player.x;
  const y = player.y;
  const moving = Math.hypot(game.move.x, game.move.y) > .05 || movementKeys.size > 0;
  const stride = Math.sin(player.walkPhase);
  const staticOrbitCraft = game.scene.id === "orbit" && player.combatClass.id === "melee";
  const bob = staticOrbitCraft ? 0 : moving ? -Math.abs(Math.sin(player.walkPhase)) * .22 : Math.sin(game.elapsed * 2.5) * .38;
  const attack = player.attackAnim;
  const classIndex = player.combatClass.id === "melee" ? 0 : player.combatClass.id === "ranger" ? 1 : 2;
  const facing = Math.cos(player.aimAngle) < 0 ? -1 : 1;
  player.attackPoseRendered = false;
  player.attackFootPlantRendered = false;
  player.attackStageRendered = attack > 0 ? "windup" : "idle";
  ctx.save();
  if (game.invulnerable > 0) ctx.globalAlpha = .45 + Math.sin(game.elapsed * 24) * .3;
  const auraRadius = 34 + Math.min(18, player.level * 1.3);
  const aura = ctx.createRadialGradient(x, y, 2, x, y, auraRadius);
  aura.addColorStop(0, colorAlpha(player.combatClass.color, .24));
  aura.addColorStop(1, colorAlpha(player.combatClass.color, 0));
  ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(x, y, auraRadius, 0, Math.PI * 2); ctx.fill();
  if (game.divineTrialActive || game.divineOverdrive > 0) {
    const empowered = game.divineOverdrive > 0;
    const divineDefinition = divineGearDefinitions[player.combatClass.id];
    ctx.save(); ctx.translate(x, y - 8); ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = empowered ? divineDefinition.secondary : colorAlpha(divineDefinition.primary, .7);
    ctx.lineWidth = empowered ? 4 : 2;
    for (let ring = 0; ring < (empowered ? 3 : 2); ring += 1) {
      ctx.save(); ctx.rotate(ambienceTime * (ring % 2 ? -1.8 : 1.35)); ctx.setLineDash([8 + ring * 3, 7]);
      ctx.beginPath(); ctx.ellipse(0, 10, 40 + ring * 13, 17 + ring * 5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle = empowered ? divineDefinition.secondary : colorAlpha(divineDefinition.primary, .58);
    for (let spark = 0; spark < (empowered ? 10 : 5); spark += 1) {
      const angle = ambienceTime * 2.4 + spark / (empowered ? 10 : 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.cos(angle) * (43 + spark % 3 * 8), Math.sin(angle) * 21 - 6, empowered ? 2.5 : 1.7, 0, Math.PI * 2); ctx.fill();
    }
    if (player.combatClass.id === "melee") {
      ctx.strokeStyle = colorAlpha(divineDefinition.secondary, empowered ? .9 : .62); ctx.lineWidth = empowered ? 5 : 3;
      for (let blade = 0; blade < 2; blade += 1) { ctx.save(); ctx.rotate(player.aimAngle + (blade ? Math.PI : 0)); ctx.beginPath(); ctx.arc(0, 0, empowered ? 68 : 52, -.68, .68); ctx.stroke(); ctx.restore(); }
    } else if (player.combatClass.id === "ranger") {
      ctx.rotate(player.aimAngle); ctx.strokeStyle = colorAlpha(divineDefinition.primary, .76); ctx.lineWidth = 1.5; ctx.strokeRect(28, -11, empowered ? 38 : 28, 22); ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(empowered ? 92 : 72, 0); ctx.stroke();
    } else {
      ctx.rotate(ambienceTime * 1.2); ctx.strokeStyle = colorAlpha(divineDefinition.secondary, .72); ctx.lineWidth = 1.8; for (let node = 0; node < 3; node += 1) { ctx.rotate(Math.PI * 2 / 3); ctx.strokeRect(34, -7, 14, 14); }
    }
    ctx.restore();
  }
  drawEquipmentCombatAura(player);
  if (game.scene.endless) drawCultivationSystems(player);
  drawSupportDroneSystems(player);
  drawOrbitGalaxyDefense(player);
  ctx.fillStyle = "rgba(0,0,0,.38)"; ctx.beginPath(); ctx.ellipse(x, y + 29, 27, 9, 0, 0, Math.PI * 2); ctx.fill();
  if (moving) {
    ctx.strokeStyle = colorAlpha(player.combatClass.color, .25); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 18 - stride * 5, y + 31); ctx.lineTo(x - 31 - stride * 8, y + 34); ctx.moveTo(x + 18 + stride * 5, y + 31); ctx.lineTo(x + 31 + stride * 8, y + 34); ctx.stroke();
  }
  if (player.blockedPulse > 0) {
    ctx.strokeStyle = colorAlpha("#ffd06f", player.blockedPulse * 4.6); ctx.lineWidth = 3; ctx.setLineDash([7,5]);
    ctx.beginPath(); ctx.arc(x, y, 42 + (1 - player.blockedPulse / .18) * 16, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  const attackEase = Math.sin(attack * Math.PI);
  const craftRecoil = game.scene.id === "orbit" ? (player.combatClass.id === "ranger" ? -7 : 3) * attackEase : 0;
  ctx.translate(x + Math.cos(player.aimAngle) * craftRecoil, y + bob + Math.sin(player.aimAngle) * craftRecoil);
  ctx.rotate(staticOrbitCraft ? 0 : (moving ? stride * .025 : 0));
  if (game.scene.id === "orbit") ctx.scale(1 + attackEase * .025, 1 - attackEase * .018);
  if (game.scene.id !== "orbit") ctx.scale(facing, 1);
  if (game.scene.id === "orbit") {
    game.playerVisualMode = drawOrbitCraft(player, moving, stride, attackEase) ? "sprite" : "procedural";
    player.attackPoseRendered = attack > 0;
    player.attackFootPlantRendered = true;
    player.attackStageRendered = attack > .7 ? "windup" : attack > .28 ? "release" : attack > 0 ? "recovery" : "idle";
  } else if (game.scene.id === "cultivation") {
    game.playerVisualMode = drawCultivationAvatar(player, attack, facing) ? "sprite" : "fallback";
  } else {
    const activeSprite = getHeroSprite(game.scene.id, player.combatClass.id);
    let rendered = false;
    if (isAssetRenderable(activeSprite)) {
      const width = game.scene.id === "hospital" ? 86 : 78;
      const height = game.scene.id === "hospital" ? 115 : 104;
      rendered = drawAnimatedHeroSprite(activeSprite, 0, activeSprite.naturalWidth, width, height, moving, stride, attack, player.combatClass.id, game.scene.id);
    }
    if (!rendered) drawFallbackPlayerAvatar(player, moving, stride, attack, game.scene.id);
    game.playerVisualMode = rendered ? "sprite" : "fallback";
  }
  ctx.restore();
}

function drawPlayerBodyOnly() {
  const player = game.player;
  const moving = Math.hypot(game.move.x, game.move.y) > .05 || movementKeys.size > 0;
  const stride = Math.sin(player.walkPhase);
  const staticOrbitCraft = game.scene.id === "orbit" && player.combatClass.id === "melee";
  const bob = staticOrbitCraft ? 0 : moving ? -Math.abs(Math.sin(player.walkPhase)) * .22 : Math.sin(game.elapsed * 2.5) * .38;
  const attack = player.attackAnim;
  const facing = Math.cos(player.aimAngle) < 0 ? -1 : 1;
  const attackEase = Math.sin(attack * Math.PI);
  const craftRecoil = game.scene.id === "orbit" ? (player.combatClass.id === "ranger" ? -7 : 3) * attackEase : 0;
  ctx.save();
  if (game.invulnerable > 0) ctx.globalAlpha = .58 + Math.sin(game.elapsed * 24) * .2;
  ctx.translate(player.x + Math.cos(player.aimAngle) * craftRecoil, player.y + bob + Math.sin(player.aimAngle) * craftRecoil);
  ctx.rotate(staticOrbitCraft ? 0 : (moving ? stride * .025 : 0));
  if (game.scene.id === "orbit") ctx.scale(1 + attackEase * .025, 1 - attackEase * .018);
  if (game.scene.id !== "orbit") ctx.scale(facing, 1);
  if (game.scene.id === "orbit") {
    drawOrbitCraft(player, moving, stride, attackEase);
  } else if (game.scene.id === "cultivation") {
    drawCultivationAvatar(player, attack, facing);
  } else {
    const activeSprite = getHeroSprite(game.scene.id, player.combatClass.id);
    let rendered = false;
    if (isAssetRenderable(activeSprite)) {
      const width = game.scene.id === "hospital" ? 86 : 78;
      const height = game.scene.id === "hospital" ? 115 : 104;
      rendered = drawAnimatedHeroSprite(activeSprite, 0, activeSprite.naturalWidth, width, height, moving, stride, attack, player.combatClass.id, game.scene.id);
    }
    if (!rendered) drawFallbackPlayerAvatar(player, moving, stride, attack, game.scene.id);
  }
  ctx.restore();
}

function drawEquipmentCombatAura(player) {
  const bonuses = getEquippedBonuses(player.combatClass.id);
  const equippedCount = Object.values(getClassGear(player.combatClass.id)).filter(Boolean).length;
  if (!equippedCount) return;
  ctx.save(); ctx.translate(player.x, player.y);
  if (bonuses.health > 0) {
    ctx.strokeStyle = colorAlpha("#78e9ff", .18 + Math.sin(ambienceTime * 3) * .05); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 7, 34 + equippedCount * 2, 15 + equippedCount, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (bonuses.damage > 0 || bonuses.crit > 0) {
    const count = Math.min(8, 2 + equippedCount);
    for (let i = 0; i < count; i += 1) { const a = ambienceTime * 1.2 + i / count * Math.PI * 2; ctx.fillStyle = colorAlpha(game.scene.colors.shot, .55); ctx.beginPath(); ctx.arc(Math.cos(a) * 39, Math.sin(a) * 18 - 12, 1.7, 0, Math.PI * 2); ctx.fill(); }
  }
  if (bonuses.pulse > 0) {
    ctx.strokeStyle = colorAlpha(player.combatClass.color, .33); ctx.lineWidth = 1.5; ctx.setLineDash([5,7]); ctx.rotate(-ambienceTime * .5);
    ctx.beginPath(); ctx.arc(0, -8, 49, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawOrbitCraft(player, moving, stride, attackEase) {
  const shipClass = player.combatClass.id;
  const pulse = Math.sin(ambienceTime * 17);
  const bank = moving ? stride * .035 : Math.sin(ambienceTime * 2) * .012;
  ctx.save();
  const sprite = getHeroSprite("orbit", shipClass);
  if (isAssetRenderable(sprite)) {
    ctx.save();
    const width = shipClass === "mage" ? 82 : shipClass === "melee" ? 75 : 68;
    const height = shipClass === "mage" ? 106 : 112;
    ctx.rotate(player.aimAngle + Math.PI / 2 + bank);
    ctx.scale(1 - attackEase * .03, 1 + attackEase * .04);
    const flame = 15 + (pulse + 1) * 4 + (moving ? 7 : 0);
    const engineGlow = ctx.createLinearGradient(0, height * .3, 0, height * .62 + flame);
    engineGlow.addColorStop(0, colorAlpha(player.combatClass.color, .9)); engineGlow.addColorStop(1, colorAlpha(player.combatClass.color, 0));
    ctx.fillStyle = engineGlow; ctx.shadowColor = player.combatClass.color; ctx.shadowBlur = 13;
    for (const engineX of shipClass === "mage" ? [-20, 20] : [-15, 15]) { ctx.beginPath(); ctx.moveTo(engineX - 5, height * .36); ctx.lineTo(engineX, height * .54 + flame); ctx.lineTo(engineX + 5, height * .36); ctx.closePath(); ctx.fill(); }
    const rendered = drawImageSafe(sprite, 0, 0, sprite.naturalWidth, sprite.naturalHeight, -width / 2, -height / 2, width, height);
    ctx.restore();
    if (rendered) { ctx.restore(); return true; }
  }
  ctx.rotate(bank);
  ctx.scale(1 - attackEase * .025, 1 + attackEase * .04);
  const thruster = 15 + pulse * 4 + (moving ? 8 : 0);
  const engine = ctx.createLinearGradient(-54 - thruster, 0, -30, 0);
  engine.addColorStop(0, "rgba(91,238,255,0)"); engine.addColorStop(1, colorAlpha(player.combatClass.color, .92));
  ctx.fillStyle = engine;
  for (const y of shipClass === "mage" ? [-15, 15] : [-9, 9]) { ctx.beginPath(); ctx.moveTo(-34, y - 4); ctx.lineTo(-54 - thruster, y); ctx.lineTo(-34, y + 4); ctx.closePath(); ctx.fill(); }
  ctx.shadowColor = player.combatClass.color; ctx.shadowBlur = 13;
  if (shipClass === "melee") {
    const hull = ctx.createLinearGradient(-38, -24, 42, 24); hull.addColorStop(0, "#233a58"); hull.addColorStop(.55, "#91b9d0"); hull.addColorStop(1, "#d8f5ff");
    ctx.fillStyle = hull; ctx.beginPath(); ctx.moveTo(48, 0); ctx.lineTo(22, -24); ctx.lineTo(-28, -27); ctx.lineTo(-43, -12); ctx.lineTo(-37, 0); ctx.lineTo(-43, 12); ctx.lineTo(-28, 27); ctx.lineTo(22, 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#172b48"; ctx.beginPath(); ctx.moveTo(35, 0); ctx.lineTo(10, -13); ctx.lineTo(-13, 0); ctx.lineTo(10, 13); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = colorAlpha(player.combatClass.color, .88); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(25, 0, 22 + attackEase * 8, -1.1, 1.1); ctx.stroke();
  } else if (shipClass === "ranger") {
    ctx.fillStyle = "#b5d0df"; ctx.beginPath(); ctx.moveTo(58, 0); ctx.lineTo(9, -13); ctx.lineTo(-35, -22); ctx.lineTo(-24, -6); ctx.lineTo(-45, 0); ctx.lineTo(-24, 6); ctx.lineTo(-35, 22); ctx.lineTo(9, 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#24365f"; rr(-25, -7, 57, 14, 6); ctx.fill();
    ctx.fillStyle = "#e9ffff"; rr(13, -3, 58 - attackEase * 8, 6, 3); ctx.fill();
    ctx.strokeStyle = colorAlpha(player.combatClass.color, .9); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, -18); ctx.lineTo(23, -7); ctx.moveTo(-14, 18); ctx.lineTo(23, 7); ctx.stroke();
  } else {
    ctx.fillStyle = "#60709f"; ctx.beginPath(); ctx.moveTo(37, 0); ctx.lineTo(15, -19); ctx.lineTo(-20, -30); ctx.lineTo(-40, -18); ctx.lineTo(-30, 0); ctx.lineTo(-40, 18); ctx.lineTo(-20, 30); ctx.lineTo(15, 19); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1f294d"; ctx.beginPath(); ctx.ellipse(4, 0, 25, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = player.combatClass.color; ctx.beginPath(); ctx.arc(12, 0, 6 + attackEase * 3, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 3; i += 1) { const a = ambienceTime * 1.8 + i / 3 * Math.PI * 2; ctx.save(); ctx.translate(Math.cos(a) * 49, Math.sin(a) * 24); ctx.rotate(a); ctx.fillStyle = "#bfeaff"; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -5); ctx.lineTo(-4, 0); ctx.lineTo(-7, 5); ctx.closePath(); ctx.fill(); ctx.restore(); }
  }
  ctx.fillStyle = "#84f5ff"; ctx.shadowBlur = 8; for (const y of [-6, 6]) { ctx.beginPath(); ctx.arc(-29, y, 2.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  return false;
}

function getAttackChoreography(attack, classId, sceneId, sequence = 0) {
  const active = attack > 0;
  if (!active) return {
    active: false, stage: "idle", progress: 0, anticipation: 0, strike: 0,
    upperX: 0, upperY: 0, upperRotation: 0, headRotation: 0, footBrace: 0,
  };
  const progress = Math.max(0, Math.min(1, 1 - attack));
  const smooth = (value) => value * value * (3 - 2 * value);
  let stage;
  let anticipation = 0;
  let strike = 0;
  if (progress < .24) {
    stage = "windup";
    anticipation = smooth(progress / .24);
  } else if (progress < .58) {
    stage = "release";
    const phase = smooth((progress - .24) / .34);
    anticipation = 1 - phase;
    strike = phase;
  } else {
    stage = "recovery";
    strike = 1 - smooth((progress - .58) / .42);
  }
  const intensity = preferences.reduceMotion ? .48 : 1;
  const variant = sequence % 2 ? 1 : -.72;
  const shieldPush = classId === "melee" && sceneId === "hospital";
  const upperRotation = intensity * (shieldPush
    ? anticipation * -.025 + strike * .045
    : classId === "melee"
      ? anticipation * -.15 + strike * .19
      : classId === "ranger"
        ? anticipation * .035 - strike * .06
        : (anticipation * -.035 + strike * .055) * variant);
  const upperX = intensity * (shieldPush
    ? strike * 11 - anticipation * 2
    : classId === "melee"
      ? strike * 5 - anticipation * 3
      : classId === "ranger"
        ? anticipation * 2.5 - strike * 6
        : strike * 4 - anticipation * 1.5);
  const upperY = intensity * (classId === "melee"
    ? -strike * 2.5
    : classId === "ranger"
      ? strike * 1.5
      : -strike * 4);
  const footBrace = intensity * Math.max(anticipation, strike) * (classId === "melee" ? 1 : classId === "ranger" ? .72 : .45);
  return {
    active, stage, progress, anticipation, strike, upperX, upperY, upperRotation,
    headRotation: upperRotation * (classId === "melee" ? .08 : classId === "ranger" ? .03 : .12),
    footBrace,
  };
}

function drawAnimatedHeroSprite(atlas, sourceX, sourceWidth, width, height, moving, stride, attack, classId, sceneId) {
  const sourceHeight = atlas.naturalHeight;
  const topY = -height * .58;
  const headSplit = .32;
  const waistSplit = .61;
  const overlap = .022;
  const pose = getAttackChoreography(attack, classId, sceneId, game.player.attackSequence || 0);
  const locomotionScale = pose.active ? .24 : 1;
  const step = moving ? stride * locomotionScale : 0;
  const legLift = Math.abs(step) * 4.8;
  const bodyLean = moving ? step * -.018 : 0;
  let rendered = true;
  ctx.save();

  // The feet and lower legs are rendered first and remain planted while the weapon side acts.
  // This avoids the former full-poster recoil that made every humanoid hover during an attack.
  const drawLeg = (side) => {
    const sourceLeft = sourceX + (side < 0 ? 0 : sourceWidth * .5);
    const phase = side < 0 ? step : -step;
    const brace = pose.footBrace * (side < 0 ? -1 : 1);
    ctx.save();
    ctx.translate(side * phase * 2.2 + brace * 3.2, legLift * (phase > 0 ? -.7 : .28));
    ctx.rotate(side * phase * .045 + brace * .016);
    rendered = drawImageSafe(
      atlas,
      sourceLeft,
      sourceHeight * (waistSplit - overlap),
      sourceWidth * .5,
      sourceHeight * (1 - waistSplit + overlap),
      side < 0 ? -width / 2 : 0,
      topY + height * (waistSplit - overlap),
      width * .5,
      height * (1 - waistSplit + overlap),
    ) && rendered;
    ctx.restore();
  };
  drawLeg(-1);
  drawLeg(1);

  // Arms, coat tails and the weapon share the torso band; the face is deliberately excluded.
  // Rotation happens around the waist, so melee swings and ranged recoil do not drag the head or feet.
  const waistY = topY + height * waistSplit;
  ctx.save();
  ctx.translate(pose.upperX, waistY + pose.upperY);
  ctx.rotate(bodyLean + pose.upperRotation);
  ctx.transform(1, moving ? step * .012 : 0, 0, 1, 0, -Math.abs(step) * 1.5);
  rendered = drawImageSafe(
    atlas,
    sourceX,
    sourceHeight * (headSplit - overlap),
    sourceWidth,
    sourceHeight * (waistSplit - headSplit + overlap * 2),
    -width / 2,
    topY + height * (headSplit - overlap) - waistY,
    width,
    height * (waistSplit - headSplit + overlap * 2),
  ) && rendered;
  ctx.restore();

  // A separately stabilized head removes the robotic whole-body nod from firing and sword swings.
  const neckY = topY + height * headSplit;
  ctx.save();
  ctx.translate(0, neckY - Math.abs(step) * .55);
  ctx.rotate(pose.headRotation);
  rendered = drawImageSafe(
    atlas,
    sourceX,
    0,
    sourceWidth,
    sourceHeight * (headSplit + overlap),
    -width / 2,
    topY - neckY,
    width,
    height * (headSplit + overlap),
  ) && rendered;
  ctx.restore();

  if (moving) {
    ctx.strokeStyle = colorAlpha(game.player.combatClass.color, .28);
    ctx.lineWidth = 2; ctx.lineCap = "round";
    const rear = step > 0 ? -1 : 1;
    ctx.beginPath(); ctx.moveTo(rear * 12, height * .36); ctx.lineTo(rear * (20 + Math.abs(step) * 8), height * .38); ctx.stroke();
  }
  if (pose.active && rendered) {
    game.player.attackPoseRendered = true;
    game.player.attackFootPlantRendered = true;
    game.player.attackStageRendered = pose.stage;
  }
  ctx.restore();
  return rendered;
}

function drawCultivationHero(x, y) {
  const tier = Math.min(8, Math.floor((game.player.level - 1) / 3));
  ctx.save(); ctx.translate(x, y);
  for (let ring = 0; ring < Math.min(3, 1 + Math.floor(tier / 3)); ring += 1) {
    ctx.strokeStyle = colorAlpha(game.player.weapon.color, .28 - ring * .06); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, 8, 29 + ring * 11 + Math.sin(ambienceTime * 2 + ring) * 3, 10 + ring * 4, ambienceTime * (.15 + ring * .05), 0, Math.PI * 2); ctx.stroke();
  }
  const blades = 2 + tier;
  ctx.fillStyle = colorAlpha(game.player.weapon.color, .72);
  for (let i = 0; i < blades; i += 1) {
    const a = ambienceTime * .7 + i / blades * Math.PI * 2;
    const radius = 34 + tier * 2;
    ctx.save(); ctx.translate(Math.cos(a) * radius, Math.sin(a) * radius * .34); ctx.rotate(a + Math.PI / 2); ctx.fillRect(-1, -7, 2, 14); ctx.restore();
  }
  ctx.fillStyle = "#d9eee2"; ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(-19, 28); ctx.lineTo(19, 28); ctx.lineTo(11, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#213d34"; ctx.fillRect(-2, -5, 4, 33);
  ctx.fillStyle = "#e9c5a6"; ctx.beginPath(); ctx.arc(0, -19, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#182b25"; ctx.beginPath(); ctx.arc(0, -22, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.rotate(game.player.aimAngle); ctx.fillStyle = game.player.weapon.color; ctx.fillRect(0, -2, 38, 4); ctx.fillStyle = "#f6fff4"; ctx.fillRect(19, -1, 25, 2); drawMuzzle(47, game.player.weapon.color); ctx.restore();
  ctx.restore();
}

function drawBarrier() {
  const healthRatio = game.health / game.maxHealth;
  const colors = game.scene.colors;
  const wallGradient = ctx.createLinearGradient(0, BASE_Y - 28, 0, H);
  wallGradient.addColorStop(0, healthRatio < 0.3 ? "#78433b" : colors.wall);
  wallGradient.addColorStop(1, colors.dark);
  ctx.fillStyle = wallGradient;
  ctx.fillRect(0, BASE_Y - 8, W, H - BASE_Y + 8);

  if (game.scene.id === "snow") {
    ctx.fillStyle = "#e7f5f7";
    ctx.beginPath();ctx.moveTo(0,BASE_Y-10);for(let x=0;x<=W;x+=28)ctx.quadraticCurveTo(x+14,BASE_Y-32-(x%56)*.08,x+28,BASE_Y-13);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
  } else if (game.scene.id === "orbit") {
    ctx.fillStyle="#515a86";ctx.fillRect(0,BASE_Y-19,W,22);
    ctx.strokeStyle="rgba(145,240,255,.5)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,BASE_Y-18);ctx.lineTo(W,BASE_Y-18);ctx.stroke();
    for(let x=8;x<W;x+=46){ctx.fillStyle="#212744";rr(x,BASE_Y-15,35,14,3);ctx.fill();}
  } else if (game.scene.id === "hospital") {
    ctx.fillStyle="#dcebe6";for(let x=-8;x<W+20;x+=43){rr(x,BASE_Y-24,35,26,4);ctx.fill();}
    ctx.fillStyle="#3fc69a";ctx.fillRect(0,BASE_Y-7,W,5);
  } else {
    ctx.fillStyle = colors.wall;
    for (let x = -8; x < W + 20; x += 43) { rr(x, BASE_Y - 24, 35, 26, 4); ctx.fill(); }
  }
  ctx.strokeStyle = colorAlpha(colors.shot,.23);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, BASE_Y + 3);
  ctx.lineTo(W, BASE_Y + 3);
  ctx.stroke();

  if (healthRatio < 0.7) {
    ctx.strokeStyle = "rgba(15,15,18,.52)";
    ctx.lineWidth = 2;
    for (let i = 0; i < Math.ceil((1 - healthRatio) * 9); i += 1) {
      const x = 24 + (i * 73) % 340;
      ctx.beginPath();
      ctx.moveTo(x, BASE_Y - 18);
      ctx.lineTo(x + 7, BASE_Y - 5);
      ctx.lineTo(x + 2, BASE_Y + 7);
      ctx.stroke();
    }
  }
}

function drawTurretHero(x, y) {
  ctx.fillStyle = "#17241c";
  ctx.beginPath();
  ctx.arc(x, y + 11, 30, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = "#7b9383";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(game.player.aimAngle);
  ctx.fillStyle = "#b2c3b5";
  rr(0, -5, 35, 10, 4);
  ctx.fill();
  ctx.fillStyle = "#5e7163";
  rr(-9, -12, 22, 24, 7);
  ctx.fill();
  if (game.player.muzzle > 0) {
    ctx.fillStyle = `rgba(255,238,135,${game.player.muzzle})`;
    ctx.beginPath();
    ctx.moveTo(36, 0);
    ctx.lineTo(48, -8);
    ctx.lineTo(44, 0);
    ctx.lineTo(48, 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = "#c2ff53";
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSnowHero(x, y) {
  const angle = game.player.aimAngle;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="#2f5c78";ctx.beginPath();ctx.ellipse(0,11,17,25,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#f0c8a6";ctx.beginPath();ctx.arc(0,-19,11,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#c7423d";ctx.beginPath();ctx.arc(0,-22,12,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-13,-23,26,5);
  ctx.fillStyle="#e7f5f8";ctx.fillRect(-17,-3,34,7);
  ctx.save();ctx.rotate(angle);ctx.strokeStyle="#f0c8a6";ctx.lineWidth=7;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(27,0);ctx.stroke();ctx.fillStyle="#f4fbff";ctx.beginPath();ctx.arc(34,0,6,0,Math.PI*2);ctx.fill();drawMuzzle(42,game.scene.colors.shot);ctx.restore();
  ctx.fillStyle="#101c25";ctx.beginPath();ctx.arc(-4,-20,1.4,0,Math.PI*2);ctx.arc(4,-20,1.4,0,Math.PI*2);ctx.fill();
  ctx.restore();
}

function drawDoctorHero(x, y) {
  const angle=game.player.aimAngle;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="#e7f3ef";ctx.beginPath();ctx.moveTo(-12,-4);ctx.lineTo(-20,29);ctx.lineTo(20,29);ctx.lineTo(12,-4);ctx.closePath();ctx.fill();
  ctx.fillStyle="#39bd91";ctx.fillRect(-2,-3,4,29);ctx.fillRect(-10,10,20,4);
  ctx.fillStyle="#e4b99d";ctx.beginPath();ctx.arc(0,-18,10,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#63d4b2";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-19,12,Math.PI,Math.PI*2);ctx.stroke();
  ctx.fillStyle="#243c36";ctx.fillRect(-7,-19,5,2);ctx.fillRect(2,-19,5,2);
  ctx.save();ctx.rotate(angle);ctx.fillStyle="#cfddd9";rr(0,-4,30,8,3);ctx.fill();ctx.fillStyle="#53efbc";ctx.fillRect(7,-2,15,4);ctx.fillStyle="#fff";ctx.fillRect(27,-1,10,2);drawMuzzle(41,game.scene.colors.shot);ctx.restore();
  ctx.restore();
}

function drawShipHero(x, y) {
  const angle=game.player.aimAngle;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.fillStyle="#9da8d8";ctx.beginPath();ctx.moveTo(36,0);ctx.lineTo(-13,-20);ctx.lineTo(-7,-7);ctx.lineTo(-25,-5);ctx.lineTo(-25,5);ctx.lineTo(-7,7);ctx.lineTo(-13,20);ctx.closePath();ctx.fill();
  ctx.fillStyle="#2a3975";ctx.beginPath();ctx.ellipse(7,0,13,6,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#72efff";ctx.fillRect(-28,-4,7,3);ctx.fillRect(-28,1,7,3);drawMuzzle(42,game.scene.colors.shot);ctx.restore();
}

function drawRoverHero(x, y) {
  const angle=game.player.aimAngle;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="#34241d";for(const wx of[-17,17]){ctx.beginPath();ctx.arc(wx,14,9,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#d58a4d";ctx.lineWidth=2;ctx.stroke();}
  ctx.fillStyle="#b76a3d";rr(-24,-5,48,20,6);ctx.fill();ctx.fillStyle="#ffcf70";ctx.fillRect(-16,1,9,4);ctx.fillRect(7,1,9,4);
  ctx.save();ctx.rotate(angle);ctx.fillStyle="#d89a59";rr(-5,-7,39,14,5);ctx.fill();ctx.fillStyle="#493026";ctx.fillRect(16,-3,23,6);drawMuzzle(45,game.scene.colors.shot);ctx.restore();
  ctx.restore();
}

function drawMoonHero(x, y) {
  const angle=game.player.aimAngle;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="#d9d9ed";rr(-19,-9,38,35,10);ctx.fill();ctx.fillStyle="#62658a";ctx.fillRect(-12,5,24,10);ctx.fillStyle="#c9f1ff";rr(-13,-24,26,20,8);ctx.fill();ctx.fillStyle="#242844";rr(-9,-20,18,10,5);ctx.fill();
  ctx.save();ctx.rotate(angle);ctx.fillStyle="#f0efff";rr(0,-5,32,10,4);ctx.fill();ctx.fillStyle="#9b9cbd";ctx.fillRect(21,-3,18,6);drawMuzzle(45,game.scene.colors.shot);ctx.restore();
  ctx.strokeStyle="#d9d9ed";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-10,22);ctx.lineTo(-14,34);ctx.moveTo(10,22);ctx.lineTo(14,34);ctx.stroke();ctx.restore();
}

function drawMuzzle(distance, color) {
  if (game.player.muzzle <= 0) return;
  ctx.fillStyle=colorAlpha(color,game.player.muzzle);
  ctx.beginPath();ctx.moveTo(distance,0);ctx.lineTo(distance+11,-7);ctx.lineTo(distance+7,0);ctx.lineTo(distance+11,7);ctx.closePath();ctx.fill();
}

function drawFloater(floater) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, floater.life * 3);
  ctx.font = `900 ${floater.size}px system-ui`;
  ctx.textAlign = "center";
  ctx.strokeStyle = "rgba(0,0,0,.7)";
  ctx.lineWidth = 3;
  ctx.strokeText(floater.text, floater.x, floater.y);
  ctx.fillStyle = floater.color;
  ctx.fillText(floater.text, floater.x, floater.y);
  ctx.restore();
}

function combatMessageRectOverlap(first, second, padding = 0) {
  if (!first || !second) return false;
  return first.x < second.x + second.width + padding
    && first.x + first.width + padding > second.x
    && first.y < second.y + second.height + padding
    && first.y + first.height + padding > second.y;
}

function trimCombatMessage(text, maxWidth) {
  const value = String(text || "");
  if (ctx.measureText(value).width <= maxWidth) return value;
  let end = value.length;
  while (end > 1 && ctx.measureText(`${value.slice(0, end)}…`).width > maxWidth) end -= 1;
  return `${value.slice(0, end)}…`;
}

function drawCombatMessageMotif(sceneId, x, y, color, compact = false) {
  const scale = compact ? .78 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = color; ctx.fillStyle = colorAlpha(color, .16); ctx.lineWidth = 1.5;
  if (sceneId === "snow") {
    for (let arm = 0; arm < 3; arm += 1) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.moveTo(5, -3); ctx.lineTo(9, 0); ctx.lineTo(5, 3); ctx.stroke(); }
  } else if (sceneId === "hospital") {
    ctx.fillRect(-3, -10, 6, 20); ctx.fillRect(-10, -3, 20, 6);
  } else if (["orbit", "mars", "moon"].includes(sceneId)) {
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, -.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, sceneId === "moon" ? 4 : 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -4, 2, 0, Math.PI * 2); ctx.fill();
  } else if (sceneId === "cultivation") {
    ctx.beginPath(); ctx.moveTo(-2, -12); ctx.lineTo(3, -2); ctx.lineTo(1, 10); ctx.lineTo(-3, 13); ctx.lineTo(-4, -2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 1, 13, -.55, .55); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-11, -8); ctx.lineTo(3, -8); ctx.lineTo(11, 0); ctx.lineTo(3, 8); ctx.lineTo(-11, 8); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function chooseCompactCombatMessageBounds(width, height, primaryBounds) {
  const margin = 12;
  const yTop = Math.max(220, Math.min(H - height - 152, H * .285));
  const yBottom = Math.max(yTop, H - height - 164);
  const candidates = [
    { x: W - width - margin, y: yTop, width, height },
    { x: margin, y: yTop, width, height },
    { x: W - width - margin, y: yBottom, width, height },
    { x: margin, y: yBottom, width, height },
  ];
  const zoom = game.camera?.zoom || 1;
  const actors = [game.player, game.boss].filter(Boolean).map((actor) => ({
    x: W / 2 + (actor.x - game.player.x) * zoom,
    y: H / 2 + (actor.y - game.player.y) * zoom,
  }));
  return candidates.reduce((best, candidate) => {
    const score = (rect) => {
      if (combatMessageRectOverlap(rect, primaryBounds, 12)) return -100000;
      const centerX = rect.x + rect.width / 2;
      const centerY = rect.y + rect.height / 2;
      return Math.min(...actors.map((actor) => Math.hypot(centerX - actor.x, centerY - actor.y)), 9999);
    };
    return score(candidate) > score(best) ? candidate : best;
  }, candidates[0]);
}

function drawBanner() {
  const banner = game.banner;
  if (!banner?.time) return;
  if (!Number.isFinite(banner.maxTime)) banner.maxTime = banner.time;
  const reveal = Math.min(1, Math.max(.14, (banner.maxTime - banner.time) * 7));
  const alpha = Math.min(1, banner.time * 1.8, reveal);
  const director = game.combatMessageDirector || { primary: null, deferred: [], fullCards: 0, compactCards: 0, compactBounds: [] };
  const phaseIsPrimary = director.primary === "boss-phase";
  const dangerIsPrimary = !phaseIsPrimary && game.bossWarnings.some((warning) => !warning.detonated && warning.warningRole !== "secondary");
  if (dangerIsPrimary) {
    director.primary = "boss-danger";
    director.worldPrimary = true;
  }
  const accent = game.scene.colors.shot;
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);

  if (phaseIsPrimary || dangerIsPrimary) {
    const width = Math.min(178, W - 28);
    const height = 50;
    const bounds = chooseCompactCombatMessageBounds(width, height, director.primaryBounds);
    director.deferred.push({ type: "battle-banner", text: banner.text });
    director.compactCards += 1;
    director.compactBounds.push(bounds);
    director.overlapFree = !combatMessageRectOverlap(bounds, director.primaryBounds, 8);
    const rail = ctx.createLinearGradient(bounds.x, 0, bounds.x + bounds.width, 0);
    rail.addColorStop(0, "rgba(4,8,13,.94)"); rail.addColorStop(1, colorAlpha(accent, .17));
    ctx.fillStyle = rail; ctx.beginPath(); ctx.roundRect(bounds.x, bounds.y, bounds.width, bounds.height, 5); ctx.fill();
    ctx.fillStyle = accent; ctx.fillRect(bounds.x, bounds.y, 3, bounds.height);
    ctx.strokeStyle = colorAlpha(accent, .58); ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(bounds.x, bounds.y, bounds.width, bounds.height, 5); ctx.stroke();
    drawCombatMessageMotif(game.scene.id, bounds.x + 19, bounds.y + 25, accent, true);
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillStyle = colorAlpha(accent, .92); ctx.font = "850 8px system-ui"; ctx.fillText("战术信息 · 已收束", bounds.x + 37, bounds.y + 12);
    ctx.fillStyle = "#f3f7f8"; ctx.font = "900 11px system-ui"; ctx.fillText(trimCombatMessage(banner.text, bounds.width - 49), bounds.x + 37, bounds.y + 27);
    ctx.fillStyle = "rgba(210,221,226,.7)"; ctx.font = "600 7px system-ui"; ctx.fillText(trimCombatMessage(banner.sub, bounds.width - 49), bounds.x + 37, bounds.y + 40);
    ctx.fillStyle = colorAlpha(accent, .8); ctx.fillRect(bounds.x + 3, bounds.y + height - 2, (bounds.width - 3) * Math.max(0, banner.time / banner.maxTime), 2);
    ctx.restore();
    return;
  }

  director.primary = "battle-banner";
  director.fullCards += 1;
  const width = Math.min(326, W - 34);
  const height = 58;
  const x = (W - width) / 2;
  const y = 157;
  director.primaryBounds = { x, y, width, height };
  const gradient = ctx.createLinearGradient(x, 0, x + width, 0);
  gradient.addColorStop(0, "rgba(3,7,11,.9)"); gradient.addColorStop(.68, "rgba(5,10,15,.84)"); gradient.addColorStop(1, colorAlpha(accent, .2));
  ctx.fillStyle = gradient; ctx.beginPath(); ctx.roundRect(x, y, width, height, 5); ctx.fill();
  ctx.fillStyle = accent; ctx.fillRect(x, y, 4, height);
  ctx.strokeStyle = colorAlpha(accent, .52); ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x, y, width, height, 5); ctx.stroke();
  drawCombatMessageMotif(game.scene.id, x + 27, y + 29, accent);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = colorAlpha(accent, .9); ctx.font = "850 8px system-ui"; ctx.fillText("COMBAT DIRECTIVE · 战场指令", x + 48, y + 13);
  ctx.fillStyle = "#f7f9fa"; ctx.font = "950 15px system-ui"; ctx.fillText(trimCombatMessage(banner.text, width - 62), x + 48, y + 31);
  ctx.fillStyle = "rgba(205,216,221,.76)"; ctx.font = "650 8px system-ui"; ctx.fillText(trimCombatMessage(banner.sub, width - 62), x + 48, y + 46);
  ctx.restore();
}

function drawHomeSilhouettes() {
  const scene = scenes[selectedSceneIndex];
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = scene.colors.shot;
  if (scene.id === "hospital") {
    for (let i = 0; i < 12; i += 1) {
      const x = 16 + i * 36; const y = 220 + (i % 3) * 28;
      ctx.beginPath();ctx.arc(x,y,7+i%3*2,0,Math.PI*2);ctx.fill();
      for(let j=0;j<6;j+=1){const a=j/6*Math.PI*2;ctx.fillRect(x+Math.cos(a)*13-1,y+Math.sin(a)*13-1,2,2);}
    }
  } else if (scene.id === "orbit") {
    for(let i=0;i<8;i+=1){const x=19+i*52;const y=224+(i%3)*31;ctx.beginPath();ctx.moveTo(x+13,y);ctx.lineTo(x-10,y-8);ctx.lineTo(x-5,y);ctx.lineTo(x-10,y+8);ctx.closePath();ctx.fill();}
  } else {
    for (let i = 0; i < 10; i += 1) {
      const x = 18 + i * 41 + Math.sin(ambienceTime * 0.5 + i) * 4;
      const y = 220 + (i % 3) * 17;
      ctx.beginPath();ctx.arc(x,y,9+(i%2)*3,0,Math.PI*2);ctx.fill();ctx.fillRect(x-7,y+7,14,36);
    }
  }
  ctx.restore();
}

function rr(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function shade(hex, amount) {
  const value = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (value >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((value >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (value & 255) + amount));
  return `rgb(${r},${g},${b})`;
}

function colorAlpha(hex, alpha) {
  const value = parseInt(hex.slice(1), 16);
  return `rgba(${value >> 16},${(value >> 8) & 255},${value & 255},${alpha})`;
}

function formatTime(seconds) {
  const safe = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

function getRealmName(level) {
  const realms = ["炼气", "筑基", "金丹", "元婴", "化神", "炼虚", "合体", "大乘", "渡劫"];
  const stages = ["初期", "中期", "后期"];
  const safeLevel = Math.max(1, level);
  const tier = Math.floor((safeLevel - 1) / 3);
  if (tier < realms.length) return `${realms[tier]}${stages[(safeLevel - 1) % 3]}`;
  const immortalRealms = ["散仙", "地仙", "天仙", "真仙", "玄仙", "金仙", "太乙金仙", "大罗金仙", "混元圣境", "道祖境"];
  const immortalTier = tier - realms.length;
  const cycle = Math.floor(immortalTier / immortalRealms.length) + 1;
  const realm = immortalRealms[immortalTier % immortalRealms.length];
  const stage = stages[(safeLevel - 1) % 3];
  return cycle === 1 ? `${realm}${stage}` : `${realm}·${cycle}转${stage}`;
}

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function unlockAudio() {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") audioContext.resume();
}

function renderSettings() {
  if (!ui.settingsModal) return;
  ui.settingsProfile.textContent = PERFORMANCE_PROFILE.name;
  ui.qualityChoices.querySelectorAll("[data-quality]").forEach((button) => {
    button.classList.toggle("active", button.dataset.quality === preferences.quality);
    button.setAttribute("aria-pressed", String(button.dataset.quality === preferences.quality));
  });
  ui.settingsModal.querySelectorAll("[data-setting]").forEach((button) => {
    const enabled = Boolean(preferences[button.dataset.setting]);
    button.classList.toggle("active", enabled);
    button.setAttribute("aria-pressed", String(enabled));
    button.querySelector("i").textContent = enabled ? "开启" : "关闭";
  });
  const cleared = scenes.reduce((sum, scene) => sum + Math.min(LEVELS_PER_SCENE, meta.progress?.[scene.id] || 0), 0);
  ui.settingsDataStatus.textContent = ADMIN_MODE ? "管理员独立存档" : `游客存档 · 已通关 ${cleared}`;
}

function applyPreferences(persist = true) {
  PERFORMANCE_PROFILE = getPerformanceProfile();
  document.documentElement.classList.toggle("reduce-motion", preferences.reduceMotion);
  muted = !preferences.sfx;
  ui.mute.textContent = muted ? "×" : "⌁";
  ui.mute.setAttribute("aria-label", muted ? "开启音效" : "关闭音效");
  if (game) {
    applyPerformanceEnvelope(game.performance, false);
    if (preferences.reduceMotion) game.shake = 0;
  }
  if (persist) savePreferences();
  renderSettings();
}

function openSettings(showPrivacy = false) {
  renderSettings();
  if (showPrivacy) ui.privacyDetails.open = true;
  ui.settingsModal.classList.remove("hidden");
}

function closeSettings() {
  ui.dataResetConfirm.classList.add("hidden");
  ui.settingsModal.classList.add("hidden");
}

function exportLocalSave() {
  const payload = {
    product: "多元防线",
    format: "multiverse-defense-local-backup-v1",
    exportedAt: new Date().toISOString(),
    saveKey: STORAGE_KEY,
    save: meta,
    preferences,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `multiverse-defense-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  showToast("本机存档备份已导出");
}

function clearLocalData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PREFERENCES_KEY);
  } finally {
    location.reload();
  }
}

function vibrateFeedback(pattern) {
  if (!preferences.haptics || preferences.reduceMotion || !navigator.vibrate) return;
  navigator.vibrate(pattern);
}

function setMuted(nextMuted) {
  muted = nextMuted;
  preferences.sfx = !muted;
  ui.mute.textContent = muted ? "×" : "⌁";
  ui.mute.setAttribute("aria-label", muted ? "开启音效" : "关闭音效");
  if (!muted) unlockAudio();
  savePreferences();
  renderSettings();
}

function tone(frequency, duration, type = "sine", volume = 0.03, endMultiplier = 1) {
  if (muted || !audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency * endMultiplier), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function scheduleCombatTone(profile, volume, delay = 0) {
  if (muted || !preferences.sfx || !audioContext || audioContext.state !== "running") return false;
  if (combatAudioState.activeVoices >= combatAudioState.maxVoices) return false;
  let voiceReserved = false;
  try {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime + delay;
    const end = start + profile.duration;
    oscillator.type = profile.type;
    oscillator.frequency.setValueAtTime(profile.frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, profile.frequency * profile.endMultiplier), end);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(.0001, end);
    oscillator.connect(gain).connect(audioContext.destination);
    combatAudioState.activeVoices += 1;
    voiceReserved = true;
    oscillator.onended = () => { combatAudioState.activeVoices = Math.max(0, combatAudioState.activeVoices - 1); };
    oscillator.start(start);
    oscillator.stop(end);
    return true;
  } catch (error) {
    if (voiceReserved) combatAudioState.activeVoices = Math.max(0, combatAudioState.activeVoices - 1);
    return false;
  }
}

function playCombatImpactSound(reaction, material, critical = false, boss = false) {
  combatAudioState.lastReaction = reaction;
  combatAudioState.lastMaterial = material;
  if (muted || !preferences.sfx || !audioContext || audioContext.state !== "running") {
    combatAudioState.suppressed += 1;
    return false;
  }
  const now = performance.now();
  const priority = boss ? 3 : critical ? 2 : reaction === "crush" || reaction === "slash" ? 1 : 0;
  const minGap = LOW_POWER_DEVICE ? 105 : MOBILE_DEVICE ? 76 : 52;
  const elapsed = now - combatAudioState.lastAt;
  if (elapsed < 18 || (elapsed < minGap && priority <= combatAudioState.lastPriority)) {
    combatAudioState.dropped += 1;
    return false;
  }
  const reactionProfile = hitReactionSoundProfiles[reaction] || hitReactionSoundProfiles.ballistic;
  const materialProfile = hitMaterialSoundProfiles[material] || hitMaterialSoundProfiles.flesh;
  const gainScale = (critical ? 1.28 : 1) * (boss ? 1.16 : 1);
  const primaryPlayed = scheduleCombatTone(reactionProfile, .0115 * gainScale);
  const materialPlayed = scheduleCombatTone(materialProfile, .0085 * gainScale, .008);
  if (!primaryPlayed && !materialPlayed) {
    combatAudioState.dropped += 1;
    return false;
  }
  combatAudioState.lastAt = now;
  combatAudioState.lastPriority = priority;
  combatAudioState.played += 1;
  combatAudioState.history.push({ reaction, material, critical: Boolean(critical), boss: Boolean(boss) });
  if (combatAudioState.history.length > 12) combatAudioState.history.shift();
  return true;
}

function frame(now) {
  const targetFps = game?.performance?.targetFps || (LOW_POWER_DEVICE ? 30 : 60);
  const frameInterval = 1000 / targetFps;
  if (now < nextFrameAt - 2) {
    requestAnimationFrame(frame);
    return;
  }
  const rawDt = (now - lastFrame) / 1000 || 0;
  const dt = Math.min(LOW_POWER_DEVICE ? .04 : .034, rawDt);
  lastFrame = now;
  nextFrameAt = now + frameInterval;
  ambienceTime += dt;
  // A visible frame taking over 100 ms is exactly when the governor must react.
  // The old guard skipped adaptation on the worst stalls, leaving quality at 1.
  // Hidden-tab gaps remain ignored so returning to the game does not downgrade it.
  if (game && !document.hidden && rawDt > 0) {
    const performanceState = game.performance;
    const measuredMs = Math.min(200, rawDt * 1000);
    const budgetMs = 1000 / performanceState.targetFps;
    performanceState.frameMs += (measuredMs - performanceState.frameMs) * .1;
    performanceState.slowFrames = measuredMs > budgetMs * 1.22
      ? Math.min(24, performanceState.slowFrames + 1)
      : Math.max(0, performanceState.slowFrames - 1);
    const ceiling = performanceState.qualityCeiling;
    const floor = performanceState.qualityFloor;
    const desiredQuality = performanceState.slowFrames >= 10 ? floor
      : performanceState.slowFrames >= 4 ? Math.max(floor, ceiling * .76)
        : ceiling;
    performanceState.quality += (desiredQuality - performanceState.quality) * .18;
  }
  const workStartedAt = performance.now();
  try {
    if (mode === "playing" && !paused) update(dt);
    render();
  } catch (error) {
    // A single decoded-image or canvas-driver failure must never stop the whole
    // animation loop. Keep the last good frame, recover critical art, then try
    // again on the next scheduled frame.
    renderFailureCount += 1;
    window.__lastRenderFailure = { message: String(error?.message || error), count: renderFailureCount, at: Date.now() };
    if (game) {
      recoverAssetImage(getHeroSprite(game.scene.id, game.player.combatClass.id));
      recoverAssetImage(game.scene.id === "cultivation" ? cultivatorEnemyAtlas : game.scene.id === "city" ? cityZombieAtlas : enemyAtlas);
    }
  } finally {
    if (game) {
      const workCostMs = performance.now() - workStartedAt;
      const performanceState = game.performance;
      performanceState.renderCostMs += (workCostMs - performanceState.renderCostMs) * .16;
      performanceState.peakRenderCostMs = Math.max(performanceState.peakRenderCostMs, workCostMs);
      if (game.ultimate || game.ultimatePresentation) performanceState.ultimatePeakRenderMs = Math.max(performanceState.ultimatePeakRenderMs, workCostMs);
      const workBudgetMs = 1000 / performanceState.targetFps;
      if (workCostMs > workBudgetMs * .82) performanceState.slowFrames = Math.min(24, performanceState.slowFrames + 1);
    }
    requestAnimationFrame(frame);
  }
}

ui.guestLogin.addEventListener("click", () => {
  unlockAudio();
  mode = "home";
  ui.login.classList.add("hidden");
  ui.home.classList.remove("hidden");
  switchHomePanel("command");
  tone(392, .18, "triangle", .035, 1.8);
  if (shouldAutoStartTutorial()) showHomeTutorial(0);
});
document.querySelectorAll("[data-login-provider]").forEach((button) => button.addEventListener("click", () => {
  showToast(`${button.dataset.loginProvider}登录接口已预留，原型阶段请先以游客进入`);
}));
ui.commandTab.addEventListener("click", () => switchHomePanel("command"));
ui.openMap.addEventListener("click", () => switchHomePanel("world"));
ui.quickArmory.addEventListener("click", () => switchHomePanel("armory"));
ui.nextObjective.addEventListener("click", () => openRetentionPanel("daily"));
ui.tutorialReplay.addEventListener("click", () => {
  meta.tutorial.completed = false;
  saveMeta();
  switchHomePanel("command");
  showHomeTutorial(0);
});
ui.tutorialSkip.addEventListener("click", () => {
  if (game?.showcase || shouldAutoStartTutorial()) {
    showToast("首次巅峰战力演练完成后，才会开放正式战斗");
    return;
  }
  completeTutorial(false);
});
ui.start.addEventListener("click", () => openLoadout("main"));
ui.retry.addEventListener("click", () => {
  if (lastRunType === "tutorialShowcase") {
    ui.result.classList.add("hidden");
    startShowcaseTutorial();
    return;
  }
  if (lastRunType === "petDungeon") {
    ui.result.classList.add("hidden");
    returnHome();
    beginPetDungeon();
    return;
  }
  if (lastRunResult?.runType === "main" && lastRunResult.won && lastRunResult.missionLevel === LEVELS_PER_SCENE) {
    const nextSceneIndex = lastRunResult.sceneIndex + 1;
    if (nextSceneIndex < scenes.length) {
      if (!isSceneUnlocked(nextSceneIndex)) {
        returnHome();
        openRetentionPanel("skins");
        return;
      }
      selectScene(nextSceneIndex);
    }
  }
  if (selectedSceneIndex > 0 && !isSceneUnlocked(selectedSceneIndex)) {
    returnHome();
    openRetentionPanel("skins");
    return;
  }
  openLoadout(lastRunType);
});
ui.homeButton.addEventListener("click", returnHome);
ui.previousScene.addEventListener("click", () => selectScene(selectedSceneIndex - 1));
ui.nextScene.addEventListener("click", () => selectScene(selectedSceneIndex + 1));
ui.worldTab.addEventListener("click", () => switchHomePanel("world"));
ui.baseTab.addEventListener("click", () => switchHomePanel("base"));
ui.armoryTab.addEventListener("click", () => switchHomePanel("armory"));
ui.coinStoreButton.addEventListener("click", () => {
  renderCoinStore();
  ui.coinStoreModal.classList.remove("hidden");
});
ui.energyButton.addEventListener("click", () => {
  refreshDailyState();
  if (meta.energy.current >= meta.energy.max) { showToast("体力已满，无需恢复"); return; }
  if (meta.energy.adRestores >= 3) { showToast("今日体力广告恢复次数已用完"); return; }
  openAdDemo(() => {
    meta.energy.current = Math.min(meta.energy.max, meta.energy.current + 3);
    meta.energy.adRestores += 1;
    saveMeta();
    renderHome();
    showToast(`体力已恢复至 ${meta.energy.current}/${meta.energy.max}`);
  }, false);
});
document.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", () => ui.coinStoreModal.classList.add("hidden")));
document.querySelector("[data-close-retention]").addEventListener("click", () => ui.retentionModal.classList.add("hidden"));
document.querySelectorAll("[data-retention-panel]").forEach((button) => button.addEventListener("click", () => openRetentionPanel(button.dataset.retentionPanel)));
document.querySelector("[data-close-loadout]").addEventListener("click", () => ui.loadoutModal.classList.add("hidden"));
ui.freeCoinAdButton.addEventListener("click", () => openAdDemo(() => {
  meta.coins += 80;
  saveMeta();
  renderHome();
  showToast("广告奖励到账 ◆80");
}));
ui.claimAdReward.addEventListener("click", () => {
  if (!pendingAdReward || ui.claimAdReward.disabled) return;
  const pending = pendingAdReward;
  pendingAdReward = null;
  if (pending.usesDailyLimit) {
    meta.adState.watched += 1;
  }
  refreshDailyState();
  meta.daily.ads += 1;
  saveMeta();
  ui.adModal.classList.add("hidden");
  pending.reward();
});
ui.reviveAdButton.addEventListener("click", () => {
  ui.reviveModal.classList.add("hidden");
  if (game?.pendingPetRevive) {
    openAdDemo(() => {
      if (!game) return;
      game.pendingPetRevive = false;
      game.petReviveUsed = true;
      game.petRescueOverdrive = true;
      game.health = game.maxHealth;
      game.player.damage *= 1.82;
      game.player.fireInterval *= .72;
      game.player.moveSpeed *= 1.12;
      game.pulseTimer = 0;
      game.enemies = game.enemies.filter((enemy) => enemy.type === "boss" || Math.hypot(enemy.x - game.player.x, enemy.y - game.player.y) > 250);
      game.shockwaves.push({ x: game.player.x, y: game.player.y, radius: 12, maxRadius: 360, life: 1.1, color: "#ffca72" });
      game.banner = { text: "灵契救援 · 超限共鸣", sub: "满血复活 · 伤害 +82% · 攻速 +39% · 大招已刷新", time: 3.6 };
      paused = false;
    }, false, { title: "灵宠试炼救援", icon: "狐", headline: "灵契超限共鸣", detail: "本局复活并获得决定性战力增幅", claimLabel: "复活并共鸣" });
    return;
  }
  if (game?.pendingDivineRevive) {
    const classId = game.player.combatClass.id;
    const definition = divineGearDefinitions[classId];
    openAdDemo(() => {
      if (!game) return;
      grantDivineGearUnlock(classId);
      game.pendingDivineRevive = false;
      activateDivineRescueOverdrive();
      paused = false;
    }, false, {
      title: "终章救援 · 永久神器",
      icon: definition.icon,
      headline: `${definition.name}完全解放`,
      detail: "永久解锁 + 满血复活 + 本局横推神威",
      claimLabel: "解锁并复活",
    });
    return;
  }
  openAdDemo(() => {
    if (!game) return;
    game.lives = 1;
    game.health = game.maxHealth;
    game.enemies = game.enemies.filter((enemy) => Math.hypot(enemy.x - game.player.x, enemy.y - game.player.y) > 260);
    paused = false;
    game.banner = { text: "逆命重生", sub: "一道命数已重塑", time: 2.5 };
  }, false);
});
ui.endEndlessButton.addEventListener("click", () => {
  ui.reviveModal.classList.add("hidden");
  if (game) game.pendingDivineRevive = false;
  if (game) game.pendingPetRevive = false;
  finishGame(false);
});
ui.pause.addEventListener("click", () => togglePause());
ui.pauseResume.addEventListener("click", () => togglePause(false));
ui.pauseSettings.addEventListener("click", () => openSettings());
ui.pauseExit.addEventListener("click", () => {
  if (game?.showcase) {
    togglePause(false);
    showToast("巅峰战力演练完成后会自动回到正式第一关");
    return;
  }
  pointerMove.active = false;
  if (game) game.move = { x: 0, y: 0 };
  returnHome();
  showToast("已退出本局，未结算战斗收益");
});
let lastTouchPulseAt = 0;
ui.pulse.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse") return;
  event.preventDefault();
  event.stopPropagation();
  lastTouchPulseAt = performance.now();
  activatePulse();
});
ui.pulse.addEventListener("click", () => {
  if (performance.now() - lastTouchPulseAt > 450) activatePulse();
});
ui.unequipAllGear.addEventListener("click", unequipAllGear);
ui.mute.addEventListener("click", () => {
  setMuted(!muted);
});
ui.settingsButton.addEventListener("click", () => openSettings());
ui.privacyLink.addEventListener("click", () => openSettings(true));
ui.settingsModal.querySelector("[data-close-settings]").addEventListener("click", closeSettings);
ui.settingsModal.addEventListener("click", (event) => {
  if (event.target === ui.settingsModal) closeSettings();
});
ui.qualityChoices.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quality]");
  if (!button || !["auto", "smooth", "quality"].includes(button.dataset.quality)) return;
  preferences.quality = button.dataset.quality;
  applyPreferences();
  showToast(`画质已切换为${button.querySelector("b").textContent}模式`);
});
ui.settingsModal.querySelectorAll("[data-setting]").forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.dataset.setting;
    preferences[key] = !preferences[key];
    if (key === "sfx" && preferences.sfx) unlockAudio();
    applyPreferences();
  });
});
ui.exportSave.addEventListener("click", exportLocalSave);
ui.resetSave.addEventListener("click", () => ui.dataResetConfirm.classList.remove("hidden"));
ui.cancelReset.addEventListener("click", () => ui.dataResetConfirm.classList.add("hidden"));
ui.confirmReset.addEventListener("click", clearLocalData);

function updatePointerMovement(event) {
  if (!game || mode !== "playing" || paused) return;
  if (event.pointerType !== "mouse" && pointerMove.touchId !== event.pointerId) return;
  const coalesced = typeof event.getCoalescedEvents === "function" ? event.getCoalescedEvents() : null;
  const sample = coalesced?.length ? coalesced[coalesced.length - 1] : event;
  const rect = canvas.getBoundingClientRect();
  const inside = sample.clientX >= rect.left && sample.clientX <= rect.right && sample.clientY >= rect.top && sample.clientY <= rect.bottom;
  if (!inside) {
    if (event.pointerType === "mouse") { pointerMove.active = false; game.move = { x: 0, y: 0 }; }
    return;
  }
  if (event.cancelable) event.preventDefault();
  pointerMove.x = (sample.clientX - rect.left) / rect.width * W;
  pointerMove.y = (sample.clientY - rect.top) / rect.height * H;
  pointerMove.active = true;
  pointerMove.lastInputAt = performance.now();
  const touch = event.pointerType !== "mouse";
  pointerMove.touchMode = touch;
  let dx = pointerMove.x - (touch ? pointerMove.originX : W / 2);
  let dy = pointerMove.y - (touch ? pointerMove.originY : H / 2);
  let distance = Math.hypot(dx, dy);
  if (touch && distance > 68) {
    const overflow = distance - 68;
    pointerMove.originX += dx / distance * overflow;
    pointerMove.originY += dy / distance * overflow;
    dx = pointerMove.x - pointerMove.originX;
    dy = pointerMove.y - pointerMove.originY;
    distance = Math.hypot(dx, dy);
  }
  const deadZone = touch ? 4 : 34;
  const strength = Math.min(1, Math.max(0, (distance - deadZone) / (touch ? 34 : 125)));
  game.move.x = distance > deadZone ? dx / distance * strength : 0;
  game.move.y = distance > deadZone ? dy / distance * strength : 0;
}

window.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" || event.target.closest("button, .modal, .upgrade-card")) return;
  pointerMove.touchId = event.pointerId;
  const rect = canvas.getBoundingClientRect();
  pointerMove.originX = (event.clientX - rect.left) / rect.width * W;
  pointerMove.originY = (event.clientY - rect.top) / rect.height * H;
  pointerMove.x = pointerMove.originX;
  pointerMove.y = pointerMove.originY;
  try { canvas.setPointerCapture?.(event.pointerId); } catch (error) { /* Synthetic and embedded browsers may reject capture; window listeners remain active. */ }
  updatePointerMovement(event);
});
window.addEventListener("pointermove", updatePointerMovement);
window.addEventListener("pointerup", (event) => {
  if (event.pointerId !== pointerMove.touchId) return;
  pointerMove.touchId = null;
  pointerMove.active = false;
  if (game) game.move = { x: 0, y: 0 };
});
window.addEventListener("pointercancel", (event) => {
  if (event.pointerId !== pointerMove.touchId) return;
  pointerMove.touchId = null;
  pointerMove.active = false;
  if (game) game.move = { x: 0, y: 0 };
});

window.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"].includes(event.code)) {
    movementKeys.add(event.code);
    event.preventDefault();
  }
  if (event.code === "Space") {
    event.preventDefault();
    activatePulse();
  }
  if (event.key.toLowerCase() === "p") togglePause();
});
window.addEventListener("keyup", (event) => movementKeys.delete(event.code));

document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "playing" && !paused) togglePause(true);
});

if (QA_MODE) {
  window.__zombieGame = {
    snapshot: () => game ? {
      mode,
      selection: { sceneIndex: selectedSceneIndex, level: selectedLevel },
      lastRunResult: lastRunResult ? { ...lastRunResult } : null,
      elapsed: game.elapsed,
      wave: game.wave,
      health: game.health,
      enemies: game.enemies.length,
      kills: game.kills,
      level: game.player.level,
      realm: game.scene.endless ? getRealmName(game.player.level) : null,
      lives: game.lives,
      corpses: game.corpses.length,
      corpseStates: game.corpses.slice(-8).map((corpse) => ({
        sceneId: corpse.sceneId,
        type: corpse.type,
        deathMode: corpse.deathMode,
        progress: Number((1 - corpse.life / corpse.maxLife).toFixed(2)),
        poseRendered: Boolean(corpse.poseRendered),
        residueRendered: Boolean(corpse.residueRendered),
      })),
      enemyHitReactions: game.enemies.filter((enemy) => enemy.hitReactionTimer > 0).slice(-12).map((enemy) => ({
        id: enemy.id,
        type: enemy.type,
        reaction: enemy.hitReaction,
        material: enemy.hitMaterial,
        strength: Number((enemy.hitReactionStrength || 0).toFixed(2)),
        rendered: Boolean(enemy.hitReactionRendered),
      })),
      enemyLocomotion: {
        moving: game.enemies.filter((enemy) => enemy.isMoving).length,
        articulated: game.enemies.filter((enemy) => enemy.locomotionPoseRendered).length,
        planted: game.enemies.filter((enemy) => enemy.footPlantRendered).length,
        budget: LOW_POWER_DEVICE ? 10 : 20,
        samples: game.enemies.filter((enemy) => enemy.locomotionPoseRendered).slice(0, 8).map((enemy) => ({
          type: enemy.type,
          moving: Boolean(enemy.isMoving),
          speed: Number((enemy.motionSpeed || 0).toFixed(1)),
          phase: Number((enemy.walkPhase || 0).toFixed(2)),
        })),
      },
      enemyMelee: {
        profile: { ...getEnemyMeleeAttackProfile() },
        posing: game.enemies.filter((enemy) => enemy.meleeAttackPoseRendered).length,
        cues: game.enemies.filter((enemy) => enemy.meleeCueRendered).length,
        actions: game.enemies.filter((enemy) => enemy.meleeActionRendered).length,
        stages: game.enemies.filter((enemy) => enemy.meleeAttackPoseRendered).map((enemy) => enemy.meleeAttackStageRendered),
        impact: game.lastEnemyMeleeImpact ? {
          name: game.lastEnemyMeleeImpact.attackName,
          sceneId: game.lastEnemyMeleeImpact.sceneId,
          fx: game.lastEnemyMeleeImpact.fx,
          rendered: Boolean(game.lastEnemyMeleeImpact.rendered),
          active: game.impactBursts.includes(game.lastEnemyMeleeImpact),
        } : null,
      },
      impactMaterials: [...new Set(game.impactBursts.map((burst) => burst.material).filter(Boolean))],
      xpDrops: game.xpDrops.length,
      gearDrops: game.gearDrops.length,
      lootCount: game.loot.length,
      gearPickup: game.lastGearPickup ? {
        ...game.lastGearPickup,
        overlayRendered: Boolean(game.gearPickupFx?.rendered),
        active: Boolean(game.gearPickupFx),
      } : null,
      upgradeFeedback: game.lastUpgradeFeedback ? {
        id: game.lastUpgradeFeedback.id,
        name: game.lastUpgradeFeedback.name,
        rank: game.lastUpgradeFeedback.rank,
        path: game.lastUpgradeFeedback.path,
        deltas: game.lastUpgradeFeedback.deltas,
        awakenedSynergy: game.lastUpgradeFeedback.awakenedSynergy,
        rendered: Boolean(game.lastUpgradeFeedback.rendered),
        auraRendered: Boolean(game.lastUpgradeFeedback.auraRendered),
        active: game.upgradeFeedback === game.lastUpgradeFeedback,
      } : null,
      position: { x: game.player.x, y: game.player.y },
      director: game.director,
      pacing: {
        newPlayerRamp: game.newPlayerRamp,
        openingGrace: Number(game.openingGrace.toFixed(1)),
        cueShown: game.pacingCueShown,
        initialEnemyCount: game.initialEnemyCount,
        missionTarget: game.missionTarget,
        waveSeconds: game.waveSeconds,
        incursion: game.openingSequence ? {
          code: game.openingSequence.profile.code,
          motif: game.openingSequence.profile.motif,
          stage: game.openingSequence.stage,
          time: Number(game.openingSequence.time.toFixed(2)),
          entryCount: game.openingSequence.entryCount,
          rendered: Boolean(game.openingSequence.rendered),
          motifRendered: Boolean(game.openingSequence.motifRendered),
          entrantsRendered: game.enemies.filter((enemy) => enemy.openingEntryRendered).length,
        } : null,
      },
      performance: {
        profile: PERFORMANCE_PROFILE.name,
        quality: Number(game.performance.quality.toFixed(2)),
        qualityCeiling: game.performance.qualityCeiling,
        qualityFloor: game.performance.qualityFloor,
        slowFrames: game.performance.slowFrames,
        frameMs: Number(game.performance.frameMs.toFixed(1)),
        renderCostMs: Number(game.performance.renderCostMs.toFixed(2)),
        peakRenderCostMs: Number(game.performance.peakRenderCostMs.toFixed(2)),
        ultimatePeakRenderMs: Number(game.performance.ultimatePeakRenderMs.toFixed(2)),
        targetFps: game.performance.targetFps,
        backgroundMode: game.performance.backgroundMode || "procedural",
        limits: { ...EFFECT_LIMITS },
        dynamicLimits: Object.fromEntries(Object.keys(EFFECT_LIMITS).map((key) => [key, getDynamicEffectLimit(key)])),
      },
      assetWarm: { ...sceneAssetWarmReport },
      controls: {
        active: pointerMove.active,
        touchMode: pointerMove.touchMode,
        touchId: pointerMove.touchId,
        move: { x: Number(game.move.x.toFixed(2)), y: Number(game.move.y.toFixed(2)) },
        ultimateActive: Boolean(game.ultimate),
      },
      ultimatePresentation: game.ultimatePresentation ? {
        signatureId: game.ultimatePresentation.signatureId,
        sceneId: game.ultimatePresentation.sceneId,
        classId: game.ultimatePresentation.classId,
        motif: game.ultimatePresentation.motif,
        stage: game.ultimatePresentation.stage,
        rendered: Boolean(game.ultimatePresentation.rendered),
        heroRendered: Boolean(game.ultimatePresentation.heroRendered),
        motifRendered: Boolean(game.ultimatePresentation.motifRendered),
      } : null,
      bossDanger: {
        active: game.bossWarnings.length,
        overlayRendered: game.bossWarnings.some((warning) => warning.overlayRendered),
        motifRendered: game.bossWarnings.some((warning) => warning.motifRendered),
        bridgeRendered: game.bossWarnings.some((warning) => warning.bridgeRendered),
        bridgeOriginRendered: game.bossWarnings.some((warning) => warning.bridgeOriginRendered),
        bridgeMotifs: [...new Set(game.bossWarnings.map((warning) => warning.bridgeMotif).filter(Boolean))],
        impactBridges: game.bossAttackBridges.length,
        impactConnected: game.bossAttackBridges.some((bridge) => bridge.impactConnected && bridge.bridgeRendered),
        hierarchy: {
          primary: game.bossWarnings.filter((warning) => warning.warningRole !== "secondary" && warning.primaryLabelRendered).length,
          secondary: game.bossWarnings.filter((warning) => warning.warningRole === "secondary").length,
          compactSecondary: game.bossWarnings.filter((warning) => warning.secondaryCueRendered).length,
          clearCores: game.bossWarnings.filter((warning) => warning.clearCoreRendered).length,
          interiorLabels: game.bossWarnings.filter((warning) => warning.coreTextRendered).length,
          totalWeight: Number(game.bossWarnings.reduce((sum, warning) => sum + (warning.overlayWeight || 0), 0).toFixed(2)),
        },
        impactHierarchy: {
          primaryCrowns: game.bossWarnings.filter((warning) => warning.impactCrownRendered).length,
          secondarySeams: game.bossWarnings.filter((warning) => warning.impactSeamRendered).length,
          clearCores: game.bossWarnings.filter((warning) => warning.impactClearCoreRendered).length,
          fullWhiteOutlines: game.bossWarnings.filter((warning) => warning.fullImpactOutlineRendered).length,
          groundWeight: Number(game.bossWarnings.reduce((sum, warning) => sum + (warning.impactWeight || 0), 0).toFixed(2)),
          overlayWeight: Number(game.bossWarnings.reduce((sum, warning) => sum + (warning.impactOverlayWeight || 0), 0).toFixed(2)),
          particles: game.particles.length,
          particlesBehindActors: game.particles.filter((particle) => particle.bossImpact).length,
          shockwaves: game.shockwaves.length,
        },
        telegraphs: [...new Set(game.bossWarnings.map((warning) => warning.telegraph).filter(Boolean))],
        timeRemaining: Number(Math.max(0, game.bossWarnings[0]?.delay || 0).toFixed(2)),
      },
      bossPhase: game.boss ? {
        phase: game.boss.bossPhase || 1,
        name: getBossPhaseName(game.boss.bossPhase || 1),
        transition: Number((game.boss.phaseTransition || 0).toFixed(2)),
        strikeCount: game.bossWarnings.filter((warning) => warning.sourceId === game.boss.id).length,
        signature: getBossSignature().type,
        actionName: getBossSignature().action,
        action: Number((game.boss.bossActionAnim || 0).toFixed(2)),
        actionMotion: getBossSignature().motion,
        actionPose: getBossActionPose(game.boss).stage,
        actionProgress: Number(getBossActionPose(game.boss).progress.toFixed(2)),
        reaction: Number((game.boss.bossReaction || 0).toFixed(2)),
        overlayRendered: Boolean(game.bossPhaseOverlayRendered),
        damageStage: game.boss.bossDamageStage || 0,
        damageMode: getBossDamageProfile().mode,
        damageLabel: getBossDamageProfile().label,
        damageRendered: Boolean(game.boss.bossDamageRendered && game.boss.bossDamageBackRendered && game.boss.bossDamageFrontRendered),
      } : null,
      combatMessageDirector: game.combatMessageDirector ? {
        primary: game.combatMessageDirector.primary,
        deferred: game.combatMessageDirector.deferred.map((message) => message.type),
        fullCards: game.combatMessageDirector.fullCards,
        compactCards: game.combatMessageDirector.compactCards,
        overlapFree: game.combatMessageDirector.overlapFree,
        primaryBounds: game.combatMessageDirector.primaryBounds,
        compactBounds: game.combatMessageDirector.compactBounds,
        worldPrimary: game.combatMessageDirector.worldPrimary,
        theme: game.combatMessageDirector.theme,
      } : null,
      actorClarity: game.actorClarity ? { ...game.actorClarity } : null,
      bossCinematic: game.bossCinematic ? {
        type: game.bossCinematic.type,
        phase: game.bossCinematic.phase,
        theme: game.bossCinematic.theme,
        motif: game.bossCinematic.motif,
        progress: Number((game.bossCinematic.time / Math.max(.01, game.bossCinematic.duration)).toFixed(2)),
        cameraRendered: Boolean(game.bossCinematic.cameraRendered),
        overlayRendered: Boolean(game.bossCinematic.overlayRendered),
        motifRendered: Boolean(game.bossCinematic.motifRendered),
        groundRendered: Boolean(game.bossCinematic.groundRendered),
        bossRendered: Boolean(game.bossCinematic.bossRendered),
        focusBlend: Number((game.bossCinematic.focusBlend || 0).toFixed(2)),
      } : null,
      victorySequence: game.victorySequence ? {
        stage: game.victorySequence.stage,
        time: Number(game.victorySequence.time.toFixed(2)),
        duration: game.victorySequence.duration,
        initialDrops: game.victorySequence.initialDrops,
        absorbed: game.victorySequence.absorbed,
        xpValue: game.victorySequence.xpValue,
        overlayRendered: Boolean(game.victorySequence.overlayRendered),
        demiseMode: game.bossDemise?.defeatMode || null,
      } : null,
      enemySkills: {
        theme: game.scene.id,
        ranged: getEnemySkillTheme().rangedName,
        caster: getEnemySkillTheme().casterName,
        projectiles: game.enemyProjectiles.map((projectile) => ({ style: projectile.style, effect: projectile.effect, sceneId: projectile.sceneId })),
      },
      enemyTelegraphs: {
        active: game.enemies.filter((enemy) => enemy.attackWindup > 0).length,
        ranged: game.enemies.filter((enemy) => enemy.attackWindup > 0 && ["ranged", "caster"].includes(enemy.type)).length,
        melee: game.enemies.filter((enemy) => enemy.attackWindup > 0 && !["ranged", "caster"].includes(enemy.type)).length,
        maxProgress: Number(game.enemies.reduce((maximum, enemy) => Math.max(maximum, enemy.attackWindupMax > 0 && enemy.attackWindup > 0 ? 1 - enemy.attackWindup / enemy.attackWindupMax : 0), 0).toFixed(2)),
      },
      playerDamage: {
        flash: Number((game.player.damageFlash || 0).toFixed(2)),
        direction: Number((game.player.damageDirection || 0).toFixed(2)),
        lastDamage: game.player.lastDamage || 0,
        invulnerable: Number(game.invulnerable.toFixed(2)),
      },
      combatClass: game.player.combatClass.id,
      themeCombat: {
        id: game.scene.id,
        name: getThemeCombatProfile().name,
        motif: getThemeCombatProfile().motif,
        atlasCell: getThemeCombatProfile().atlas,
        atlasState: themeVfxAtlas.dataset.assetState || "unknown",
        themedBullets: game.bullets.filter((bullet) => bullet.themeId === game.scene.id).length,
        themedImpacts: game.impactBursts.filter((burst) => burst.sceneId === game.scene.id).length,
        silhouetteImpacts: game.impactBursts.filter((burst) => burst.themeSilhouetteRendered).length,
        contactCores: game.impactBursts.filter((burst) => burst.themeContactCoreRendered).length,
        silhouettes: [...new Set(game.impactBursts.map((burst) => burst.themeSilhouette).filter(Boolean))],
        coreThemes: [...new Set(game.impactBursts.map((burst) => burst.themeContactCore).filter(Boolean))],
        criticalAccents: game.impactBursts.filter((burst) => burst.criticalAccentTheme).length,
        criticalAccentThemes: [...new Set(game.impactBursts.map((burst) => burst.criticalAccentTheme).filter(Boolean))],
        terrainMarked: game.lastThemeScarAt > -90,
      },
      projectileEvolution: {
        ...getProjectileEvolutionState(game.player),
        signature: getActiveEvolutionSignatureProfile(game.scene.id, game.player.combatClass.id, game.player),
        signatureRenders: { ...game.evolutionSignatureRenders },
        projectileRenderedTier: game.projectileEvolutionRendered || 0,
        impactRenderedTier: game.evolutionImpactRendered || 0,
        activeBulletTiers: [...new Set(game.bullets.map((bullet) => bullet.evolutionTier || 0))].sort(),
        terrainScar: game.bossScars.some((scar) => scar.source === "weapon"),
        evolutionTerrainScar: game.lastEvolutionScarAt > -90,
      },
      rangerFinisher: game.lastRangerFinisher ? {
        signature: game.lastRangerFinisher.signature,
        name: game.lastRangerFinisher.name,
        derivedStyle: game.lastRangerFinisher.derivedStyle || null,
        rendered: Boolean(game.lastRangerFinisher.rendered),
        active: game.rangerFinisher === game.lastRangerFinisher,
      } : null,
      playerVisual: {
        mode: game.playerVisualMode || "pending",
        renderFailures: renderFailureCount,
        assetState: getHeroSprite(game.scene.id, game.player.combatClass.id)?.dataset.assetState || "unknown",
      },
      attackPose: {
        sequence: game.player.attackSequence || 0,
        stage: game.player.attackStageRendered || "idle",
        active: game.player.attackAnim > 0,
        progress: Number(Math.max(0, Math.min(1, 1 - game.player.attackAnim)).toFixed(2)),
        rendered: Boolean(game.player.attackPoseRendered),
        footPlantRendered: Boolean(game.player.attackFootPlantRendered),
      },
      branch: game.player.branchFocus,
      derivedStyle: game.player.derivedStyle,
      derivedMechanics: {
        attackCount: game.player.derivedAttackCount,
        charge: game.player.derivedCharge,
        interval: getDerivedProcInterval(game.player.derivedStyle),
        assassinReturns: game.player.assassinReturns,
        zones: game.derivedZones.map((zone) => ({
          radius: Number(zone.radius.toFixed(1)),
          pulses: zone.pulses,
          rendered: Boolean(zone.rendered),
          remaining: Number(zone.time.toFixed(2)),
        })),
        last: game.lastDerivedMechanic ? { ...game.lastDerivedMechanic } : null,
      },
      synergy: game.player.activeSynergy?.synergy || null,
      boss: game.boss ? game.boss.hp : null,
      divine: { active: game.divineTrialActive, awakening: game.divineAwakening, bullets: game.bullets.filter((bullet) => bullet.divineWeapon).length },
      cosmetics: { equipped: meta.skins.equipped, owned: [...meta.skins.owned], preview: selectedSkinPreviewId, coins: meta.coins },
      terrainFx: {
        scars: game.bossScars.length,
        latestType: game.bossScars.at(-1)?.type || null,
        latestSource: game.bossScars.at(-1)?.source || null,
        cinematic: Boolean(game.cinematicImpact),
        shockwaves: game.shockwaves.length,
      },
      accessibilityFx: {
        reduceMotion: preferences.reduceMotion,
        impactIntensity: game.cinematicImpact ? Number(game.cinematicImpact.intensity.toFixed(2)) : 0,
        impactThemeMark: Boolean(game.cinematicImpact?.themeMarkRendered),
        bossShock: Number(game.bossShock.toFixed(2)),
        renderedShake: preferences.reduceMotion ? 0 : Number(game.shake.toFixed(2)),
      },
      combatAudio: {
        enabled: preferences.sfx && !muted,
        contextState: audioContext?.state || "unavailable",
        activeVoices: combatAudioState.activeVoices,
        maxVoices: combatAudioState.maxVoices,
        played: combatAudioState.played,
        dropped: combatAudioState.dropped,
        suppressed: combatAudioState.suppressed,
        lastReaction: combatAudioState.lastReaction,
        lastMaterial: combatAudioState.lastMaterial,
        history: combatAudioState.history.slice(-8),
      },
    } : { mode, cosmetics: { equipped: meta.skins.equipped, owned: [...meta.skins.owned], preview: selectedSkinPreviewId, coins: meta.coins } },
    skipToBoss: () => { if (game) game.elapsed = game.waveSeconds * 5; },
    grantLevel: () => { if (game) gainXp(game.player.xpNeeded); },
    forceDeath: () => { if (game) { game.health = 0; handlePlayerDeath(); } },
    forceUltimateImpact: () => {
      if (!game) return;
      game.pulseTimer = 0;
      activatePulse();
      if (game.ultimate?.family === "impact") game.ultimate.time = 1.04;
      else if (game.ultimate?.family === "field") game.ultimate.time = 1.44;
      else if (game.ultimate?.family === "barrage") for (const strike of game.airstrikes) strike.delay = Math.min(strike.delay, .08);
    },
    resetPerformancePeaks: () => {
      if (!game) return;
      game.performance.peakRenderCostMs = 0;
      game.performance.ultimatePeakRenderMs = 0;
    },
    forceThemeImpact: () => {
      if (!game) return;
      const theme = getThemeCombatProfile();
      const x = game.player.x + 72;
      const y = game.player.y - 8;
      game.impactBursts.push({ x, y, color: theme.primary, accent: theme.secondary, fx: game.player.combatClass.fx, angle: 0, sceneId: game.scene.id, classId: game.player.combatClass.id, life: .48, maxLife: .48, critical: true, seed: game.elapsed + .31 });
      game.lastThemeScarAt = game.elapsed;
      createTerrainDeformation(x, y, 34, { source: "weapon", type: theme.scar, color: theme.secondary, intensity: .42, life: 8, cinematic: false });
    },
    forceHeroFallback: (active = true) => {
      if (!game) return;
      const sprite = getHeroSprite(game.scene.id, game.player.combatClass.id);
      sprite.dataset.qaForceFallback = String(Boolean(active));
      if (!active) recoverAssetImage(sprite);
    },
    forceAttackPose: (attack = .62) => {
      if (!game) return;
      game.player.attackAnim = Math.max(.01, Math.min(.99, Number(attack) || .62));
      game.player.attackSequence = (game.player.attackSequence || 0) + 1;
      game.player.attackPoseRendered = false;
      game.player.attackFootPlantRendered = false;
    },
  };
}

async function bootGame() {
  applyPreferences(false);
  await purgeLegacyAssetCaches();
  await preloadAllGameAssets();
  await purgeLegacyAssetCaches();
  renderHome();
  if (QA_MODE || ADMIN_MODE) {
    ui.login.classList.add("hidden");
    ui.home.classList.remove("hidden");
    switchHomePanel("command");
  }
  lastFrame = performance.now();
  nextFrameAt = lastFrame;
  requestAnimationFrame(frame);
}

bootGame();
