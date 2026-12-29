import * as THREE from "three";

const mount = document.querySelector("#scene");
const speedLabel = document.querySelector("#speed");
const regionLabel = document.querySelector("#region");
const statusLabel = document.querySelector("#flight-status");
const flightAssistValue = document.querySelector("#flight-assist-value");
const stationDockPrompt = document.querySelector("#station-dock-prompt");
const stationDockName = document.querySelector("#station-dock-name");
const dockStationButton = document.querySelector("#dock-station-button");
const stationPanel = document.querySelector("#station-panel");
const stationTitle = document.querySelector("#station-title");
const stationCredits = document.querySelector("#station-credits");
const stationRefuelButton = document.querySelector("#station-refuel");
const stationSellOreButton = document.querySelector("#station-sell-ore");
const stationServiceStatus = document.querySelector("#station-service-status");
const stationLaunchButton = document.querySelector("#station-launch");
const stationCloseButton = document.querySelector("#station-close");
const loading = document.querySelector("#loading");
const landingButton = document.querySelector("#landing-assist");
const exitButton = document.querySelector("#exit-ship");
const enterButton = document.querySelector("#enter-ship");
const cameraButton = document.querySelector("#camera-toggle");
const cameraModeLabel = document.querySelector("#camera-mode-label");
const cameraZoomInButton = document.querySelector("#camera-zoom-in");
const cameraZoomOutButton = document.querySelector("#camera-zoom-out");
const hint = document.querySelector("#hint");
const mainMenu = document.querySelector("#main-menu");
const singlePlayerButton = document.querySelector("#single-player");
let gameStarted = false;

const saveSelector = document.querySelector("#save-selector");
const saveSlotList = document.querySelector("#save-slot-list");
const saveSelectorBack = document.querySelector("#save-selector-back");
const saveGameButton = document.querySelector("#save-game-button");
const exportSavesButton = document.querySelector("#export-saves-button");
const importSavesButton = document.querySelector("#import-saves-button");
const importSavesFile = document.querySelector("#import-saves-file");
const saveTransferStatus = document.querySelector("#save-transfer-status");
const shipBuilderButton=document.querySelector("#ship-builder-button"),shipPicker=document.querySelector("#ship-picker"),shipPickerList=document.querySelector("#ship-picker-list"),shipPickerBuilder=document.querySelector("#ship-picker-builder"),shipPickerBack=document.querySelector("#ship-picker-back");let pendingNewSaveSlot=null;
shipBuilderButton.onclick=()=>location.href="./ship-builder.html";shipPickerBuilder.onclick=()=>location.href="./ship-builder.html";shipPickerBack.onclick=()=>{shipPicker.hidden=true;saveSelector.hidden=false};

singlePlayerButton.addEventListener("click", () => {
  renderSaveSlots();
  saveSelector.hidden = false;
});
saveSelectorBack.addEventListener("click", () => {
  saveSelector.hidden = true;
});

// Local faction creator prototype. These records stay in this browser only;
// shared multiplayer storage and the 1,000 CR creation fee come later.
const settingsButton = document.querySelector("#settings-button");
const settingsPanel = document.querySelector("#settings-panel");
const settingsBack = document.querySelector("#settings-back");
const createFactionOpen = document.querySelector("#create-faction-open");
const factionPanel = document.querySelector("#faction-panel");
const factionBack = document.querySelector("#faction-back");
const factionForm = document.querySelector("#faction-form");
const factionNameInput = document.querySelector("#faction-name");
const factionTagInput = document.querySelector("#faction-tag");
const factionList = document.querySelector("#faction-list");
const FACTION_STORAGE_KEY = "starforge-local-factions-v1";

function readLocalFactions() {
  try {
    const data = JSON.parse(localStorage.getItem(FACTION_STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
function renderLocalFactions() {
  factionList.replaceChildren();
  const factions = readLocalFactions();
  if (!factions.length) {
    const empty = document.createElement("p");
    empty.className = "faction-empty";
    empty.textContent = "No factions created on this device yet.";
    factionList.append(empty);
    return;
  }
  factions.forEach(faction => {
    const card = document.createElement("article");
    card.className = "faction-entry";
    const title = document.createElement("div");
    title.className = "faction-entry-title";
    const name = document.createElement("strong");
    name.textContent = faction.name;
    const tag = document.createElement("span");
    tag.textContent = "[" + faction.tag + "]";
    title.append(name, tag);
    const description = document.createElement("p");
    description.textContent = faction.description;
    const details = document.createElement("small");
    details.textContent = "JOINING COST · " + faction.cost.toLocaleString() + " CR" + (faction.discord ? " · DISCORD LINK ADDED" : "");
    card.append(title, description, details);
    if (faction.discord) {
      const link = document.createElement("a");
      link.href = faction.discord;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "OPEN DISCORD";
      card.append(link);
    }
    factionList.append(card);
  });
}
settingsButton.addEventListener("click", () => {
  settingsPanel.hidden = false;
});
settingsBack.addEventListener("click", () => {
  settingsPanel.hidden = true;
});
createFactionOpen.addEventListener("click", () => {
  settingsPanel.hidden = true;
  factionPanel.hidden = false;
  renderLocalFactions();
});
factionBack.addEventListener("click", () => {
  factionPanel.hidden = true;
  settingsPanel.hidden = false;
});
factionTagInput.addEventListener("input", () => {
  factionTagInput.value = factionTagInput.value.replace(/[^a-z]/gi, "").toUpperCase().slice(0, 3);
});
factionForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = factionNameInput.value.trim();
  const tag = factionTagInput.value.trim().toUpperCase();
  const description = document.querySelector("#faction-description").value.trim();
  const discordRaw = document.querySelector("#faction-discord").value.trim();
  const costRaw = document.querySelector("#faction-cost").value.trim();
  if (!name || !description || !/^[A-Z]{3}$/.test(tag)) return;
  let discord = "";
  if (discordRaw) {
    try {
      const parsed = new URL(discordRaw);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("Invalid protocol");
      discord = parsed.href;
    } catch {
      alert("Enter a valid Discord invite URL, or leave the field blank.");
      return;
    }
  }
  const cost = costRaw === "" ? 0 : Number(costRaw);
  if (!Number.isInteger(cost) || cost < 0 || cost > 1000000) {
    alert("Joining cost must be a whole number between 0 and 1,000,000 credits.");
    return;
  }
  const factions = readLocalFactions();
  if (factions.some(faction => faction.tag === tag)) {
    alert("You already have a local faction using [" + tag + "]. Choose a different abbreviation.");
    return;
  }
  factions.push({ name, tag, description, discord, cost, createdAt: Date.now() });
  try {
    localStorage.setItem(FACTION_STORAGE_KEY, JSON.stringify(factions));
  } catch {
    alert("Could not save this faction in browser storage.");
    return;
  }
  factionForm.reset();
  factionTagInput.value = "";
  renderLocalFactions();
});

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050914);
scene.fog = new THREE.FogExp2(0x050914, 0.00005);

const camera = new THREE.PerspectiveCamera(innerHeight > innerWidth ? 72 : 65, innerWidth / innerHeight, 0.1, 40000);
camera.position.set(0, 2.4, 82.2);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

const PLANET_SCALE = 7;
const planetRadius = 62 * PLANET_SCALE;
const playerHeight = 1.25;
let activePlanetRadius = planetRadius;
let activeAtmosphereRadius = planetRadius + 8.5;
let activeLandingHeight = planetRadius + 0.8;
let activePlanet;
let nearStation = null;
let dockedAtStation = null;
const planet = new THREE.Mesh(
  new THREE.SphereGeometry(planetRadius, 80, 64),
  new THREE.MeshStandardMaterial({ color: 0x245c82, roughness: 0.96, metalness: 0.01 })
);
planet.position.set(-3, -2, -18);
scene.add(planet);
activePlanet = planet;

// The planet follows a wide, slow orbit around a nearby visible sun.
// Keep the starting point exactly where it already was so the current spawn
// and landing approach remain familiar.
const originalOrbitCenter = new THREE.Vector3(-155, -2, -145);
const originalOrbitOffset = planet.position.clone().sub(originalOrbitCenter);
const orbitOffset = originalOrbitOffset.clone().multiplyScalar(PLANET_SCALE);
const orbitCenter = planet.position.clone().sub(orbitOffset);
const orbitRadius = Math.hypot(orbitOffset.x, orbitOffset.z);
let orbitAngle = Math.atan2(orbitOffset.x, orbitOffset.z);
const orbitSpeed = 0.0035; // radians per second — a deliberately slow orbit

// Colored surface plots: broad curved patches laid just above the planet so
// they read as distinct regions rather than flat stickers.
const plotColors = [0x3d9b58, 0x287fc4, 0xb94b45, 0xc69a3c, 0x8060b8, 0x39a6a0, 0x8caa49];
const plotSpecs = [
  [0.55, 0.88, 0.42, 0.30, 0], [1.25, 1.42, 0.48, 0.34, 1],
  [2.05, 0.98, 0.40, 0.28, 2], [2.55, 1.72, 0.50, 0.32, 3],
  [0.35, 2.05, 0.38, 0.25, 4], [1.72, 2.22, 0.45, 0.27, 5],
  [2.85, 0.72, 0.34, 0.24, 6], [1.00, 0.52, 0.30, 0.20, 2],
  [2.25, 2.55, 0.30, 0.20, 0], [0.80, 1.75, 0.32, 0.22, 1]
];
for (const [phi, theta, phiSize, thetaSize, colorIndex] of plotSpecs) {
  const patch = new THREE.Mesh(
    new THREE.SphereGeometry(
      planetRadius + 0.055, 28, 18,
      phi - phiSize / 2, phiSize,
      Math.max(0.12, theta - thetaSize / 2), thetaSize
    ),
    new THREE.MeshStandardMaterial({
      color: plotColors[colorIndex],
      roughness: 0.98,
      metalness: 0,
      side: THREE.DoubleSide
    })
  );
  patch.position.copy(planet.position);
  planet.add(patch);
  patch.position.set(0, 0, 0);
}

const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(planetRadius + 1.2, 56, 40),
  new THREE.MeshBasicMaterial({ color: 0x4caeff, transparent: true, opacity: 0.11, side: THREE.BackSide })
);
atmosphere.position.copy(planet.position);
scene.add(atmosphere);

const starPositions = new Float32Array(3600 * 3);
for (let i = 0; i < starPositions.length; i += 3) {
  starPositions[i] = (Math.random() - 0.5) * 22400;
  starPositions[i + 1] = (Math.random() - 0.5) * 15400;
  starPositions[i + 2] = (Math.random() - 0.5) * 3200;
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xb8d8ff, size: 0.85, sizeAttenuation: true }));
scene.add(stars);

// A glowing star with a soft outer corona, placed at the center of the orbit.
const sunVisual = new THREE.Group();
sunVisual.position.copy(orbitCenter);
const sunCore = new THREE.Mesh(
  new THREE.SphereGeometry(58 * PLANET_SCALE, 48, 32),
  new THREE.MeshBasicMaterial({ color: 0xffd27a })
);
sunVisual.add(sunCore);
const sunCorona = new THREE.Mesh(
  new THREE.SphereGeometry(76 * PLANET_SCALE, 48, 32),
  new THREE.MeshBasicMaterial({ color: 0xffa43d, transparent: true, opacity: 0.16, side: THREE.BackSide })
);
sunVisual.add(sunCorona);
scene.add(sunVisual);

scene.add(new THREE.HemisphereLight(0x9acbff, 0x101525, 0.9));
const sun = new THREE.DirectionalLight(0xffe2bd, 2.8);
sun.position.copy(orbitCenter);
scene.add(sun);
const sunlight = new THREE.PointLight(0xffc879, 2.6, 10500, 1.5);
sunlight.position.copy(orbitCenter);
scene.add(sunlight);

// Two distant star systems make the nearby system feel like part of a much
// larger galaxy. Each has its own glowing star and a planet on a slow orbit.
const distantSystems = [
  { center: new THREE.Vector3(-470, 95, -1120), starColor: 0x8bdcff, coronaColor: 0x398cff, planetColor: 0x4d8b68, starRadius: 32, planetRadius: 19, orbitRadius: 88, orbitSpeed: 0.0018, angle: 0.8, name: "CYGNUS REACH", planetName: "VERDANT" },
  { center: new THREE.Vector3(570, -115, -1660), starColor: 0xffb4df, coronaColor: 0xb45bdb, planetColor: 0xb8794f, starRadius: 40, planetRadius: 24, orbitRadius: 118, orbitSpeed: 0.0012, angle: 2.1, name: "ROSE NEBULA", planetName: "EMBER" },
  { center: new THREE.Vector3(1050, 260, -760), starColor: 0xffe28a, coronaColor: 0xff9c38, planetColor: 0x8c9eaf, starRadius: 35, planetRadius: 22, orbitRadius: 96, orbitSpeed: 0.0015, angle: 1.2, name: "GOLDEN VEIL", planetName: "CINDER" },
  { center: new THREE.Vector3(-1180, -260, -1450), starColor: 0xa8ffcf, coronaColor: 0x36b98a, planetColor: 0x4e9c91, starRadius: 30, planetRadius: 21, orbitRadius: 82, orbitSpeed: 0.0017, angle: 2.6, name: "VERDANTIS", planetName: "MOSS" },
  { center: new THREE.Vector3(1450, 140, -2050), starColor: 0xff9d8e, coronaColor: 0xff594d, planetColor: 0xb87966, starRadius: 38, planetRadius: 26, orbitRadius: 112, orbitSpeed: 0.0011, angle: 0.4, name: "SCARLET EXPANSE", planetName: "RUBRA" },
  { center: new THREE.Vector3(-1580, 350, -2350), starColor: 0xc8a8ff, coronaColor: 0x8056d8, planetColor: 0x7774b8, starRadius: 34, planetRadius: 24, orbitRadius: 104, orbitSpeed: 0.0013, angle: 1.8, name: "VIOLET CROWN", planetName: "LUMA" },
  { center: new THREE.Vector3(300, -430, -2750), starColor: 0x8edfff, coronaColor: 0x397cdb, planetColor: 0x6c9cbd, starRadius: 36, planetRadius: 27, orbitRadius: 126, orbitSpeed: 0.001, angle: 2.9, name: "FROSTLINE", planetName: "GLACIA" }
];

for (const system of distantSystems) {
  system.center.multiplyScalar(PLANET_SCALE);
  system.starRadius *= PLANET_SCALE;
  system.planetRadius *= PLANET_SCALE;
  system.orbitRadius *= PLANET_SCALE;
}

for (const system of distantSystems) {
  const starGroup = new THREE.Group();
  starGroup.position.copy(system.center);
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(system.starRadius, 32, 24),
    new THREE.MeshBasicMaterial({ color: system.starColor })
  );
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(system.starRadius * 1.38, 32, 24),
    new THREE.MeshBasicMaterial({
      color: system.coronaColor,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide
    })
  );
  starGroup.add(core, glow);
  scene.add(starGroup);

  const planetMesh = new THREE.Mesh(
    new THREE.SphereGeometry(system.planetRadius, 32, 24),
    new THREE.MeshStandardMaterial({
      color: system.planetColor,
      roughness: 0.95,
      metalness: 0.02
    })
  );
  planetMesh.position.set(
    Math.sin(system.angle) * system.orbitRadius,
    0,
    Math.cos(system.angle) * system.orbitRadius
  );
  starGroup.add(planetMesh);
  const planetAtmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(system.planetRadius + 1.2, 28, 20),
    new THREE.MeshBasicMaterial({ color: system.starColor, transparent: true, opacity: 0.10, side: THREE.BackSide })
  );
  planetMesh.add(planetAtmosphere);
  system.starGroup = starGroup;
  system.planetMesh = planetMesh;
  system.planetAtmosphere = planetAtmosphere;
  system.light = new THREE.PointLight(system.starColor, 1.5, 4900, 1.8);
  system.light.position.copy(system.center);
  scene.add(system.light);
}

