const baseRoles = [
  {
    id: "cupidon",
    name: "Cupidon",
    description: "Lie deux joueurs par le lien amoureux au début de la partie.",
  },
  {
    id: "sorciere",
    name: "Sorcière",
    description: "Possède une potion de vie et une potion de mort.",
  },
  {
    id: "loup",
    name: "Loup-garou",
    description: "Élimine un villageois chaque nuit avec la meute.",
  },
  {
    id: "villageois",
    name: "Villageois",
    description: "Ne possède pas de pouvoir particulier.",
  },
];

const advancedRoles = [
  {
    id: "voyante",
    name: "Voyante",
    description: "Peut découvrir l'identité d'un joueur chaque nuit.",
  },
  {
    id: "chasseur",
    name: "Chasseur",
    description: "Tire sur un joueur lorsqu'il est éliminé.",
  },
  {
    id: "salvateur",
    name: "Salvateur",
    description: "Protège un joueur contre les attaques nocturnes.",
  },
  {
    id: "enfant",
    name: "Enfant sauvage",
    description: "Choisit un modèle, puis devient loup-garou si le modèle meurt.",
  },
  {
    id: "ancien",
    name: "Ancien",
    description: "Résiste à une attaque nocturne avant de mourir.",
  },
  {
    id: "idiot",
    name: "Idiot du village",
    description: "Peut survivre à un vote de villageois une fois.",
  },
  {
    id: "bouc",
    name: "Bouc émissaire",
    description: "Sacrifié si aucun joueur n'est éliminé au vote.",
  },
  {
    id: "corbeau",
    name: "Corbeau",
    description: "Ajoute des voix contre un joueur au vote du lendemain.",
  },
  {
    id: "renard",
    name: "Renard",
    description: "Peut sonder un trio de joueurs pour détecter un loup.",
  },
];

const allRoles = [...baseRoles, ...advancedRoles];

const playerForm = document.getElementById("playerForm");
const playerNameInput = document.getElementById("playerName");
const playerList = document.getElementById("playerList");
const assignRolesButton = document.getElementById("assignRoles");
const resetGameButton = document.getElementById("resetGame");
const startNightButton = document.getElementById("startNight");
const startDayButton = document.getElementById("startDay");
const phaseLabel = document.getElementById("phaseLabel");
const phaseDescription = document.getElementById("phaseDescription");
const dayCounter = document.getElementById("dayCounter");
const questForm = document.getElementById("questForm");
const questPlayerSelect = document.getElementById("questPlayer");
const questRoleSelect = document.getElementById("questRole");
const roleGrid = document.getElementById("roleGrid");
const logContainer = document.getElementById("log");
const storageSaveButton = document.getElementById("storageSave");
const storageLoadButton = document.getElementById("storageLoad");
const storageClearButton = document.getElementById("storageClear");
const storageStatus = document.getElementById("storageStatus");
const storageLabel = document.getElementById("storageLabel");
const storageDot = storageStatus.querySelector(".status-dot");

const gameState = {
  players: [],
  day: 1,
  phase: "Préparation",
  phaseDescription: "Ajoutez les joueurs puis attribuez les rôles de départ.",
  logs: [],
};

const storageKey = "loup-garou-state";

const setPhase = (phase, description) => {
  gameState.phase = phase;
  gameState.phaseDescription = description;
  phaseLabel.textContent = phase;
  phaseDescription.textContent = description;
};

const log = (message) => {
  gameState.logs.unshift({
    id: crypto.randomUUID(),
    message,
    timestamp: new Date().toISOString(),
  });
  renderLogs();
  saveState();
};

const renderLogs = () => {
  logContainer.innerHTML = "";
  gameState.logs.slice(0, 30).forEach((entry) => {
    const item = document.createElement("div");
    item.className = "log-entry";
    item.textContent = entry.message;
    logContainer.append(item);
  });
};

const refreshRoleLibrary = () => {
  roleGrid.innerHTML = "";
  allRoles.forEach((role) => {
    const card = document.createElement("div");
    card.className = "role-card";
    card.innerHTML = `<h4>${role.name}</h4><p class="muted">${role.description}</p>`;
    roleGrid.append(card);
  });

  questRoleSelect.innerHTML = "";
  allRoles
    .filter((role) => role.id !== "villageois")
    .forEach((role) => {
      const option = document.createElement("option");
      option.value = role.id;
      option.textContent = role.name;
      questRoleSelect.append(option);
    });
};

const refreshPlayers = () => {
  playerList.innerHTML = "";
  questPlayerSelect.innerHTML = "";

  gameState.players.forEach((player) => {
    const item = document.createElement("li");
    item.className = "player-card";
    item.innerHTML = `
      <div class="player-header">
        <span>${player.name}</span>
        <span class="badge">${player.role.name}</span>
      </div>
      <p class="muted">${player.status}</p>
    `;
    item.addEventListener("click", () => {
      log(`${player.name} · Rôle : ${player.role.name} · ${player.status}`);
    });
    playerList.append(item);

    if (player.role.id === "villageois") {
      const option = document.createElement("option");
      option.value = player.id;
      option.textContent = player.name;
      questPlayerSelect.append(option);
    }
  });
};