const starSystems = [
  { name: "SOLARA", starName: "SOLARA STAR", planetName: "AURELIA", starColor: 0xffd27a, planet, center: orbitCenter, radius: planetRadius, home: true },
  ...distantSystems.map(system => ({
    name: system.name, starName: system.name + " STAR", planetName: system.planetName,
    starColor: system.starColor, planet: system.planetMesh, center: system.center,
    radius: system.planetRadius, system
  }))
];


// Real procedural terrain: displace each planet's sphere vertices so hills and valleys
// are part of the ground mesh, not just decorations sitting on top.
function terrainOffsetAt(name, direction, radius) {
  const phase = name.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) * 0.017;
  const x = direction.x, y = direction.y, z = direction.z;
  const broad = Math.sin(x * 7.1 + phase) * Math.cos(y * 6.3 - phase) * Math.sin(z * 6.8 + phase * 0.7);
  const ridges = Math.sin((x + z) * 15.5 + phase) * Math.cos((y - z) * 12.8 - phase);
  const detail = Math.sin(x * 29 + y * 23 + z * 27 + phase) * 0.18;
  const scale = name === "GLACIA" ? 4.6 : name === "EMBER" || name === "CINDER" ? 4.0 : name === "RUBRA" ? 3.5 : name === "LUMA" ? 2.8 : 3.2;
  return (broad * 0.62 + ridges * 0.25 + detail) * scale * (radius / 62);
}
function deformPlanetSurface(planetMesh, radius, name) {
  const geometry = planetMesh.geometry;
  const position = geometry.attributes.position;
  const direction = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    direction.fromBufferAttribute(position, i).normalize();
    const height = terrainOffsetAt(name, direction, radius);
    position.setXYZ(i, direction.x * (radius + height), direction.y * (radius + height), direction.z * (radius + height));
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  planetMesh.userData.terrainName = name;
  planetMesh.userData.baseRadius = radius;
}
function activeSurfaceRadius(direction) {
  const localDirection = direction.clone().normalize();
  const worldQuaternion = activePlanet.getWorldQuaternion(new THREE.Quaternion());
  localDirection.applyQuaternion(worldQuaternion.invert());
  return activePlanetRadius + terrainOffsetAt(activePlanet.userData.terrainName || "AURELIA", localDirection, activePlanetRadius);
}
for (const system of starSystems) deformPlanetSurface(system.planet, system.radius, system.planetName);

// Procedural surface landmarks: each world gets terrain that matches its identity.
const terrainMaterials = {
  ice: new THREE.MeshStandardMaterial({ color: 0xc9f1ff, roughness: 0.24, metalness: 0.12 }),
  iceShade: new THREE.MeshStandardMaterial({ color: 0x75b9d7, roughness: 0.34, metalness: 0.08 }),
  snow: new THREE.MeshStandardMaterial({ color: 0xeaf7ff, roughness: 0.92 }),
  darkRock: new THREE.MeshStandardMaterial({ color: 0x343b43, roughness: 0.98 }),
  lava: new THREE.MeshStandardMaterial({ color: 0xff5a20, emissive: 0x8b2108, emissiveIntensity: 0.8 }),
  green: new THREE.MeshStandardMaterial({ color: 0x347c49, roughness: 0.95 }),
  greenLight: new THREE.MeshStandardMaterial({ color: 0x75a94c, roughness: 0.95 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x60432e, roughness: 1 }),
  redRock: new THREE.MeshStandardMaterial({ color: 0x9c463c, roughness: 1 }),
  crystal: new THREE.MeshStandardMaterial({ color: 0xa98bfa, roughness: 0.22, metalness: 0.18, emissive: 0x30205c, emissiveIntensity: 0.22 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd5a84b, roughness: 0.52, metalness: 0.38 })
};
const terrainUp = new THREE.Vector3(0, 1, 0);
function addTerrainPiece(parent, geometry, material, direction, radius, height, width, seed) {
  const piece = new THREE.Mesh(geometry, material);
  piece.position.copy(direction).multiplyScalar(radius + height * 0.12);
  piece.quaternion.setFromUnitVectors(terrainUp, direction);
  piece.rotateY(seed * 2.399);
  piece.scale.set(width, height, width);
  parent.add(piece);
  return piece;
}
function generatePlanetTerrain(planetMesh, radius, planetName) {
  const name = planetName.toUpperCase();
  let seed = name.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const count = radius > 40 ? 34 : 20;
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const angle = i * Math.PI * (3 - Math.sqrt(5)) + rand() * 0.24;
    const ring = Math.sqrt(1 - y * y);
    const direction = new THREE.Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring).normalize();
    const size = radius * (0.035 + rand() * 0.045);
    if (name === "GLACIA") {
      addTerrainPiece(planetMesh, new THREE.ConeGeometry(0.55, 1, 5), i % 3 ? terrainMaterials.ice : terrainMaterials.iceShade, direction, radius, size * (1.7 + rand() * 2.4), size * 0.48, i);
      if (i % 3 === 0) addTerrainPiece(planetMesh, new THREE.ConeGeometry(0.7, 1, 5), terrainMaterials.snow, direction, radius, size * 0.65, size * 0.62, i+1);
    } else if (name === "VERDANT" || name === "MOSS" || name === "AURELIA") {
      const forest = name !== "AURELIA";
      const trunkHeight = size * (forest ? 1.7 : 0.8);
      addTerrainPiece(planetMesh, new THREE.CylinderGeometry(0.16, 0.24, 1, 5), terrainMaterials.trunk, direction, radius, trunkHeight, size * 0.18, i);
      addTerrainPiece(planetMesh, new THREE.ConeGeometry(0.62, 1, 6), name === "MOSS" ? terrainMaterials.green : terrainMaterials.greenLight, direction, radius + trunkHeight * 0.55, size * (forest ? 1.7 : 0.9), size * 0.7, i+3);
      if (name === "MOSS" && i % 2 === 0) addTerrainPiece(planetMesh, new THREE.IcosahedronGeometry(0.7,0), terrainMaterials.green, direction, radius, size*0.6, size*0.65, i+4);
    } else if (name === "EMBER" || name === "CINDER") {
      addTerrainPiece(planetMesh, new THREE.ConeGeometry(0.72, 1, 7), terrainMaterials.darkRock, direction, radius, size * (1.5 + rand()), size * 0.9, i);
      if (name === "EMBER" && i % 3 === 0) addTerrainPiece(planetMesh, new THREE.ConeGeometry(0.28, 1, 6), terrainMaterials.lava, direction, radius + size * 1.15, size * 0.35, size * 0.18, i+2);
    } else if (name === "RUBRA") {
      addTerrainPiece(planetMesh, new THREE.BoxGeometry(1, 1, 1), terrainMaterials.redRock, direction, radius, size * (1.2 + rand()), size * (0.6 + rand()*0.5), i);
      if (i % 2 === 0) addTerrainPiece(planetMesh, new THREE.ConeGeometry(0.7,1,5), terrainMaterials.darkRock, direction, radius, size*1.15, size*0.48, i+1);
    } else if (name === "LUMA") {
      addTerrainPiece(planetMesh, new THREE.OctahedronGeometry(0.72, 0), terrainMaterials.crystal, direction, radius, size * (1.8 + rand()*1.8), size * 0.52, i);
      if (i % 2 === 0) addTerrainPiece(planetMesh, new THREE.OctahedronGeometry(0.5, 0), terrainMaterials.gold, direction, radius, size*0.8, size*0.34, i+2);
    }
  }
}
for (const system of starSystems) generatePlanetTerrain(system.planet, system.radius, system.planetName);

// Small original orbital ports give every system a tangible place to refuel and trade.
const stationMaterials = {
  frame: new THREE.MeshStandardMaterial({ color: 0x506a80, metalness: 0.78, roughness: 0.28 }),
  trim: new THREE.MeshStandardMaterial({ color: 0x78d6ee, emissive: 0x125a77, emissiveIntensity: 0.75, metalness: 0.55, roughness: 0.22 }),
  panel: new THREE.MeshStandardMaterial({ color: 0x253b51, metalness: 0.4, roughness: 0.5 }),
  solar: new THREE.MeshStandardMaterial({ color: 0x183e5a, emissive: 0x071b2a, metalness: 0.5, roughness: 0.35 })
};
const spaceStations = starSystems.map((system, index) => {
  const root = new THREE.Group();
  root.name = system.planetName + " Orbital Port";
  root.position.copy(system.planet.getWorldPosition(new THREE.Vector3()));
  root.position.z += system.radius + 23;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(13, 0.8, 9, 48), stationMaterials.trim);
  root.add(ring);
  const habitat = new THREE.Mesh(new THREE.BoxGeometry(9, 8, 12), stationMaterials.frame);
  habitat.position.z = -1;
  root.add(habitat);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 13, 10), stationMaterials.frame);
  spine.rotation.x = Math.PI / 2;
  spine.position.z = 8;
  root.add(spine);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(2, 12, 10), stationMaterials.trim);
  beacon.position.z = 14;
  root.add(beacon);
  for (const side of [-1, 1]) {
    const array = new THREE.Mesh(new THREE.BoxGeometry(13, 0.45, 7), stationMaterials.solar);
    array.position.set(side * 17, 0, -1);
    root.add(array);
    const mast = new THREE.Mesh(new THREE.BoxGeometry(7, 0.28, 0.28), stationMaterials.trim);
    mast.position.set(side * 17, 0.28, -1);
    root.add(mast);
    const pod = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 6), stationMaterials.panel);
    pod.position.set(side * 8, 0, -8);
    root.add(pod);
  }
  scene.add(root);
  return { index, system, root, name: system.home ? "AURELIA ORBITAL EXCHANGE" : system.planetName + " RELAY PORT" };
});

// Winding meteor streams connect the known star systems.
const meteorRoutes = [];
const meteorMaterials = [
  new THREE.MeshStandardMaterial({ color: 0x716b67, roughness: 1, metalness: 0.08 }),
  new THREE.MeshStandardMaterial({ color: 0x9b8068, roughness: 1, metalness: 0.12 }),
  new THREE.MeshStandardMaterial({ color: 0x4d5965, roughness: 1, metalness: 0.18 })
];
for (let routeIndex = 0; routeIndex < starSystems.length; routeIndex++) {
  const from = starSystems[routeIndex].center.clone();
  const to = starSystems[(routeIndex + 1) % starSystems.length].center.clone();
  const direction = to.clone().sub(from).normalize();
  const sideways = new THREE.Vector3().crossVectors(direction, new THREE.Vector3(0, 1, 0)).normalize();
  if (sideways.lengthSq() < 0.01) sideways.set(1, 0, 0);
  const bend = 95 + (routeIndex % 3) * 38;
  const points = [
    from,
    from.clone().lerp(to, 0.25).addScaledVector(sideways, bend).add(new THREE.Vector3(0, 55, 0)),
    from.clone().lerp(to, 0.5).addScaledVector(sideways, -bend * 0.8).add(new THREE.Vector3(0, -70, 0)),
    from.clone().lerp(to, 0.75).addScaledVector(sideways, bend * 0.65).add(new THREE.Vector3(0, 45, 0)),
    to
  ];
  const curve = new THREE.CatmullRomCurve3(points);
  const routeGeometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(70));
  const routeLine = new THREE.Line(routeGeometry, new THREE.LineDashedMaterial({
    color: 0x6b9ec4, transparent: true, opacity: 0.16, dashSize: 18, gapSize: 22
  }));
  routeLine.computeLineDistances();
  scene.add(routeLine);
  meteorRoutes.push(curve);
}
const meteors = [];
for (let routeIndex = 0; routeIndex < meteorRoutes.length; routeIndex++) {
  for (let n = 0; n < 2; n++) {
    const rock = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.2 + n * 0.45, 1),
      meteorMaterials[(routeIndex + n) % meteorMaterials.length]
    );
    core.rotation.set(n * 0.7, routeIndex * 0.4, n * 0.3);
    rock.add(core);
    for (let shard = 0; shard < 4; shard++) {
      const chunk = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.65 + (shard % 2) * 0.35, 0),
        meteorMaterials[(routeIndex + shard + 1) % meteorMaterials.length]
      );
      const angle = shard * Math.PI / 2;
      chunk.position.set(Math.cos(angle) * 1.55, Math.sin(angle * 1.3) * 0.8, Math.sin(angle) * 1.45);
      chunk.scale.set(1, 0.8, 1.1);
      rock.add(chunk);
    }
    scene.add(rock);
    meteors.push({
      mesh: rock,
      route: meteorRoutes[routeIndex],
      phase: (n * 0.48 + routeIndex * 0.117) % 1,
      amount: 36 + n * 8,
      maxAmount: 36 + n * 8,
      respawn: 0,
      spin: 0.15 + n * 0.08
    });
  }
}

const starMapButton = document.querySelector("#star-map-button");
const inventoryButton = document.querySelector("#inventory-button");
const inventoryPanel = document.querySelector("#inventory-panel");
const closeInventory = document.querySelector("#close-inventory");
const inventoryOreLabel = document.querySelector("#inventory-ore");
const inventoryCapacityLabel = document.querySelector("#inventory-capacity");
const creditValueLabel = document.querySelector("#credit-value");
const sellAmountInput = document.querySelector("#sell-amount");
const sellButton = document.querySelector("#sell-button");
const sellPreview = document.querySelector("#sell-preview");
const sellTab = document.querySelector("#sell-tab");
const buyTab = document.querySelector("#buy-tab");
const sellView = document.querySelector("#sell-view");
const buyView = document.querySelector("#buy-view");
const buyFuelButton = document.querySelector("#buy-fuel-button");
const warpCoreProduct = document.querySelector("#warp-core-product");
const buyWarpCoreButton = document.querySelector("#buy-warp-core-button");
const boosterProduct = document.querySelector("#booster-product");
const buyBoosterButton = document.querySelector("#buy-booster-button");
const boosterStatus = document.querySelector("#booster-status");
const laserProduct = document.querySelector("#laser-product");
const buyLaserButton = document.querySelector("#buy-laser-button");
const laserShopStatus = document.querySelector("#laser-shop-status");
const weaponButton = document.querySelector("#weapon-button");
const weaponStatusLabel = document.querySelector("#weapon-status");
const warpCoreStatus = document.querySelector("#warp-core-status");
const warpCostLabel = document.querySelector("#warp-cost-label");
const buyStatus = document.querySelector("#buy-status");
const shopFuelValue = document.querySelector("#shop-fuel-value");
const mineButton = document.querySelector("#mine-button");
const miningStatusLabel = document.querySelector("#mining-status");
const developerModeToggle = document.querySelector("#developer-mode-toggle");
const developerModeStatus = document.querySelector("#developer-mode-status");
const DEV_MODE_KEY = "starforge-dev-mode";
function readDeveloperMode() {
  try { return localStorage.getItem(DEV_MODE_KEY) === "on"; } catch { return false; }
}
function writeDeveloperMode(enabled) {
  try { localStorage.setItem(DEV_MODE_KEY, enabled ? "on" : "off"); return true; } catch { return false; }
}
let developerMode = readDeveloperMode();
let developerModeBackup = null;
function captureNormalProgress() { developerModeBackup = { credits, warpCorePurchased, boosterPurchased, laserPurchased }; }
function applyDeveloperMode() { if (!developerMode) return; credits = Math.max(credits, 999999); warpCorePurchased = true; boosterPurchased = true; laserPurchased = true; }
function refreshDeveloperModeUI() {
  if (developerModeToggle) developerModeToggle.checked = developerMode;
  if (developerModeStatus) developerModeStatus.textContent = developerMode ? "ON · ALL UPGRADES UNLOCKED FOR TESTING" : "OFF · NORMAL GAME PROGRESSION";
  updateWarpCoreUI();
}
if (developerModeToggle) developerModeToggle.addEventListener("change", () => {
  if (developerModeToggle.checked) {
    captureNormalProgress(); developerMode = true; writeDeveloperMode(true); applyDeveloperMode();
    setStatus("DEV MODE ON · ALL UPGRADES UNLOCKED");
  } else {
    developerMode = false; writeDeveloperMode(false);
    if (developerModeBackup) { credits = developerModeBackup.credits; warpCorePurchased = developerModeBackup.warpCorePurchased; boosterPurchased = developerModeBackup.boosterPurchased; laserPurchased = developerModeBackup.laserPurchased; }
    developerModeBackup = null; setStatus("DEV MODE OFF · NORMAL PROGRESSION");
  }
  refreshSaveUI(); refreshDeveloperModeUI(); if (gameStarted) saveCurrentGame(false);
});

let collectedOre = 0;
let credits = 100;
let warpCorePurchased = false;
let boosterPurchased = false;
let laserPurchased = false;
let miningActive = false;
let miningTarget = null;
let previousMiningStatus = "";
const starMapPanel = document.querySelector("#star-map-panel");
const starMapList = document.querySelector("#star-map-list");
const closeStarMap = document.querySelector("#close-star-map");
const missionList = document.querySelector("#mission-list");
const missionProgress = document.querySelector("#mission-progress");
const dailyContractTitle = document.querySelector("#daily-contract-title");
const dailyContractProgressLabel = document.querySelector("#daily-contract-progress");
const dailyContractFill = document.querySelector("#daily-contract-fill");
const dailyContractReset = document.querySelector("#daily-contract-reset");
const dailyContractStreak = document.querySelector("#daily-contract-streak");
const dailyContractClaimButton = document.querySelector("#daily-contract-claim");
const visitedSystems = new Set(["SOLARA"]);
const completedMissions = new Set();
let activeMission = null;
let dailyContractState = { date: new Date().toISOString().slice(0, 10), progress: 0, claimed: false, streak: 0, lastClaimDate: "" };
function utcDateString(date = new Date()) { return date.toISOString().slice(0, 10); }
function previousUTCDate(dateString) {
  const date = new Date(dateString + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() - 1);
  return utcDateString(date);
}
function getDailyContract(dateString = utcDateString()) {
  const dayNumber = Math.floor(Date.parse(dateString + "T00:00:00Z") / 86400000);
  const rotation = ((dayNumber % 3) + 3) % 3;
  if (rotation === 0) return { date: dateString, type: "visit", target: starSystems[1 + (dayNumber % (starSystems.length - 1))].name, goal: 1, reward: 150 };
  if (rotation === 1) return { date: dateString, type: "mine", target: "", goal: 12, reward: 150 };
  return { date: dateString, type: "drone", target: "", goal: 3, reward: 150 };
}
function ensureDailyContractCurrent() {
  const today = utcDateString();
  if (!dailyContractState || !/^\d{4}-\d{2}-\d{2}$/.test(dailyContractState.date || "") || Number.isNaN(Date.parse(dailyContractState.date + "T00:00:00Z"))) {
    dailyContractState = { date: today, progress: 0, claimed: false, streak: 0, lastClaimDate: "" };
    return;
  }
  if (dailyContractState.date === today) return;
  const streak = dailyContractState.lastClaimDate === previousUTCDate(today) ? dailyContractState.streak : 0;
  dailyContractState = { date: today, progress: 0, claimed: false, streak, lastClaimDate: dailyContractState.lastClaimDate || "" };
}
function updateDailyContractUI() {
  ensureDailyContractCurrent();
  const contract = getDailyContract(dailyContractState.date);
  const labels = {
    visit: "VISIT " + contract.target + " AND CLAIM YOUR FLIGHT BONUS",
    mine: "MINE 12 METEOR ORE FOR THE FRONTIER GUILD",
    drone: "DESTROY 3 PATROL DRONES TO CLEAR THE TRADE LANES"
  };
  dailyContractTitle.textContent = dailyContractState.claimed ? "CONTRACT COMPLETE · COME BACK TOMORROW" : labels[contract.type];
  dailyContractProgressLabel.textContent = Math.min(contract.goal, dailyContractState.progress) + " / " + contract.goal + (contract.type === "mine" ? " ORE" : contract.type === "drone" ? " DRONES" : " SYSTEM");
  dailyContractFill.style.width = Math.min(100, dailyContractState.progress / contract.goal * 100) + "%";
  dailyContractStreak.textContent = dailyContractState.streak ? "🔥 " + dailyContractState.streak + " DAY STREAK" : "START A STREAK";
  const nextReset = new Date();
  nextReset.setUTCHours(24, 0, 0, 0);
  const remainingMinutes = Math.max(0, Math.ceil((nextReset - Date.now()) / 60000));
  dailyContractReset.textContent = "RESETS IN " + Math.floor(remainingMinutes / 60) + "H " + String(remainingMinutes % 60).padStart(2, "0") + "M";
  dailyContractClaimButton.hidden = dailyContractState.claimed || dailyContractState.progress < contract.goal;
  const nextStreak = dailyContractState.lastClaimDate === previousUTCDate(dailyContractState.date) ? dailyContractState.streak + 1 : 1;
  const streakBonus = Math.min(100, Math.max(0, nextStreak - 1) * 10);
  dailyContractClaimButton.textContent = "CLAIM " + (contract.reward + streakBonus) + " CR" + (streakBonus ? " · STREAK BONUS" : "");
}
function addDailyContractProgress(type, amount = 1, target = "") {
  ensureDailyContractCurrent();
  const contract = getDailyContract(dailyContractState.date);
  if (dailyContractState.claimed || contract.type !== type || (type === "visit" && contract.target !== target)) return;
  dailyContractState.progress = Math.min(contract.goal, dailyContractState.progress + amount);
  updateDailyContractUI();
}
dailyContractClaimButton.addEventListener("click", () => {
  ensureDailyContractCurrent();
  const contract = getDailyContract(dailyContractState.date);
  if (dailyContractState.claimed || dailyContractState.progress < contract.goal) return;
  dailyContractState.streak = dailyContractState.lastClaimDate === previousUTCDate(dailyContractState.date) ? dailyContractState.streak + 1 : 1;
  dailyContractState.lastClaimDate = dailyContractState.date;
  dailyContractState.claimed = true;
  const streakBonus = Math.min(100, Math.max(0, dailyContractState.streak - 1) * 10);
  credits += contract.reward + streakBonus;
  updateDailyContractUI();
  refreshSaveUI();
  saveCurrentGame(false);
  setStatus("DAILY CONTRACT COMPLETE · +" + (contract.reward + streakBonus) + " CR · " + dailyContractState.streak + " DAY STREAK");
});
function updateBoosterUI() {
  boosterProduct.hidden = boosterPurchased;
  buyBoosterButton.hidden = boosterPurchased;
  buyBoosterButton.disabled = credits < 200;
  boosterStatus.textContent = boosterPurchased ? "INSTALLED · BOOST IS FASTER AND USES LESS FUEL" : credits < 200 ? "NEED " + (200 - credits) + " MORE CR" : "FASTER BOOST · LOWER FUEL USE · ONE-TIME UPGRADE";
}
function updateLaserUI() {
  laserProduct.hidden = laserPurchased;
  buyLaserButton.hidden = laserPurchased;
  buyLaserButton.disabled = credits < 250;
  laserShopStatus.textContent = laserPurchased
    ? "INSTALLED · LASER WEAPON READY"
    : credits < 250 ? "NEED " + (250 - credits) + " MORE CR" : "ONE-TIME WEAPON UPGRADE · FIRES AHEAD";
  weaponButton.disabled = !laserPurchased;
  weaponButton.textContent = laserPurchased ? "FIRE LASER" : "LASER LOCKED";
  weaponStatusLabel.textContent = laserPurchased ? "WEAPON SYSTEM · READY" : "PURCHASE LASER IN SHOP";
}
function updateWarpCoreUI() {
  warpCoreProduct.hidden = warpCorePurchased;
  buyWarpCoreButton.hidden = warpCorePurchased;
  buyWarpCoreButton.disabled = credits < 150;
  warpCoreStatus.textContent = warpCorePurchased
    ? "INSTALLED · 5% LESS FUEL PER WARP"
    : credits < 150 ? "NEED " + (150 - credits) + " MORE CR" : "ONE-TIME UPGRADE · PERMANENT IN THIS SAVE";
  warpCostLabel.textContent = warpCorePurchased ? "28.5%" : "30%";
  updateBoosterUI();
  updateLaserUI();
}
function updateMissionProgress() {
  if (!activeMission) {
    missionProgress.textContent = "NO ACTIVE MISSION";
    return;
  }
  const required = activeMission.type === "all" ? starSystems.map(item => item.name) : [activeMission.target];
  const completed = required.filter(name => visitedSystems.has(name)).length;
  missionProgress.textContent = completed + " / " + required.length + " SYSTEMS VISITED";
  if (completed === required.length && !activeMission.complete) {
    activeMission.complete = true;
    const missionId = activeMission.type === "all" ? "GALACTIC_TOUR" : "VISIT:" + activeMission.target;
    const reward = Number(activeMission.reward) || (activeMission.type === "all" ? 400 : 75);
    if (!completedMissions.has(missionId)) {
      credits += reward;
      completedMissions.add(missionId);
      missionProgress.textContent += " · MISSION COMPLETE · +" + reward + " CR";
      setStatus("MISSION COMPLETE · +" + reward + " CR");
      refreshSaveUI();
      saveCurrentGame(false);
    } else {
      missionProgress.textContent += " · MISSION COMPLETE · REWARD CLAIMED";
      setStatus("MISSION COMPLETE · REWARD ALREADY CLAIMED");
    }
  } else if (activeMission.complete) {
    const missionId = activeMission.type === "all" ? "GALACTIC_TOUR" : "VISIT:" + activeMission.target;
    missionProgress.textContent += completedMissions.has(missionId) ? " · REWARD CLAIMED" : " · MISSION COMPLETE";
  }
}
function startMission(mission) {
  activeMission = { ...mission, reward: mission.type === "all" ? 400 : 75, complete: false };
  updateMissionProgress();
  renderStarMap();
}
function stationPose(station) {
  const position = station.root.getWorldPosition(new THREE.Vector3());
  const rotation = station.root.getWorldQuaternion(new THREE.Quaternion());
  const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(rotation).normalize();
  return { position, normal };
}
function updateStationDockPrompt() {
  if (!gameStarted || landed || onFoot || dockedAtStation || !starMapPanel.hidden || !inventoryPanel.hidden) {
    nearStation = null;
    stationDockPrompt.hidden = true;
    return;
  }
  const station = spaceStations.find(item => item.system.planet === activePlanet);
  if (!station) {
    nearStation = null;
    stationDockPrompt.hidden = true;
    return;
  }
  const { position } = stationPose(station);
  const distance = ship.position.distanceTo(position);
  nearStation = distance <= 42 ? station : null;
  stationDockPrompt.hidden = !nearStation;
  if (nearStation) {
    stationDockName.textContent = station.name + " · PORT IN RANGE";
    dockStationButton.textContent = document.documentElement.classList.contains("pc-device") ? "DOCK · " + keyName(keyBindings.dock) : "DOCK AT PORT";
  }
}
function updateStationServices() {
  if (!dockedAtStation) return;
  stationTitle.textContent = dockedAtStation.name;
  stationCredits.textContent = credits.toLocaleString() + " CR";
  stationRefuelButton.disabled = fuel >= shipStats.fuelCapacity || credits < 50;
  stationRefuelButton.textContent = fuel >= shipStats.fuelCapacity ? "FUEL TANK FULL" : credits < 50 ? "REFUEL · NEED 50 CR" : "REFUEL · 50 CR";
  const oreToSell = Math.floor(collectedOre);
  stationSellOreButton.disabled = oreToSell < 1;
  stationSellOreButton.textContent = oreToSell ? "SELL " + oreToSell + " ORE · " + (oreToSell * 2) + " CR" : "NO ORE TO SELL";
}
function dockAtNearbyStation() {
  if (!nearStation || dockedAtStation || landed || onFoot) return;
  const station = nearStation;
  const { position, normal } = stationPose(station);
  if (ship.position.distanceTo(position) > 45) return;
  dockedAtStation = station;
  nearStation = null;
  stationDockPrompt.hidden = true;
  stationPanel.hidden = false;
  starMapPanel.hidden = true;
  inventoryPanel.hidden = true;
  landingAssist = false;
  landingTarget = null;
  speed = 0;
  surfaceVelocity = 0;
  velocity.set(0, 0, 0);
  ship.position.copy(position).addScaledVector(normal, 22);
  ship.quaternion.copy(defaultOrientation.ori);
  stationServiceStatus.textContent = "DOCKED · " + station.name;
  updateStationServices();
  shipCamera.snap();
  setStatus("DOCKED AT ORBITAL PORT");
  saveCurrentGame(false);
}
function refuelAtStation() {
  if (!dockedAtStation) return;
  if (fuel >= shipStats.fuelCapacity) stationServiceStatus.textContent = "FUEL TANK ALREADY FULL";
  else if (credits < 50) stationServiceStatus.textContent = "REFUEL COSTS 50 CR · NOT ENOUGH CREDITS";
  else {
    credits -= 50;
    fuel = shipStats.fuelCapacity;
    stationServiceStatus.textContent = "FUEL RESTORED · -50 CR";
    refreshFuelDisplay();
    updateSellUI();
    saveCurrentGame(false);
  }
  updateStationServices();
}
function sellOreAtStation() {
  if (!dockedAtStation) return;
  const amount = Math.floor(collectedOre);
  if (amount < 1) {
    stationServiceStatus.textContent = "NO WHOLE ORE AVAILABLE TO SELL";
    return;
  }
  collectedOre -= amount;
  credits += amount * 2;
  stationServiceStatus.textContent = "ORE SOLD · +" + (amount * 2) + " CR";
  updateSellUI();
  updateStationServices();
  saveCurrentGame(false);
}
function launchFromStation() {
  if (!dockedAtStation) return;
  const { position, normal } = stationPose(dockedAtStation);
  ship.position.copy(position).addScaledVector(normal, 58);
  ship.quaternion.copy(defaultOrientation.ori);
  dockedAtStation = null;
  stationPanel.hidden = true;
  stationServiceStatus.textContent = "PORT SERVICES READY";
  speed = 0;
  surfaceVelocity = 0;
  velocity.set(0, 0, 0);
  landed = false;
  onFoot = false;
  landingAssist = false;
  landingTarget = null;
  shipCamera.snap();
  setStatus("LAUNCH CLEAR · SAFE FLIGHT PATH");
  saveCurrentGame(false);
}
stationRefuelButton.addEventListener("click", refuelAtStation);
stationSellOreButton.addEventListener("click", sellOreAtStation);
stationLaunchButton.addEventListener("click", launchFromStation);
stationCloseButton.addEventListener("click", launchFromStation);
dockStationButton.addEventListener("click", dockAtNearbyStation);