const getRoleById = (roleId) => allRoles.find((role) => role.id === roleId);

const setStorageStatus = (status, message) => {
  storageDot.classList.remove("ready", "error");
  if (status === "ready") {
    storageDot.classList.add("ready");
  }
  if (status === "error") {
    storageDot.classList.add("error");
  }
  storageLabel.textContent = message;
};

const applyState = (state) => {
  if (!state || !Array.isArray(state.players)) return false;
  gameState.players = state.players;
  gameState.day = state.day ?? 1;
  gameState.phase = state.phase ?? "Préparation";
  gameState.phaseDescription =
    state.phaseDescription ?? "Ajoutez les joueurs puis attribuez les rôles de départ.";
  gameState.logs = state.logs ?? [];
  dayCounter.textContent = String(gameState.day);
  setPhase(gameState.phase, gameState.phaseDescription);
  refreshPlayers();
  renderLogs();
  return true;
};

const saveState = () => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(gameState));
    setStorageStatus("ready", "Sauvegarde locale active");
  } catch (error) {
    setStorageStatus("error", "Impossible de sauvegarder");
  }
};

const loadState = () => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      setStorageStatus("error", "Aucune sauvegarde");
      return;
    }
    const parsed = JSON.parse(raw);
    if (applyState(parsed)) {
      setStorageStatus("ready", "Sauvegarde restaurée");
    } else {
      setStorageStatus("error", "Sauvegarde invalide");
    }
  } catch (error) {
    setStorageStatus("error", "Sauvegarde corrompue");
  }
};

const clearState = () => {
  localStorage.removeItem(storageKey);
  setStorageStatus("error", "Sauvegarde effacée");
};

const assignBaseRoles = () => {
  if (gameState.players.length === 0) {
    log("Ajoutez des joueurs avant d'attribuer les rôles.");
    return;
  }

  const rolesPool = [...baseRoles];
  const fallbackRole = baseRoles.find((role) => role.id === "villageois");

  gameState.players = gameState.players.map((player, index) => {
    const role = rolesPool[index] || fallbackRole;
    return { ...player, role, status: `Rôle attribué : ${role.name}` };
  });

  refreshPlayers();
  setPhase("Préparation", "Tous les rôles de départ ont été attribués.");
  log("Rôles de départ assignés.");
};

const addPlayer = (name) => {
  const player = {
    id: crypto.randomUUID(),
    name,
    role: getRoleById("villageois"),
    status: "En attente de rôle.",
  };

  gameState.players.push(player);
  refreshPlayers();
  log(`Joueur ajouté : ${name}`);
};

const resetGame = () => {
  gameState.players = [];
  gameState.day = 1;
  gameState.logs = [];
  dayCounter.textContent = "1";
  setPhase("Préparation", "Ajoutez les joueurs puis attribuez les rôles de départ.");
  refreshPlayers();
  renderLogs();
  log("Partie réinitialisée.");
};

const startNight = () => {
  setPhase("Nuit", "Les rôles nocturnes se réveillent dans l'ordre du narrateur.");
  log("La nuit commence.");
};

const startDay = () => {
  gameState.day += 1;
  dayCounter.textContent = String(gameState.day);
  setPhase("Jour", "Le village débat, vote et lance les quêtes quotidiennes.");
  log("Le jour se lève.");
};

playerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = playerNameInput.value.trim();
  if (!name) return;
  addPlayer(name);
  playerNameInput.value = "";
});

assignRolesButton.addEventListener("click", assignBaseRoles);
resetGameButton.addEventListener("click", resetGame);
startNightButton.addEventListener("click", startNight);
startDayButton.addEventListener("click", startDay);

storageSaveButton.addEventListener("click", saveState);
storageLoadButton.addEventListener("click", loadState);
storageClearButton.addEventListener("click", clearState);

questForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const playerId = questPlayerSelect.value;
  const newRoleId = questRoleSelect.value;

  const player = gameState.players.find((entry) => entry.id === playerId);
  if (!player) {
    log("Sélectionnez un villageois disponible.");
    return;
  }

  const newRole = getRoleById(newRoleId);
  if (!newRole) {
    log("Rôle indisponible.");
    return;
  }

  player.role = newRole;
  player.status = `A accompli une quête : ${newRole.name}`;

  refreshPlayers();
  log(`${player.name} devient ${newRole.name} après sa quête.`);
});

refreshRoleLibrary();
refreshPlayers();
renderLogs();
loadState();