function renderStarMap() {
  updateDailyContractUI();
  starMapList.replaceChildren();
  missionList.replaceChildren();
  const allMission = document.createElement("button");
  allMission.className = "mission-choice";
  allMission.type = "button";
  allMission.textContent = "VISIT ALL " + starSystems.length + " SYSTEMS · 400 CR";
  allMission.addEventListener("click", () => startMission({ type: "all", title: "GALACTIC TOUR" }));
  missionList.append(allMission);
  starSystems.filter(system => !system.home).forEach(system => {
    const mission = document.createElement("button");
    mission.className = "mission-choice";
    mission.type = "button";
    mission.textContent = "TRAVEL TO " + system.name + " · 75 CR";
    mission.addEventListener("click", () => startMission({ type: "single", target: system.name, title: "VISIT " + system.name }));
    missionList.append(mission);
  });
  updateMissionProgress();
  starSystems.forEach((system, index) => {
    const card = document.createElement("div");
    card.className = "star-map-entry";
    const details = document.createElement("div");
    details.className = "star-map-details";
    const star = document.createElement("strong");
    star.textContent = system.name;
    const planetLabel = document.createElement("span");
    planetLabel.textContent = "1 PLANET · " + system.planetName + " · ORBITAL PORT";
    details.append(star, planetLabel);
    const warp = document.createElement("button");
    warp.className = "star-map-warp";
    warp.type = "button";
    warp.textContent = system.home ? "HOME" : "WARP";
    warp.disabled = false;
    warp.addEventListener("click", () => {
      if (onFoot || landed || dockedAtStation) {
        setStatus("BOARD YOUR SHIP AND LIFTOFF TO WARP");
        return;
      }
      const warpFuelCost = warpCorePurchased ? 28.5 : 30;
      if (fuel < warpFuelCost) {
        setStatus("INSUFFICIENT FUEL · NEED " + warpFuelCost + "%");
        return;
      }
      fuel -= warpFuelCost;
      refreshFuelDisplay();
      visitedSystems.add(system.name);
      addDailyContractProgress("visit", 1, system.name);
      updateMissionProgress();
      activePlanet = system.planet;
      dockedAtStation = null;
      stationPanel.hidden = true;
      activePlanetRadius = system.radius;
      activeAtmosphereRadius = system.radius + (system.home ? 8.5 : 8);
      activeLandingHeight = system.radius + 0.8;
      if (system.home) {
        activePlanet.getWorldPosition(planetCenter);
      } else {
        activePlanet.getWorldPosition(planetCenter);
      }
      ship.position.copy(planetCenter).add(new THREE.Vector3(0, 0, activePlanetRadius + 48));
      ship.quaternion.copy(defaultOrientation.ori);
      speed = 0;
      velocity.set(0, 0, 0);
      surfaceVelocity = 0;
      landingAssist = false;
      landingTarget = null;
      landed = false;
      pitchTilt = 0;
      landingButton.textContent = "LANDING ASSIST";
      setStatus("WARP COMPLETE · " + system.name);
      starMapPanel.hidden = true;
    });
    card.append(details, warp);
    starMapList.append(card);
  });
}
starMapButton.addEventListener("click", () => {
  if (dockedAtStation) { stationServiceStatus.textContent = "LAUNCH FROM THE PORT BEFORE OPENING THE STAR MAP"; return; }
  renderStarMap();
  starMapPanel.hidden = !starMapPanel.hidden;
});
closeStarMap.addEventListener("click", () => { starMapPanel.hidden = true; });
inventoryButton.addEventListener("click", () => {
  if (dockedAtStation) { stationServiceStatus.textContent = "USE THE ORBITAL PORT SERVICES WHILE DOCKED"; return; }
  inventoryPanel.hidden = !inventoryPanel.hidden;
  if (!inventoryPanel.hidden) {
    starMapPanel.hidden = true;
    showShopTab("sell");
    updateSellUI();
    shopFuelValue.textContent = Math.ceil(fuelPercent()) + "%";
  }
});
closeInventory.addEventListener("click", () => { inventoryPanel.hidden = true; });
function updateSellUI() {
  const available = Math.floor(collectedOre);
  inventoryOreLabel.textContent = collectedOre.toFixed(1);
  inventoryCapacityLabel.textContent = collectedOre.toFixed(1) + " / 250";
  creditValueLabel.textContent = credits.toString();
  sellAmountInput.max = String(available);
  if (Number(sellAmountInput.value) > available) sellAmountInput.value = String(Math.max(1, available));
  const amount = Math.max(0, Math.floor(Number(sellAmountInput.value) || 0));
  sellButton.disabled = available < 1 || amount < 1 || amount > available;
  sellPreview.textContent = available > 0
    ? "You will receive " + (amount * 2) + " CR · " + available + " stone available."
    : "You have no stone to sell yet.";
  updateWarpCoreUI();
}
function showShopTab(tab) {
  const selling = tab === "sell";
  sellView.hidden = !selling;
  buyView.hidden = selling;
  sellTab.classList.toggle("active", selling);
  buyTab.classList.toggle("active", !selling);
  shopFuelValue.textContent = Math.ceil(fuelPercent()) + "%";
}
sellTab.addEventListener("click", () => showShopTab("sell"));
buyTab.addEventListener("click", () => showShopTab("buy"));
sellAmountInput.addEventListener("input", updateSellUI);
sellButton.addEventListener("click", () => {
  const amount = Math.floor(Number(sellAmountInput.value) || 0);
  const available = Math.floor(collectedOre);
  if (amount < 1 || amount > available) return;
  collectedOre = Math.max(0, collectedOre - amount);
  credits += amount * 2;
  sellAmountInput.value = String(Math.max(1, Math.min(available - amount, 1)));
  updateSellUI();
  sellPreview.textContent = "Sold " + amount + " stone for " + (amount * 2) + " CR.";
});
buyFuelButton.addEventListener("click", () => {
  if (fuel >= shipStats.fuelCapacity) {
    buyStatus.textContent = "Your fuel tank is already full.";
    return;
  }
  if (credits < 50) {
    buyStatus.textContent = "Not enough credits · you need 50 CR.";
    return;
  }
  credits -= 50;
  fuel = shipStats.fuelCapacity;
  refreshFuelDisplay();
  creditValueLabel.textContent = credits.toString();
  buyStatus.textContent = "Fuel tank refilled · 50 CR spent.";
  updateWarpCoreUI();
});
buyLaserButton.addEventListener("click", () => {
  if (laserPurchased) return;
  if (credits < 250) {
    laserShopStatus.textContent = "NOT ENOUGH CREDITS · NEED 250 CR.";
    return;
  }
  credits -= 250;
  laserPurchased = true;
  creditValueLabel.textContent = credits.toString();
  updateLaserUI();
  laserShopStatus.textContent = "BASIC LASER INSTALLED · WEAPON READY.";
  saveCurrentGame(false);
});
buyBoosterButton.addEventListener("click", () => {
  if (boosterPurchased) return;
  if (credits < 200) { boosterStatus.textContent = "NOT ENOUGH CREDITS · NEED 200 CR."; return; }
  credits -= 200;
  boosterPurchased = true;
  creditValueLabel.textContent = credits.toString();
  updateBoosterUI();
  boosterStatus.textContent = "ADVANCED BOOSTERS INSTALLED · BOOST IMPROVED.";
  saveCurrentGame(false);
});

buyWarpCoreButton.addEventListener("click", () => {
  if (warpCorePurchased) return;
  if (credits < 150) {
    warpCoreStatus.textContent = "NOT ENOUGH CREDITS · NEED 150 CR.";
    return;
  }
  credits -= 150;
  warpCorePurchased = true;
  creditValueLabel.textContent = credits.toString();
  updateWarpCoreUI();
  warpCoreStatus.textContent = "UPGRADE INSTALLED · WARP FUEL COST REDUCED BY 5%.";
  saveCurrentGame(false);
});


let activeShipBlueprint=null;
let pilotSeatCameraMount=null;
let shipStats={mass:8,maxSpeed:18,acceleration:7,fuelCapacity:100,counts:{thruster:0,fuel:0}};
const ship = new THREE.Group();
const hull = new THREE.Mesh(
  new THREE.ConeGeometry(0.72, 3.3, 5),
  new THREE.MeshStandardMaterial({ color: 0xdce9f4, metalness: 0.72, roughness: 0.3 })
);
hull.rotation.x = -Math.PI / 2;
ship.add(hull);

const cockpit = new THREE.Mesh(
  new THREE.SphereGeometry(0.38, 16, 12),
  new THREE.MeshStandardMaterial({ color: 0x42bfff, metalness: 0.35, roughness: 0.16, emissive: 0x06365c })
);
cockpit.position.set(0, 0.27, -0.25);
ship.add(cockpit);

const wingMaterial = new THREE.MeshStandardMaterial({ color: 0x718ba5, metalness: 0.65, roughness: 0.38 });
for (const side of [-1, 1]) {
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 0.85), wingMaterial);
  wing.position.set(side * 0.9, -0.05, 0.25);
  wing.rotation.y = side * -0.12;
  ship.add(wing);
  const engine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 0.55, 12),
    new THREE.MeshStandardMaterial({ color: 0x263b55, metalness: 0.7, roughness: 0.3, emissive: 0x073a65 })
  );
  engine.rotation.x = Math.PI / 2;
  engine.position.set(side * 0.55, -0.05, 1.15);
  ship.add(engine);
}
ship.scale.setScalar(0.24);
const starterShipTemplate=ship.clone(true);
function restoreStarterShip(){ship.clear();pilotSeatCameraMount=null;starterShipTemplate.children.forEach(child=>ship.add(child.clone(true)));ship.scale.setScalar(.24);activeShipBlueprint=null;shipStats={mass:8,maxSpeed:18,acceleration:7,fuelCapacity:100,counts:{thruster:0,fuel:0}};}
function calculateShipStats(bp){const counts={hull:0,glass:0,triangle:0,fuel:0,core1:0,thruster:0};for(const p of bp?.components||[])if(Object.hasOwn(counts,p.type))counts[p.type]++;const mass=Math.max(1,counts.hull+counts.glass*.7+counts.triangle*.8+counts.fuel*1.5+counts.core1*3+counts.thruster*2);return{mass,maxSpeed:THREE.MathUtils.clamp(14+counts.thruster*6-Math.max(0,mass-8)*.35,10,70),acceleration:THREE.MathUtils.clamp(4+counts.thruster*2.5/Math.max(.7,mass/5),1.5,18),fuelCapacity:100+counts.fuel*125,counts};}
function applyShipBlueprint(bp){if(!bp||!Array.isArray(bp.components)||!bp.components.length)return false;activeShipBlueprint=JSON.parse(JSON.stringify(bp));shipStats=calculateShipStats(bp);ship.clear();pilotSeatCameraMount=null;const colors={hull:0x829bb5,glass:0x48d9f0,triangle:0xd49a55,fuel:0x38a85c,core1:0xd69b32,thruster:0x38b9e5};for(const p of bp.components){if(p.type==="pilotSeat"){const seat=new THREE.Group();const mats=[new THREE.MeshStandardMaterial({color:0x34495e,metalness:.55,roughness:.38}),new THREE.MeshStandardMaterial({color:0x182b3d,roughness:.72}),new THREE.MeshStandardMaterial({color:0x39c9e8,emissive:0x08718e,emissiveIntensity:.8}),new THREE.MeshStandardMaterial({color:0x8da7b9,metalness:.8,roughness:.25})];const part=(w,h,d,x,y,z,mat,ry=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w/2,h/2,d/2),mats[mat]);o.position.set(x/2,y/2,z/2);o.rotation.y=ry;seat.add(o)};part(1.35,.22,1.25,0,-.78,.12,0);part(1.18,.18,1.05,0,-.62,.08,1);part(1.28,1.25,.24,0,-.02,.67,0);part(1.12,.95,.12,0,.02,.51,1);part(.22,.55,.72,-.78,-.42,-.12,0);part(.22,.55,.72,.78,-.42,-.12,0);part(.62,.48,.13,0,.56,-.63,0);part(.56,.40,.035,0,.56,-.715,2);part(.52,.48,.13,-.64,.53,-.48,0,.22);part(.46,.40,.035,-.64,.53,-.565,2,.22);part(.52,.48,.13,.64,.53,-.48,0,-.22);part(.46,.40,.035,.64,.53,-.565,2,-.22);part(1.42,.13,.12,0,.91,-.64,3);part(1.28,.055,.025,0,.91,-.713,2);seat.position.fromArray(p.position||[0,0,0]);seat.rotation.set(...(p.rotation||[0,0,0]));seat.scale.set(...(p.scale||[2,2,2]));const cameraMount=new THREE.Object3D();cameraMount.name="PilotCameraMount";cameraMount.position.set(0,0.55,0.05);seat.add(cameraMount);ship.add(seat);pilotSeatCameraMount=cameraMount;continue;}if(!(p.type in colors))continue;const mat=new THREE.MeshStandardMaterial({color:colors[p.type],metalness:.5,roughness:.38,transparent:p.type==="glass",opacity:p.type==="glass"?.42:1});const mesh=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),mat);mesh.position.fromArray(p.position||[0,0,0]);mesh.rotation.set(...(p.rotation||[0,0,0]));mesh.scale.set(...(p.scale||[1,1,1]));ship.add(mesh);}ship.scale.setScalar(.24);return true;}
// Start outside the enlarged planet and keep the same general approach direction.
ship.position.set(0, 0, 75);
scene.add(ship);

// Canonical launch attitude captured once at game startup.
const defaultOrientation = { ori: ship.quaternion.clone() };
// Canonical zero-tilt attitude used whenever the ship lifts off a planet.
const defaultLiftoffTilt = defaultOrientation.ori.clone();

const laserGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const miningLaser = new THREE.Line(laserGeometry, new THREE.LineBasicMaterial({
  color: 0x73e7ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending
}));
miningLaser.visible = false;
miningLaser.frustumCulled = false;
scene.add(miningLaser);
const laserStart = new THREE.Vector3();
const laserEnd = new THREE.Vector3();
const weaponGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const weaponLaser = new THREE.Line(weaponGeometry, new THREE.LineBasicMaterial({
  color: 0xff5c86, transparent: true, opacity: 1, blending: THREE.AdditiveBlending
}));
weaponLaser.visible = false;
weaponLaser.frustumCulled = false;
scene.add(weaponLaser);
const weaponStart = new THREE.Vector3();
const weaponEnd = new THREE.Vector3();
let weaponFlashTime = 0;
let weaponCooldown = 0;
let weaponTarget = null;
let weaponTrackTime = 0;

// Hostile patrol drones circle the player's ship. Each takes three laser hits.
const enemyDrones = [];
const droneBodyMaterial = new THREE.MeshStandardMaterial({ color: 0x26364c, metalness: 0.78, roughness: 0.28 });
const droneEyeMaterial = new THREE.MeshStandardMaterial({ color: 0xff315e, emissive: 0x9b082b, emissiveIntensity: 1.8, metalness: 0.2, roughness: 0.25 });
const droneRingMaterial = new THREE.MeshStandardMaterial({ color: 0x718da8, metalness: 0.8, roughness: 0.25 });
function createEnemyDrone(index) {
  const mesh = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.82, 18, 14), droneBodyMaterial);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), droneEyeMaterial);
  eye.position.set(0, 0, -0.72);
  const crossA = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.16, 0.34), droneBodyMaterial);
  const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 3.0), droneBodyMaterial);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.075, 8, 24), droneRingMaterial);
  ring.rotation.x = Math.PI / 2;
  mesh.add(body, eye, crossA, crossB, ring);
  mesh.position.copy(ship.position).add(new THREE.Vector3((index - 1) * 18, index % 2 ? 13 : -10, -48 - index * 13));
  scene.add(mesh);
  const drone = { mesh, hp: 3, phase: index * 2.1, index, respawn: 0 };
  enemyDrones.push(drone);
  return drone;
}
for (let i = 0; i < 3; i++) createEnemyDrone(i);

function updateEnemyDrones(dt) {
  for (const drone of enemyDrones) {
    if (!drone.mesh.visible) {
      drone.respawn -= dt;
      if (drone.respawn <= 0) {
        drone.hp = 3;
        drone.mesh.visible = true;
        drone.phase += 1.7;
      } else continue;
    }
    drone.phase += dt * (0.42 + drone.index * 0.07);
    const desired = new THREE.Vector3(
      Math.cos(drone.phase) * (23 + drone.index * 3),
      Math.sin(drone.phase * 1.6) * 8,
      Math.sin(drone.phase) * (23 + drone.index * 3)
    ).add(ship.position);
    drone.mesh.position.lerp(desired, 1 - Math.exp(-2.1 * dt));
    drone.mesh.lookAt(ship.position);
    drone.mesh.rotation.z += dt * (0.7 + drone.index * 0.15);
  }
}
function checkDroneLaserHit() {
  const ray = weaponEnd.clone().sub(weaponStart);
  const rayLengthSq = ray.lengthSq();
  for (const drone of enemyDrones) {
    if (!drone.mesh.visible) continue;
    const t = THREE.MathUtils.clamp(drone.mesh.position.clone().sub(weaponStart).dot(ray) / rayLengthSq, 0, 1);
    const closest = weaponStart.clone().addScaledVector(ray, t);
    if (closest.distanceTo(drone.mesh.position) > 2.0) continue;
    drone.hp -= 1;
    if (drone.hp <= 0) {
      drone.mesh.visible = false;
      drone.respawn = 18;
      credits += 25;
      addDailyContractProgress("drone");
      updateSellUI();
      setStatus("HOSTILE DRONE DESTROYED · +25 CR");
      weaponStatusLabel.textContent = "DRONE DESTROYED · +25 CR";
      saveCurrentGame(false);
    } else {
      weaponStatusLabel.textContent = "DRONE HIT · " + drone.hp + " HULL LEFT";
    }
    return true;
  }
  return false;
}
weaponButton.addEventListener("click", () => {
  if (!laserPurchased || weaponCooldown > 0) return;
  if (!gameStarted || landed || onFoot) {
    weaponStatusLabel.textContent = "BOARD YOUR SHIP TO FIRE";
    return;
  }
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(ship.quaternion).normalize();
  weaponStart.copy(ship.position).addScaledVector(forward, 1.4);
  weaponTarget = null;
  let bestScore = -Infinity;
  for (const drone of enemyDrones) {
    if (!drone.mesh.visible) continue;
    const toDrone = drone.mesh.position.clone().sub(weaponStart);
    const distance = toDrone.length();
    if (distance > 150 || distance < 1) continue;
    const alignment = forward.dot(toDrone.normalize());
    if (alignment < 0.45) continue;
    const score = alignment * 100 - distance * 0.18;
    if (score > bestScore) {
      bestScore = score;
      weaponTarget = drone;
    }
  }
  weaponEnd.copy(weaponStart).addScaledVector(forward, 115);
  weaponGeometry.setFromPoints([weaponStart, weaponEnd]);
  weaponLaser.visible = true;
  weaponFlashTime = weaponTarget ? 0.34 : 0.16;
  weaponTrackTime = weaponTarget ? 0.22 : 0;
  weaponCooldown = 0.42;
  if (weaponTarget) {
    weaponStatusLabel.textContent = "TARGET LOCK · TRACKING";
  } else if (!checkDroneLaserHit()) {
    weaponStatusLabel.textContent = "LASER FIRED";
  }
});
mineButton.addEventListener("click", () => {
  miningActive = !miningActive;
  mineButton.classList.toggle("active", miningActive);
  mineButton.textContent = miningActive ? "STOP MINING" : "MINE";
  miningStatusLabel.textContent = miningActive ? "SCANNING FOR METEORS…" : "METEOR SCANNER · READY";
  if (!miningActive) {
    miningTarget = null;
    miningLaser.visible = false;
  }
});

const KEY_BINDINGS_KEY = "starforge-keybinds-v1";
const DEFAULT_KEY_BINDINGS = { forward: "KeyW", backward: "KeyS", left: "KeyA", right: "KeyD", boost: "ShiftLeft", ascend: "KeyE", descend: "KeyQ", pitchUp: "ArrowUp", pitchDown: "ArrowDown", land: "KeyL", interact: "KeyF", flightAssist: "KeyB", dock: "KeyG" };
function readKeyBindings() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY_BINDINGS_KEY) || "{}");
    return Object.fromEntries(Object.entries(DEFAULT_KEY_BINDINGS).map(([action, fallback]) => [action, typeof saved[action] === "string" && saved[action] ? saved[action] : fallback]));
  } catch { return { ...DEFAULT_KEY_BINDINGS }; }
}
let keyBindings = readKeyBindings();
const FLIGHT_ASSIST_KEY = "starforge-flight-assist-v1";
let flightAssist = (() => { try { return localStorage.getItem(FLIGHT_ASSIST_KEY) !== "off"; } catch { return true; } })();
const flightAssistButton = document.querySelector("#flight-assist-toggle");
let keyBindCapture = null;
const keyBindStatus = document.querySelector("#keybind-status");
const keyBindButtons = [...document.querySelectorAll("[data-keybind]")];
function keyName(code) {
  if (code.startsWith("Key")) return code.slice(3).toUpperCase();
  if (code.startsWith("Digit")) return code.slice(5);
  return ({ ShiftLeft: "LEFT SHIFT", ShiftRight: "RIGHT SHIFT", ControlLeft: "LEFT CTRL", ControlRight: "RIGHT CTRL", AltLeft: "LEFT ALT", AltRight: "RIGHT ALT", Space: "SPACE", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" })[code] || code.toUpperCase();
}
function pcFlightHint() {
  return `${keyName(keyBindings.forward)} / ${keyName(keyBindings.backward)} THRUST · ${keyName(keyBindings.left)} / ${keyName(keyBindings.right)} STEER · ${keyName(keyBindings.pitchUp)} / ${keyName(keyBindings.pitchDown)} PITCH · ${keyName(keyBindings.ascend)} / ${keyName(keyBindings.descend)} VERTICAL · ${keyName(keyBindings.dock)} DOCK · ${keyName(keyBindings.flightAssist)} ASSIST ${flightAssist ? "ON" : "OFF"}`;
}
function pcWalkHint() {
  return `${keyName(keyBindings.forward)} / ${keyName(keyBindings.backward)} / ${keyName(keyBindings.left)} / ${keyName(keyBindings.right)} WALK · MOVE MOUSE TO LOOK · ${keyName(keyBindings.interact)} ENTER SHIP`;
}
function renderKeyBindings() {
  keyBindButtons.forEach(button => {
    const action = button.dataset.keybind;
    button.textContent = keyBindCapture === action ? "PRESS KEY…" : keyName(keyBindings[action]);
    button.classList.toggle("listening", keyBindCapture === action);
    button.setAttribute("aria-pressed", String(keyBindCapture === action));
  });
}
function updateFlightAssistUI() {
  flightAssistButton.textContent = flightAssist ? "ON" : "OFF";
  flightAssistButton.classList.toggle("off", !flightAssist);
  flightAssistButton.setAttribute("aria-checked", String(flightAssist));
  flightAssistValue.textContent = flightAssist ? "ON" : "OFF";
}
function setFlightAssist(enabled, announce = true) {
  const next = Boolean(enabled);
  if (next === flightAssist) return;
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(ship.quaternion);
  if (next) speed = velocity.dot(forward);
  else velocity.copy(forward).multiplyScalar(speed);
  flightAssist = next;
  updateFlightAssistUI();
  try { localStorage.setItem(FLIGHT_ASSIST_KEY, next ? "on" : "off"); } catch { /* The current session still keeps the selected mode. */ }
  if (announce && gameStarted) {
    setStatus(next ? "FLIGHT ASSIST ON · STABILIZED" : "FLIGHT ASSIST OFF · INERTIAL COASTING");
    if (!onFoot && document.documentElement.classList.contains("pc-device")) hint.textContent = pcFlightHint();
  }
}
flightAssistButton.addEventListener("click", () => setFlightAssist(!flightAssist));
keyBindButtons.forEach(button => button.addEventListener("click", () => {
  keyBindCapture = button.dataset.keybind;
  keyBindStatus.textContent = "Press a key. Press Escape to cancel.";
  renderKeyBindings();
}));
renderKeyBindings();
updateFlightAssistUI();

const keys = new Set();
const touch = { forward: false, back: false, left: false, right: false, boost: false, ascend: false, descend: false };
const thrustSlider = document.querySelector("#vertical-thrust");
const thrustValue = document.querySelector("#thrust-value");
const aimStick = document.querySelector("#aim-stick");
const aimThumb = document.querySelector("#aim-thumb");
let verticalThrust = 0;
let fuel = 100;
function fuelPercent(){return THREE.MathUtils.clamp(fuel/shipStats.fuelCapacity*100,0,100)}
function refreshFuelDisplay(){const p=fuelPercent();fuelValue.textContent=Math.ceil(p)+"%";fuelFill.style.width=p+"%";shopFuelValue.textContent=Math.ceil(p)+"%";}
const fuelValue = document.querySelector("#fuel-value");
const fuelFill = document.querySelector("#fuel-fill");
let aimPointer = null;
let aimX = 0;
let aimY = 0;
// Pitch is tracked independently and hard-clamped so steering cannot overshoot.
const MAX_PITCH_TILT = THREE.MathUtils.degToRad(78);
let pitchTilt = 0;

thrustSlider.addEventListener("input", () => {
  verticalThrust = Number(thrustSlider.value) / 100;
  thrustValue.textContent = `${thrustSlider.value}%`;
});

function updateAimStick(event) {
  const rect = aimStick.getBoundingClientRect();
  const radius = rect.width * 0.34;
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  const length = Math.hypot(dx, dy) || 1;
  const scale = Math.min(1, radius / length);
  aimX = dx / radius * scale;
  aimY = dy / radius * scale;
  aimThumb.style.transform = `translate(calc(-50% + ${aimX * radius}px), calc(-50% + ${aimY * radius}px))`;
}
aimStick.addEventListener("pointerdown", event => {
  event.preventDefault();
  aimPointer = event.pointerId;
  aimStick.setPointerCapture(event.pointerId);
  updateAimStick(event);
});
aimStick.addEventListener("pointermove", event => {
  if (aimPointer === event.pointerId) updateAimStick(event);
});
function releaseAim(event) {
  if (aimPointer !== event.pointerId) return;
  aimPointer = null;
  aimX = 0;
  aimY = 0;
  aimThumb.style.transform = "translate(-50%, -50%)";
}
aimStick.addEventListener("pointerup", releaseAim);
aimStick.addEventListener("pointercancel", releaseAim);

let onFoot = false;
const footInput = { forward: false, backward: false, left: false, right: false };
const touchOverlay = document.querySelector("#touch-overlay");
document.querySelectorAll("[data-walk]").forEach(button => {
  const direction = button.dataset.walk;
  const release = () => { footInput[direction] = false; };
  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    footInput[direction] = true;
  });
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});
let footRadial = new THREE.Vector3(0, 1, 0);
let footHeading = new THREE.Vector3(0, 0, -1);
let footYaw = 0;
let footPitch = 0;
let lookPointer = null;
let lastLookX = 0;
let lastLookY = 0;
addEventListener("keydown", event => {
  if (keyBindCapture) {
    event.preventDefault();
    if (event.code === "Escape") {
      keyBindCapture = null;
      keyBindStatus.textContent = "Key binding unchanged.";
      renderKeyBindings();
      return;
    }
    const duplicate = Object.entries(keyBindings).find(([action, code]) => action !== keyBindCapture && code === event.code);
    if (duplicate) {
      keyBindStatus.textContent = `That key is already assigned to ${duplicate[0]}. Choose another key.`;
      return;
    }
    keyBindings[keyBindCapture] = event.code;
    keyBindCapture = null;
    try {
      localStorage.setItem(KEY_BINDINGS_KEY, JSON.stringify(keyBindings));
      keyBindStatus.textContent = "Key binding saved.";
    } catch {
      keyBindStatus.textContent = "Key binding changed for this session only.";
    }
    renderKeyBindings();
    return;
  }
  keys.add(event.code);
  if (event.code.startsWith("Arrow") || event.code === "Space") event.preventDefault();
  if (!event.repeat && event.code === keyBindings.land && !dockedAtStation) landingButton.click();
  if (!event.repeat && event.code === keyBindings.flightAssist) setFlightAssist(!flightAssist);
  if (!event.repeat && event.code === keyBindings.dock) dockAtNearbyStation();
  if (!event.repeat && event.code === keyBindings.interact) {
    if (onFoot) enterButton.click();
    else if (landed) exitButton.click();
  }
}, { passive: false });
addEventListener("keyup", event => keys.delete(event.code));
addEventListener("blur", () => keys.clear());

document.querySelectorAll("[data-control]").forEach(button => {
  const name = button.dataset.control;
  const set = value => { touch[name] = value; };
  button.addEventListener("pointerdown", event => { event.preventDefault(); button.setPointerCapture(event.pointerId); set(true); });
  button.addEventListener("pointerup", () => set(false));
  button.addEventListener("pointercancel", () => set(false));
  button.addEventListener("lostpointercapture", () => set(false));
});

mount.addEventListener("pointerdown", event => {
  if (!onFoot || event.target.closest("button")) return;
  lookPointer = event.pointerId;
  lastLookX = event.clientX;
  lastLookY = event.clientY;
  mount.setPointerCapture(event.pointerId);
});
mount.addEventListener("pointermove", event => {
  if (!onFoot || lookPointer !== event.pointerId) return;
  footYaw -= (event.clientX - lastLookX) * 0.004;
  footPitch = THREE.MathUtils.clamp(footPitch - (event.clientY - lastLookY) * 0.003, -1.15, 1.15);
  lastLookX = event.clientX;
  lastLookY = event.clientY;
});
const stopLook = event => { if (lookPointer === event.pointerId) lookPointer = null; };
mount.addEventListener("pointerup", stopLook);
mount.addEventListener("pointercancel", stopLook);

const clock = new THREE.Clock();
const velocity = new THREE.Vector3();

// Ship cameras are managed independently from the on-foot camera.
// First person is mounted to the pilot seat; third person is rigidly attached to the same
// pilot-seat mount (position offset in seat space, orientation copied from the seat).
const shipCamera = (() => {
  // Third-person camera is anchored directly to the pilot seat mount.
  // Zoom changes only the distance behind the seat; no ship-wide bounds scan.
  const MIN_ZOOM = 2.2;
  const MAX_ZOOM = 10;
  const ZOOM_STEP = 0.5;
  const CAMERA_HEIGHT = 0.45;
  let zoomDistance = 4.2;
  const seatWorldPosition = new THREE.Vector3();
  const seatWorldQuaternion = new THREE.Quaternion();
  const localCameraOffset = new THREE.Vector3();
  const desiredPosition = new THREE.Vector3();
  const fallbackFirstPersonOffset = new THREE.Vector3(0, 0.48, -0.55);
  let mode = "third";

  function getSeatTransform() {
    ship.updateMatrixWorld(true);
    if (pilotSeatCameraMount) {
      pilotSeatCameraMount.updateWorldMatrix(true, false);
      pilotSeatCameraMount.getWorldPosition(seatWorldPosition);
      pilotSeatCameraMount.getWorldQuaternion(seatWorldQuaternion);
    } else {
      seatWorldPosition.copy(ship.position);
      seatWorldQuaternion.copy(ship.quaternion);
    }
  }

  function updateFirstPerson() {
    getSeatTransform();
    if (pilotSeatCameraMount) {
      camera.position.copy(seatWorldPosition);
      camera.quaternion.copy(seatWorldQuaternion);
    } else {
      camera.position.copy(ship.position).add(
        localCameraOffset.copy(fallbackFirstPersonOffset).applyQuaternion(ship.quaternion)
      );
      camera.quaternion.copy(ship.quaternion);
    }
    camera.updateMatrixWorld(true);
  }

  function updateThirdPerson() {
    getSeatTransform();

    // Pilot-seat local +Z is behind the seat (backrest is at +Z, display at -Z); +Y is up.
    localCameraOffset.set(0, CAMERA_HEIGHT, zoomDistance);
    localCameraOffset.applyQuaternion(seatWorldQuaternion);
    desiredPosition.copy(seatWorldPosition).add(localCameraOffset);

    // Rigid attachment: no smoothing, no lookAt, no camera.up. The camera inherits the
    // seat's complete world orientation (yaw, pitch and roll).
    camera.position.copy(desiredPosition);
    camera.quaternion.copy(seatWorldQuaternion);
    camera.updateMatrixWorld(true);
  }

  function update(dt = 0, snap = false) {
    if (mode === "first") updateFirstPerson();
    else updateThirdPerson();
  }

  return {
    get mode() { return mode; },
    get zoom() { return zoomDistance; },
    toggle() {
      mode = mode === "third" ? "first" : "third";
      update(0, true);
    },
    zoomIn() { zoomDistance = THREE.MathUtils.clamp(zoomDistance - ZOOM_STEP, MIN_ZOOM, MAX_ZOOM); update(0, true); },
    zoomOut() { zoomDistance = THREE.MathUtils.clamp(zoomDistance + ZOOM_STEP, MIN_ZOOM, MAX_ZOOM); update(0, true); },
    update,
    snap() { update(0, true); }
  };
})();;

function updateCameraButton() {
  const firstPerson = shipCamera.mode === "first";
  cameraModeLabel.textContent = firstPerson ? "FIRST PERSON" : "THIRD PERSON";
  cameraButton.setAttribute("aria-label", firstPerson ? "Switch to third-person view" : "Switch to first-person view");
  cameraButton.classList.toggle("active", firstPerson);
}

cameraButton.addEventListener("click", () => {
  if (onFoot) return;
  shipCamera.toggle();
  updateCameraButton();
  // Enter first person immediately; let third person ease back into its chase position.
  if (shipCamera.mode === "first") shipCamera.snap();
  setStatus(shipCamera.mode === "first" ? "FIRST-PERSON CAMERA" : "THIRD-PERSON CAMERA");
});
updateCameraButton();
cameraZoomInButton?.addEventListener("click", () => { if (!onFoot && shipCamera.mode === "third") shipCamera.zoomIn(); });
cameraZoomOutButton?.addEventListener("click", () => { if (!onFoot && shipCamera.mode === "third") shipCamera.zoomOut(); });
const planetCenter = new THREE.Vector3();
activePlanet.getWorldPosition(planetCenter);
let speed = 0;
let surfaceVelocity = 0;
let landed = false;
let landingAssist = false;
let landingTarget = null;

function setStatus(message) {
  statusLabel.textContent = message;
}

function updateRegion(distance) {
  regionLabel.textContent = landed ? "PLANET SURFACE" : distance < activeAtmosphereRadius ? "PLANETARY ATMOSPHERE" : "ORBITAL SPACE";
}

function orientShip(forward, surfaceUp = new THREE.Vector3(0, 1, 0)) {
  const up = surfaceUp.clone().normalize();
  const shipForward = forward.clone().addScaledVector(up, -forward.dot(up));
  if (shipForward.lengthSq() < 0.0001) {
    shipForward.set(1, 0, 0).addScaledVector(up, -up.x);
  }
  shipForward.normalize();
  const shipRight = new THREE.Vector3().crossVectors(shipForward, up).normalize();
  const basis = new THREE.Matrix4().makeBasis(shipRight, up, shipForward.clone().negate());
  ship.quaternion.setFromRotationMatrix(basis);
  pitchTilt = 0;
}

landingButton.addEventListener("click", () => {
  // The same button becomes the takeoff control after a successful landing.
  if (landed && !onFoot) {
    // Restore the configured default ship tilt for every liftoff.
    ship.quaternion.copy(defaultLiftoffTilt);
    pitchTilt = 0;
    camera.up.set(0, 1, 0);
    landed = false;
    surfaceVelocity = 8;
    landingButton.textContent = "LANDING ASSIST";
    setStatus("TAKING OFF");
    return;
  }
  if (landingAssist) {
    landingAssist = false;
    landingTarget = null;
    landingButton.textContent = "LANDING ASSIST";
    setStatus("MANUAL FLIGHT");
    return;
  }
  if (onFoot) return;
  const radial = ship.position.clone().sub(planetCenter);
  if (radial.length() > activePlanetRadius + 23) {
    setStatus("APPROACH THE PLANET FIRST");
    return;
  }
  radial.normalize();
  landingTarget = planetCenter.clone().addScaledVector(radial, activeSurfaceRadius(radial) + 0.8);
  landingAssist = true;
  landed = false;
  surfaceVelocity = 0;
  landingButton.textContent = "CANCEL LANDING";
  setStatus("LANDING ASSIST ACTIVE");
});

function exitShip() {
  if (!landed || onFoot) return;
  onFoot = true;
  touchOverlay.classList.add("on-foot");
  footRadial.copy(ship.position).sub(planetCenter).normalize();
  footHeading.set(0, 0, -1).applyQuaternion(ship.quaternion);
  footHeading.addScaledVector(footRadial, -footHeading.dot(footRadial)).normalize();
  footYaw = 0;
  footPitch = 0;
  camera.position.copy(planetCenter).addScaledVector(footRadial, activeSurfaceRadius(footRadial) + playerHeight);
  camera.up.copy(footRadial);
  camera.lookAt(camera.position.clone().add(footHeading));
  exitButton.hidden = true;
  enterButton.hidden = false;
  enterButton.style.display = "block";
  landingButton.hidden = true;
  hint.textContent = document.documentElement.classList.contains("pc-device") ? pcWalkHint() : "D-PAD TO WALK · DRAG TO LOOK · ENTER SHIP TO FLY";
  setStatus("ON FOOT · PLANET EXPLORATION");
}

function enterShip() {
  if (!onFoot) return;
  onFoot = false;
  touchOverlay.classList.remove("on-foot");
  for (const direction of Object.keys(footInput)) footInput[direction] = false;
  // Restore the flight camera's world-up reference after first-person surface viewing.
  camera.up.set(0, 1, 0);
  ship.position.copy(planetCenter).addScaledVector(footRadial, activeSurfaceRadius(footRadial) + 0.8);
  orientShip(footHeading, footRadial);
  landed = true;
  enterButton.hidden = true;
  enterButton.style.display = "";
  exitButton.hidden = false;
  landingButton.hidden = false;
  hint.textContent = document.documentElement.classList.contains("pc-device") ? pcFlightHint() : "TOUCH CONTROLS · PINCH TO ZOOM";
  setStatus("BACK IN SHIP · READY FOR TAKEOFF");
}

exitButton.addEventListener("click", exitShip);
enterButton.addEventListener("click", enterShip);

function finishLanding() {
  // Settle the ship onto the local tangent plane so its landing attitude is flat.
  const surfaceUp = ship.position.clone().sub(planetCenter).normalize();
  const currentForward = new THREE.Vector3(0, 0, -1).applyQuaternion(ship.quaternion);
  orientShip(currentForward, surfaceUp);
  ship.position.copy(planetCenter).addScaledVector(surfaceUp, activeSurfaceRadius(surfaceUp) + 0.8);

  landed = true;
  landingAssist = false;
  landingTarget = null;
  surfaceVelocity = 0;
  speed = 0;
  velocity.set(0, 0, 0);
  landingButton.textContent = "LIFTOFF";
  setStatus("TOUCHDOWN · READY FOR LIFTOFF");
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  weaponCooldown = Math.max(0, weaponCooldown - dt);
  if (weaponTarget) {
    if (weaponTarget.mesh.visible && weaponTrackTime > 0) {
      weaponTrackTime = Math.max(0, weaponTrackTime - dt);
      weaponEnd.lerp(weaponTarget.mesh.position, 1 - Math.exp(-18 * dt));
      weaponGeometry.setFromPoints([weaponStart, weaponEnd]);
      if (weaponTrackTime <= 0) {
        weaponEnd.copy(weaponTarget.mesh.position);
        weaponGeometry.setFromPoints([weaponStart, weaponEnd]);
        checkDroneLaserHit();
        weaponTarget = null;
      }
    } else {
      weaponTarget = null;
    }
  }
  if (weaponFlashTime > 0) {
    weaponFlashTime -= dt;
    if (weaponFlashTime <= 0) weaponLaser.visible = false;
  }
  if (!gameStarted) {
    renderer.render(scene, camera);
    return;
  }

  // Track the active planet's position so landed ships and landing targets follow it.
  const previousActivePlanetCenter = new THREE.Vector3();
  activePlanet.getWorldPosition(previousActivePlanetCenter);

  // Drift meteors along the winding inter-system routes.
  for (const meteor of meteors) {
    if (meteor.respawn > 0) {
      meteor.respawn -= dt;
      if (meteor.respawn <= 0) {
        meteor.amount = meteor.maxAmount;
        meteor.mesh.visible = true;
      }
      continue;
    }
    meteor.phase = (meteor.phase + dt * 0.006) % 1;
    meteor.mesh.position.copy(meteor.route.getPoint(meteor.phase));
    meteor.mesh.rotation.x += meteor.spin * dt;
    meteor.mesh.rotation.y += meteor.spin * 0.7 * dt;
  }

  // Slowly animate the planets in the two distant star systems.
  for (const system of distantSystems) {
    system.angle += system.orbitSpeed * dt;
    system.planetMesh.position.set(
      Math.sin(system.angle) * system.orbitRadius,
      0,
      Math.cos(system.angle) * system.orbitRadius
    );
    system.planetMesh.rotation.y += dt * 0.02;
  }

  // Advance the planet around the sun and carry the ship with the moving
  // planetary frame so flight, landing, and walking stay planet-relative.
  const previousPlanetPosition = planet.position.clone();
  orbitAngle += orbitSpeed * dt;
  planet.position.set(
    orbitCenter.x + Math.sin(orbitAngle) * orbitRadius,
    previousPlanetPosition.y,
    orbitCenter.z + Math.cos(orbitAngle) * orbitRadius
  );
  for (const station of spaceStations) {
    station.system.planet.getWorldPosition(station.root.position);
    station.root.position.z += station.system.radius + 23;
  }
  const orbitDelta = planet.position.clone().sub(previousPlanetPosition);
  atmosphere.position.copy(planet.position);
  if (activePlanet === planet) {
    ship.position.add(orbitDelta);
    if (landingTarget) landingTarget.add(orbitDelta);
  }
  activePlanet.getWorldPosition(planetCenter);
  if (activePlanet !== planet) {
    const activePlanetDelta = planetCenter.clone().sub(previousActivePlanetCenter);
    if (landed || onFoot || dockedAtStation) ship.position.add(activePlanetDelta);
    if (landingTarget) landingTarget.add(activePlanetDelta);
  }
  updateStationDockPrompt();

  const forward = keys.has(keyBindings.forward) || touch.forward;
  const backward = keys.has(keyBindings.backward) || touch.back;
  const left = keys.has(keyBindings.left) || touch.left;
  const right = keys.has(keyBindings.right) || touch.right;
  const boosting = keys.has(keyBindings.boost) || keys.has("ShiftRight") || touch.boost;
  const ascend = keys.has(keyBindings.ascend);
  const descend = keys.has(keyBindings.descend);
  const pitchUp = keys.has(keyBindings.pitchUp);
  const pitchDown = keys.has(keyBindings.pitchDown);

  if (onFoot) {
    const yawAxis = footRadial.clone();
    footHeading.applyAxisAngle(yawAxis, footYaw);
    footYaw = 0;
    const rightVector = new THREE.Vector3().crossVectors(footHeading, footRadial).normalize();
    const move = new THREE.Vector3();
    if (forward || footInput.forward) move.add(footHeading);
    if (backward || footInput.backward) move.sub(footHeading);
    if (right || footInput.right) move.add(rightVector);
    if (left || footInput.left) move.sub(rightVector);
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(3.2 * dt / (activePlanetRadius + playerHeight));
      footRadial.add(move).normalize();
    }
    footHeading.addScaledVector(footRadial, -footHeading.dot(footRadial)).normalize();
    const footPosition = planetCenter.clone().addScaledVector(footRadial, activeSurfaceRadius(footRadial) + playerHeight);
    camera.position.copy(footPosition);
    camera.up.copy(footRadial);
    const viewDirection = footHeading.clone().applyAxisAngle(footRadial, footYaw);
    viewDirection.addScaledVector(footRadial, Math.sin(footPitch));
    camera.lookAt(footPosition.clone().add(viewDirection));
    regionLabel.textContent = "PLANET SURFACE";
    speedLabel.textContent = move.lengthSq() > 0 ? "3" : "0";
    activePlanet.rotation.y += dt * 0.025;
    if (activePlanet === planet) atmosphere.rotation.y = planet.rotation.y;
    stars.rotation.y += dt * 0.0015;
    renderer.render(scene, camera);
    return;
  }

  if (landingAssist && (forward || backward || left || right || boosting || ascend || descend)) {
    landingAssist = false;
    landingTarget = null;
    landingButton.textContent = "LANDING ASSIST";
    setStatus("ASSIST CANCELLED · MANUAL FLIGHT");
  }

  // Apply steering with quaternions only. Euler Y updates can recompose the
  // ship's existing pitch into an unwanted roll, so yaw around world-up.
  const joystickTurn = Math.abs(aimX) > 0.025 ? -aimX : 0;
  const buttonTurn = (left ? 1 : 0) - (right ? 1 : 0);
  const yawAmount = (buttonTurn + joystickTurn) * 1.25 * dt;
  if (Math.abs(yawAmount) > 0.00001) {
    const yawDelta = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0), yawAmount
    );
    ship.quaternion.premultiply(yawDelta).normalize();
  }

  // Screen-down (positive aimY) means nose DOWN; screen-up means nose UP.
  // Rotate around the ship's local wing-to-wing axis, never its roll axis.
  const pitchInput = THREE.MathUtils.clamp(aimY + (pitchDown ? 1 : 0) - (pitchUp ? 1 : 0), -1, 1);
  if (Math.abs(pitchInput) > 0.025) {
    const nextPitch = THREE.MathUtils.clamp(
      pitchTilt - pitchInput * 3.0 * dt,
      -MAX_PITCH_TILT,
      MAX_PITCH_TILT
    );
    const pitchStep = nextPitch - pitchTilt;
    if (Math.abs(pitchStep) > 0.000001) {
      const shipRightAxis = new THREE.Vector3(1, 0, 0).applyQuaternion(ship.quaternion).normalize();
      const pitchDelta = new THREE.Quaternion().setFromAxisAngle(shipRightAxis, pitchStep);
      ship.quaternion.premultiply(pitchDelta).normalize();
      pitchTilt = nextPitch;
    }
  }
  // Burn fuel while the ship is actually moving under propulsion.
  // Cruise is noticeable, boost burns faster, and vertical ascent uses fuel too.
  const poweredFlight = !landed && !onFoot && !dockedAtStation && (
    Math.abs(speed) > 0.35 || (!flightAssist && velocity.length() > 0.35) || verticalThrust > 0 || (ascend && surfaceVelocity < 10)
  );
  if (fuel > 0 && poweredFlight) {
    const burnRate = boosting ? (boosterPurchased ? 0.55 : 0.9) : verticalThrust > 0 ? 0.65 : ascend ? 0.65 : 0.35;
    fuel = Math.max(0, fuel - burnRate * (shipStats.mass/8) * dt);
    refreshFuelDisplay();
  }
  if (fuel <= 0) {
    verticalThrust = 0;
    thrustSlider.value = "0";
    thrustValue.textContent = "0%";
  }

  // Flight assist stabilizes the ship at idle. Disabled assist preserves world-space drift.
  const flightDirection = new THREE.Vector3(0, 0, -1).applyQuaternion(ship.quaternion);
  const boostMultiplier = boosting ? (boosterPurchased ? 1.5 : 1.25) : 1;
  if (flightAssist) {
    if (verticalThrust > 0 && fuel > 0) {
      speed = THREE.MathUtils.damp(speed, verticalThrust * shipStats.maxSpeed * boostMultiplier, shipStats.acceleration, dt);
    } else if (forward && fuel > 0) {
      speed = Math.min(speed + shipStats.acceleration * boostMultiplier * dt, shipStats.maxSpeed * boostMultiplier);
    } else if (backward && fuel > 0) {
      speed = Math.max(speed - 12 * dt, -5);
    } else {
      speed = THREE.MathUtils.damp(speed, 0, 0.22, dt);
    }
  } else {
    if (verticalThrust > 0 && fuel > 0) velocity.addScaledVector(flightDirection, shipStats.acceleration * verticalThrust * boostMultiplier * dt);
    if (forward && fuel > 0) velocity.addScaledVector(flightDirection, shipStats.acceleration * boostMultiplier * dt);
    if (backward && fuel > 0) velocity.addScaledVector(flightDirection, -12 * dt);
    const maxSpeed = shipStats.maxSpeed * boostMultiplier;
    if ((forward || backward || verticalThrust > 0) && velocity.length() > maxSpeed) velocity.setLength(maxSpeed);
    speed = velocity.dot(flightDirection);
  }

  const radial = ship.position.clone().sub(planetCenter);
  const distance = radial.length();
  radial.normalize();

  if (dockedAtStation) {
    const { position, normal } = stationPose(dockedAtStation);
    ship.position.copy(position).addScaledVector(normal, 22);
    velocity.set(0, 0, 0);
    speed = 0;
  } else if (landingAssist && landingTarget) {
    const toTarget = landingTarget.clone().sub(ship.position);
    const remaining = toTarget.length();
    if (remaining <= 0.3) {
      ship.position.copy(landingTarget);
      finishLanding();
    } else {
      ship.position.addScaledVector(toTarget.normalize(), Math.min(7 * dt, remaining));
    }
  } else {
    if (landed && ascend) {
      // Restore the configured default ship tilt when keyboard takeoff is used too.
      ship.quaternion.copy(defaultLiftoffTilt);
      pitchTilt = 0;
      camera.up.set(0, 1, 0);
      landed = false;
      surfaceVelocity = 8;
      landingButton.textContent = "LANDING ASSIST";
      setStatus("TAKING OFF");
    }

    if (!landed) {
      const direction = flightDirection;
      if (flightAssist) velocity.copy(direction).multiplyScalar(speed);
      ship.position.addScaledVector(velocity, dt);

      const currentRadial = ship.position.clone().sub(planetCenter);
      const currentDistance = currentRadial.length();
      currentRadial.normalize();

      if (currentDistance < activeAtmosphereRadius) {
        surfaceVelocity -= 2.6 * dt;
      } else if (flightAssist) {
        surfaceVelocity = THREE.MathUtils.damp(surfaceVelocity, 0, 1.5, dt);
      }
      if (descend) surfaceVelocity -= 5.5 * dt;
      if (ascend) surfaceVelocity += 10 * dt;
      surfaceVelocity = THREE.MathUtils.clamp(surfaceVelocity, -9, 10);
      if (Math.abs(surfaceVelocity) > 0.001) {
        ship.position.addScaledVector(currentRadial, surfaceVelocity * dt);
      }

      if (currentDistance < activeAtmosphereRadius) {
        const afterMove = ship.position.clone().sub(planetCenter);
        const groundRadius = activeSurfaceRadius(currentRadial) + 0.8;
        if (afterMove.length() <= groundRadius && surfaceVelocity < 0) {
          afterMove.setLength(groundRadius);
          ship.position.copy(planetCenter).add(afterMove);
          finishLanding();
        }
      }
    }
  }

  if (!dockedAtStation) updateEnemyDrones(dt);

  const currentDistance = ship.position.distanceTo(planetCenter);
  updateRegion(currentDistance);

  // Mining automatically locks the nearest intact meteor when it enters range.
  miningLaser.visible = false;
  miningTarget = null;
  if (miningActive && !landed && !onFoot && !dockedAtStation) {
    let nearestDistance = 58;
    for (const meteor of meteors) {
      if (!meteor.mesh.visible || meteor.amount <= 0) continue;
      const distanceToMeteor = ship.position.distanceTo(meteor.mesh.position);
      if (distanceToMeteor < nearestDistance) {
        nearestDistance = distanceToMeteor;
        miningTarget = meteor;
      }
    }
    if (miningTarget) {
      laserStart.set(0, 0, -1.05).applyQuaternion(ship.quaternion).add(ship.position);
      laserEnd.copy(miningTarget.mesh.position);
      laserGeometry.setFromPoints([laserStart, laserEnd]);
      miningLaser.visible = true;
      const extracted = Math.min(miningTarget.amount, dt * 0.72);
      miningTarget.amount -= extracted;
      collectedOre = Math.min(250, collectedOre + extracted);
      addDailyContractProgress("mine", extracted);
      updateSellUI();
      miningStatusLabel.textContent = "MINING · " + Math.ceil(miningTarget.amount) + " ORE LEFT";
      if (miningTarget.amount <= 0.01) {
        miningTarget.amount = 0;
        miningTarget.mesh.visible = false;
        miningTarget.respawn = 24;
        miningStatusLabel.textContent = "METEOR DEPLETED · SCANNING";
        miningTarget = null;
      }
      previousMiningStatus = "target";
    } else {
      miningStatusLabel.textContent = "NO METEOR IN RANGE · FLY CLOSER";
      if (previousMiningStatus !== "empty") setStatus("NO METEOR IN MINING RANGE");
      previousMiningStatus = "empty";
    }
  } else if (!miningActive) {
    miningStatusLabel.textContent = "METEOR SCANNER · READY";
    previousMiningStatus = "";
  } else {
    miningStatusLabel.textContent = dockedAtStation ? "DOCKED · PORT SERVICES ACTIVE" : "MINING UNAVAILABLE · BOARD SHIP";
  }
  exitButton.hidden = !landed || onFoot;
  if (!onFoot) shipCamera.update(dt);

  activePlanet.rotation.y += dt * 0.025;
  if (activePlanet === planet) atmosphere.rotation.y = planet.rotation.y;
  stars.rotation.y += dt * 0.0015;
  speedLabel.textContent = Math.round((flightAssist ? Math.abs(speed) : velocity.length()) * 12).toString();

  renderer.render(scene, camera);
}


// Three independent save slots stored locally in this browser/device.
const SAVE_STORAGE_KEY = "starforge-save-slots-v1";
let activeSaveSlot = null;
const initialOrbitAngle = orbitAngle;
const initialDistantAngles = distantSystems.map(system => system.angle);

function readSaveSlots() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVE_STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}
function writeSaveSlots(slots) {
  localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(slots));
}
function isSaveSnapshot(value) {
  return value && typeof value === "object" && [1, 2, 3].includes(value.version);
}
function downloadSaveBackup() {
  saveCurrentGame(false);
  const backup = { format: "STARFORGE-SAVES-V1", exportedAt: Date.now(), slots: readSaveSlots() };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "starforge-saves-" + new Date().toISOString().slice(0, 10) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  saveTransferStatus.textContent = "SAVE BACKUP DOWNLOADED";
}
async function restoreSaveBackup(file) {
  try {
    const backup = JSON.parse(await file.text());
    if (!backup || backup.format !== "STARFORGE-SAVES-V1" || !backup.slots || typeof backup.slots !== "object" || Array.isArray(backup.slots)) {
      throw new Error("This file is not a STARFORGE save backup.");
    }
    const validSlots = {};
    for (const slot of ["1", "2", "3"]) {
      if (Object.hasOwn(backup.slots, slot) && isSaveSnapshot(backup.slots[slot])) validSlots[slot] = backup.slots[slot];
    }
    if (!Object.keys(validSlots).length) throw new Error("No valid save slots were found in this file.");
    if (!confirm("Restore " + Object.keys(validSlots).length + " save slot(s)? This replaces the saves currently stored in this browser.")) return;
    writeSaveSlots(validSlots);
    if (activeSaveSlot !== null && !validSlots[String(activeSaveSlot)]) activeSaveSlot = null;
    renderSaveSlots();
    saveTransferStatus.textContent = "RESTORED " + Object.keys(validSlots).length + " SAVE SLOT(S)";
  } catch (error) {
    saveTransferStatus.textContent = error instanceof SyntaxError ? "COULD NOT READ THAT JSON FILE" : (error.message || "SAVE RESTORE FAILED");
  } finally {
    importSavesFile.value = "";
  }
}
exportSavesButton.addEventListener("click", downloadSaveBackup);
importSavesButton.addEventListener("click", () => importSavesFile.click());
importSavesFile.addEventListener("change", () => {
  if (importSavesFile.files?.[0]) restoreSaveBackup(importSavesFile.files[0]);
});
function saveSnapshot() {
  return {
    version: 3,
    savedAt: Date.now(),
    shipBlueprint: activeShipBlueprint ? JSON.parse(JSON.stringify(activeShipBlueprint)) : null,
    activeSystemIndex: Math.max(0, starSystems.findIndex(system => system.planet === activePlanet)),
    dockedStationIndex: dockedAtStation ? dockedAtStation.index : null,
    shipPosition: ship.position.toArray(),
    shipQuaternion: ship.quaternion.toArray(),
    homeOrbitAngle: orbitAngle,
    distantAngles: distantSystems.map(system => system.angle),
    fuel,
    credits: developerMode && developerModeBackup ? developerModeBackup.credits : credits,
    collectedOre,
    warpCorePurchased: developerMode && developerModeBackup ? developerModeBackup.warpCorePurchased : warpCorePurchased,
    boosterPurchased: developerMode && developerModeBackup ? developerModeBackup.boosterPurchased : boosterPurchased,
    laserPurchased: developerMode && developerModeBackup ? developerModeBackup.laserPurchased : laserPurchased,
    visitedSystems: Array.from(visitedSystems),
    completedMissions: Array.from(completedMissions),
    activeMission: activeMission ? { ...activeMission } : null,
    dailyContractState: { ...dailyContractState },
    speed, velocity: velocity.toArray(), surfaceVelocity, landed, onFoot, landingAssist,
    landingTarget: landingTarget ? landingTarget.toArray() : null,
    pitchTilt, verticalThrust,
    footRadial: footRadial.toArray(),
    footHeading: footHeading.toArray(),
    footPitch, footYaw,
    miningActive,
    meteors: meteors.map(meteor => ({ phase: meteor.phase, amount: meteor.amount, respawn: meteor.respawn }))
  };
}
function saveCurrentGame(showMessage = true) {
  if (activeSaveSlot === null || !gameStarted) return false;
  try {
    const slots = readSaveSlots();
    slots[String(activeSaveSlot)] = saveSnapshot();
    writeSaveSlots(slots);
    if (showMessage) {
      saveGameButton.textContent = "SAVED!";
      setTimeout(() => { saveGameButton.textContent = "SAVE " + activeSaveSlot; }, 1100);
    }
    return true;
  } catch (error) {
    if (showMessage) setStatus("SAVE FAILED · BROWSER STORAGE UNAVAILABLE");
    return false;
  }
}
function refreshSaveUI() {
  refreshFuelDisplay();
  thrustSlider.value = String(Math.round(verticalThrust * 100));
  thrustValue.textContent = Math.round(verticalThrust * 100) + "%";
  updateSellUI();
  updateWarpCoreUI();
  updateDailyContractUI();
  mineButton.classList.toggle("active", miningActive);
  mineButton.textContent = miningActive ? "STOP MINING" : "MINE";
  touchOverlay.classList.toggle("on-foot", onFoot);
  if (onFoot) {
    exitButton.hidden = true;
    enterButton.hidden = false;
    enterButton.style.display = "block";
    landingButton.hidden = true;
    hint.textContent = document.documentElement.classList.contains("pc-device") ? pcWalkHint() : "D-PAD TO WALK · DRAG TO LOOK · ENTER SHIP TO FLY";
    camera.position.copy(planetCenter).addScaledVector(footRadial, activeSurfaceRadius(footRadial) + playerHeight);
    camera.up.copy(footRadial);
    const viewDirection = footHeading.clone().applyAxisAngle(footRadial, footYaw);
    viewDirection.addScaledVector(footRadial, Math.sin(footPitch));
    camera.lookAt(camera.position.clone().add(viewDirection));
  } else {
    enterButton.hidden = true;
    enterButton.style.display = "";
    exitButton.hidden = !landed;
    landingButton.hidden = false;
    landingButton.textContent = landed ? "LIFTOFF" : landingAssist ? "CANCEL LANDING" : "LANDING ASSIST";
    hint.textContent = document.documentElement.classList.contains("pc-device") ? pcFlightHint() : "TOUCH CONTROLS · PINCH TO ZOOM";
    camera.up.set(0, 1, 0);
  }
  if (miningActive) miningStatusLabel.textContent = "SCANNING FOR METEORS…";
}
function startFreshSave(slotNumber, blueprint) {
  if(!applyShipBlueprint(blueprint)){setStatus("SELECT A VALID SHIP BLUEPRINT");return;}
  activeSaveSlot = slotNumber;
  saveGameButton.textContent = "SAVE " + slotNumber;
  dockedAtStation = null;
  nearStation = null;
  stationPanel.hidden = true;
  activePlanet = starSystems[0].planet;
  activePlanetRadius = starSystems[0].radius;
  activeAtmosphereRadius = activePlanetRadius + 8.5;
  activeLandingHeight = activePlanetRadius + 0.8;
  orbitAngle = initialOrbitAngle;
  planet.position.set(orbitCenter.x + Math.sin(orbitAngle) * orbitRadius, orbitCenter.y, orbitCenter.z + Math.cos(orbitAngle) * orbitRadius);
  atmosphere.position.copy(planet.position);
  distantSystems.forEach((system,index) => {
    system.angle = initialDistantAngles[index];
    system.planetMesh.position.set(Math.sin(system.angle)*system.orbitRadius,0,Math.cos(system.angle)*system.orbitRadius);
  });
  activePlanet.getWorldPosition(planetCenter);
  ship.position.copy(planetCenter).add(new THREE.Vector3(0, 0, activePlanetRadius + 48));
  ship.quaternion.copy(defaultOrientation.ori);
  speed = 0; surfaceVelocity = 0; velocity.set(0, 0, 0); landed = false; onFoot = false;
  landingAssist = false; landingTarget = null; pitchTilt = 0;
  verticalThrust = 0; fuel = shipStats.fuelCapacity; credits = 100; collectedOre = 0; warpCorePurchased = false; boosterPurchased = false; laserPurchased = false;
  developerModeBackup = null;
  if (developerMode) { captureNormalProgress(); applyDeveloperMode(); }
  visitedSystems.clear(); visitedSystems.add("SOLARA"); completedMissions.clear(); activeMission = null;
  dailyContractState = { date: utcDateString(), progress: 0, claimed: false, streak: 0, lastClaimDate: "" };
  footRadial.set(0,1,0); footHeading.set(0,0,-1); footPitch = 0; footYaw = 0;
  miningActive = false; miningTarget = null; previousMiningStatus = "";
  mineButton.classList.remove("active"); mineButton.textContent = "MINE";
  for (let i=0;i<meteors.length;i++) {
    meteors[i].phase = ((i % 2) * 0.48 + Math.floor(i/2) * 0.117) % 1;
    meteors[i].amount = meteors[i].maxAmount;
    meteors[i].respawn = 0;
    meteors[i].mesh.visible = true;
  }
  keys.clear();
  for (const direction of Object.keys(footInput)) footInput[direction] = false;
  aimX = 0; aimY = 0; touch.boost = false;
  thrustSlider.value = "0"; thrustValue.textContent = "0%";
  landingButton.textContent = "LANDING ASSIST";
  setStatus("NEW UNIVERSE · SOLARA SYSTEM");
  renderStarMap();
  refreshSaveUI();
  gameStarted = true;
  mainMenu.hidden = true;
  saveSelector.hidden = true;
  saveCurrentGame(false);
}
function loadSave(slotNumber) {
  const snapshot = readSaveSlots()[String(slotNumber)];
  if (!snapshot || ![1, 2, 3].includes(snapshot.version)) return false;
  activeSaveSlot = slotNumber;
  saveGameButton.textContent = "SAVE " + slotNumber;
  const systemIndex = Math.max(0,Math.min(starSystems.length-1,Number(snapshot.activeSystemIndex)||0));
  dockedAtStation = Number.isInteger(snapshot.dockedStationIndex) && snapshot.dockedStationIndex === systemIndex ? spaceStations[systemIndex] : null;
  nearStation = null;
  activePlanet = starSystems[systemIndex].planet;
  activePlanetRadius = starSystems[systemIndex].radius;
  activeAtmosphereRadius = activePlanetRadius + (systemIndex === 0 ? 8.5 : 8);
  activeLandingHeight = activePlanetRadius + 0.8;
  orbitAngle = Number.isFinite(snapshot.homeOrbitAngle) ? snapshot.homeOrbitAngle : initialOrbitAngle;
  planet.position.set(orbitCenter.x + Math.sin(orbitAngle)*orbitRadius,orbitCenter.y,orbitCenter.z + Math.cos(orbitAngle)*orbitRadius);
  atmosphere.position.copy(planet.position);
  distantSystems.forEach((system,index) => {
    system.angle = Number.isFinite(snapshot.distantAngles?.[index]) ? snapshot.distantAngles[index] : initialDistantAngles[index];
    system.planetMesh.position.set(Math.sin(system.angle)*system.orbitRadius,0,Math.cos(system.angle)*system.orbitRadius);
  });
  activePlanet.getWorldPosition(planetCenter);
  if(snapshot.shipBlueprint) applyShipBlueprint(snapshot.shipBlueprint); else restoreStarterShip();
  if (Array.isArray(snapshot.shipPosition) && snapshot.shipPosition.length === 3) ship.position.fromArray(snapshot.shipPosition);
  if (Array.isArray(snapshot.shipQuaternion) && snapshot.shipQuaternion.length === 4) ship.quaternion.fromArray(snapshot.shipQuaternion).normalize();
  fuel = THREE.MathUtils.clamp(Number(snapshot.fuel)||0,0,shipStats.fuelCapacity);
  credits = Math.max(0,Number(snapshot.credits)||0);
  collectedOre = THREE.MathUtils.clamp(Number(snapshot.collectedOre)||0,0,250);
  warpCorePurchased = Boolean(snapshot.warpCorePurchased);
  boosterPurchased = Boolean(snapshot.boosterPurchased);
  laserPurchased = Boolean(snapshot.laserPurchased);
  developerModeBackup = null;
  if (developerMode) { captureNormalProgress(); applyDeveloperMode(); }
  visitedSystems.clear();
  (Array.isArray(snapshot.visitedSystems) ? snapshot.visitedSystems : ["SOLARA"]).forEach(name => { if (starSystems.some(system=>system.name===name)) visitedSystems.add(name); });
  if (!visitedSystems.size) visitedSystems.add("SOLARA");
  completedMissions.clear();
  (Array.isArray(snapshot.completedMissions) ? snapshot.completedMissions : []).forEach(id => { if (typeof id === "string") completedMissions.add(id); });
  activeMission = snapshot.activeMission && typeof snapshot.activeMission === "object" ? { ...snapshot.activeMission } : null;
  const savedDaily = snapshot.dailyContractState;
  dailyContractState = savedDaily && typeof savedDaily === "object" ? {
    date: typeof savedDaily.date === "string" ? savedDaily.date : utcDateString(),
    progress: Number.isFinite(Number(savedDaily.progress)) ? Math.max(0, Math.min(20, Number(savedDaily.progress))) : 0,
    claimed: Boolean(savedDaily.claimed),
    streak: Number.isFinite(Number(savedDaily.streak)) ? Math.max(0, Math.min(9999, Math.floor(Number(savedDaily.streak)))) : 0,
    lastClaimDate: typeof savedDaily.lastClaimDate === "string" ? savedDaily.lastClaimDate : ""
  } : { date: utcDateString(), progress: 0, claimed: false, streak: 0, lastClaimDate: "" };
  ensureDailyContractCurrent();
  speed = Number(snapshot.speed)||0;
  if (Array.isArray(snapshot.velocity) && snapshot.velocity.length === 3 && snapshot.velocity.every(Number.isFinite)) velocity.fromArray(snapshot.velocity);
  else velocity.copy(new THREE.Vector3(0, 0, -1).applyQuaternion(ship.quaternion)).multiplyScalar(speed);
  surfaceVelocity = Number(snapshot.surfaceVelocity)||0;
  landed = Boolean(snapshot.landed);
  onFoot = Boolean(snapshot.onFoot);
  landingAssist = Boolean(snapshot.landingAssist);
  landingTarget = Array.isArray(snapshot.landingTarget) && snapshot.landingTarget.length===3 ? new THREE.Vector3().fromArray(snapshot.landingTarget) : null;
  if (snapshot.version === 1) {
    // Migrate positions from the previous 1x planetary layout.
    let oldPlanetCenter;
    let oldOrbitRadius;
    if (systemIndex === 0) {
      oldOrbitRadius = originalOrbitOffset.length();
      oldPlanetCenter = originalOrbitCenter.clone().add(new THREE.Vector3(
        Math.sin(orbitAngle) * oldOrbitRadius, 0, Math.cos(orbitAngle) * oldOrbitRadius
      ));
    } else {
      const oldSystem = distantSystems[systemIndex - 1];
      oldOrbitRadius = oldSystem.orbitRadius / PLANET_SCALE;
      oldPlanetCenter = oldSystem.center.clone().divideScalar(PLANET_SCALE).add(new THREE.Vector3(
        Math.sin(oldSystem.angle) * oldOrbitRadius, 0, Math.cos(oldSystem.angle) * oldOrbitRadius
      ));
    }
    const oldDistance = ship.position.distanceTo(oldPlanetCenter);
    const direction = ship.position.clone().sub(oldPlanetCenter);
    if (direction.lengthSq() < 0.001) direction.set(0, 0, 1);
    direction.normalize();
    const newDistance = snapshot.landed || snapshot.onFoot
      ? activeSurfaceRadius(direction) + 0.8
      : activePlanetRadius + Math.max(48, oldDistance - oldOrbitRadius);
    ship.position.copy(planetCenter).addScaledVector(direction, newDistance);
    if (landingTarget) {
      const targetDirection = landingTarget.clone().sub(oldPlanetCenter).normalize();
      landingTarget.copy(planetCenter).addScaledVector(targetDirection, activeSurfaceRadius(targetDirection) + 0.8);
    }
  } else if (snapshot.landed || snapshot.onFoot) {
    const surfaceDirection = ship.position.clone().sub(planetCenter);
    if (surfaceDirection.lengthSq() < 0.001) surfaceDirection.set(0, 0, 1);
    surfaceDirection.normalize();
    ship.position.copy(planetCenter).addScaledVector(surfaceDirection, activeSurfaceRadius(surfaceDirection) + 0.8);
  }
  pitchTilt = Number(snapshot.pitchTilt)||0;
  verticalThrust = THREE.MathUtils.clamp(Number(snapshot.verticalThrust)||0,0,1);
  if (Array.isArray(snapshot.footRadial) && snapshot.footRadial.length===3) footRadial.fromArray(snapshot.footRadial).normalize();
  if (Array.isArray(snapshot.footHeading) && snapshot.footHeading.length===3) footHeading.fromArray(snapshot.footHeading).normalize();
  // Camera look is intentionally reset to its neutral view on every load.
  footPitch = 0;
  footYaw = 0;
  camera.up.set(0, 1, 0);
  miningActive = Boolean(snapshot.miningActive);
  if (Array.isArray(snapshot.meteors)) snapshot.meteors.forEach((saved,index) => {
    if (!meteors[index] || !saved) return;
    meteors[index].phase = Number.isFinite(saved.phase) ? saved.phase : meteors[index].phase;
    meteors[index].amount = THREE.MathUtils.clamp(Number(saved.amount)||0,0,meteors[index].maxAmount);
    meteors[index].respawn = Math.max(0,Number(saved.respawn)||0);
    meteors[index].mesh.visible = meteors[index].respawn <= 0 && meteors[index].amount > 0;
  });
  if (activePlanet === planet) {
    ship.position.add(new THREE.Vector3(0,0,0));
  }
  keys.clear();
  for (const direction of Object.keys(footInput)) footInput[direction] = false;
  aimX = 0; aimY = 0;
  renderStarMap();
  refreshSaveUI();
  refreshDeveloperModeUI();
  stationPanel.hidden = !dockedAtStation;
  if (dockedAtStation) {
    stationServiceStatus.textContent = "DOCKED · " + dockedAtStation.name;
    updateStationServices();
  }
  // Reposition using the same camera controller used during normal flight.
  if (!onFoot) shipCamera.snap();
  setStatus("SAVE " + slotNumber + " LOADED");
  gameStarted = true;
  mainMenu.hidden = true;
  saveSelector.hidden = true;
  saveCurrentGame(false);
  return true;
}
const SHIP_LIBRARY_KEY="starforge-ship-library-v1";
function renderShipPicker(){shipPickerList.replaceChildren();let ships=[];try{ships=JSON.parse(localStorage.getItem(SHIP_LIBRARY_KEY)||"[]")}catch{}if(!Array.isArray(ships))ships=[];if(!ships.length){const p=document.createElement("p");p.className="faction-empty";p.textContent="Your hangar is empty. Open Ship Builder, create a ship, and save it with a name.";shipPickerList.append(p);return;}ships.forEach(bp=>{const row=document.createElement("div");row.className="save-slot";const b=document.createElement("button");b.type="button";b.className="save-slot-main";const title=document.createElement("strong"),detail=document.createElement("span");title.textContent=bp.name;const st=calculateShipStats(bp);detail.textContent="MAX SPEED "+Math.round(st.maxSpeed)+" · ACCEL "+st.acceleration.toFixed(1)+" · FUEL "+st.fuelCapacity;b.append(title,detail);b.onclick=()=>{shipPicker.hidden=true;startFreshSave(pendingNewSaveSlot,bp)};row.append(b);shipPickerList.append(row)})}
function renderSaveSlots() {
  saveSlotList.replaceChildren();
  const slots = readSaveSlots();
  for (let slot=1;slot<=3;slot++) {
    const saved = slots[String(slot)];
    const row = document.createElement("div");
    row.className = "save-slot";
    const main = document.createElement("button");
    main.type = "button";
    main.className = "save-slot-main" + (saved ? "" : " empty");
    const title = document.createElement("strong");
    title.textContent = "SAVE SLOT " + slot;
    const detail = document.createElement("span");
    detail.textContent = saved ? "LAST SAVED · " + new Date(saved.savedAt || Date.now()).toLocaleString() + " · TAP TO LOAD" : "EMPTY SLOT · START NEW GAME";
    main.append(title,detail);
    main.addEventListener("click",()=>{if(saved){loadSave(slot)}else{pendingNewSaveSlot=slot;renderShipPicker();saveSelector.hidden=true;shipPicker.hidden=false;}});
    row.append(main);
    if (saved) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "save-slot-delete";
      remove.textContent = "DEL";
      remove.setAttribute("aria-label","Delete save slot " + slot);
      remove.addEventListener("click", () => {
        if (!confirm("Delete Save Slot " + slot + "? This cannot be undone.")) return;
        const current = readSaveSlots();
        delete current[String(slot)];
        writeSaveSlots(current);
        if (activeSaveSlot === slot) activeSaveSlot = null;
        renderSaveSlots();
      });
      row.append(remove);
    }
    saveSlotList.append(row);
  }
}
saveGameButton.addEventListener("click", () => {
  if (!saveCurrentGame(true)) setStatus("NO ACTIVE SAVE SLOT");
});
setInterval(() => { if (gameStarted && activeSaveSlot !== null) saveCurrentGame(false); }, 5000);
setInterval(updateDailyContractUI, 60000);
addEventListener("pagehide", () => { saveCurrentGame(false); });
addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveCurrentGame(false); });

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerHeight > innerWidth ? 72 : 65;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.setSize(innerWidth, innerHeight);
});

animate();
loading.classList.add("hidden");
setTimeout(() => loading.remove(), 600);

