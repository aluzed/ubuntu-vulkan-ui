const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const os = require("os");
const fs = require("fs");
const { exec } = require("child_process");
const { promisify } = require("util");

const execAsync = promisify(exec);

const CONFIG_DIR = path.join(os.homedir(), ".config", "ubuntu-vulkan-ui");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");

function scanGamesDirectory() {
  const gamesDir = path.join(os.homedir(), "games");
  if (!fs.existsSync(gamesDir)) {
    return [];
  }

  const gameDirs = fs
    .readdirSync(gamesDir, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .map((dirent) => dirent.name);

  return gameDirs.map((gameName) => ({
    name: gameName,
    executable: "",
    showFps: false,
    gameFolder: "",
  }));
}

function getConfig() {
  if (!fs.existsSync(CONFIG_FILE)) {
    const games = scanGamesDirectory();
    const config = { games };
    saveConfig(config);
    return config;
  }
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf-8"));
    const gamesDir = path.join(os.homedir(), "games");
    if (fs.existsSync(gamesDir)) {
      const existingDirs = fs
        .readdirSync(gamesDir, { withFileTypes: true })
        .filter((dirent) => dirent.isDirectory())
        .map((dirent) => dirent.name);

      existingDirs.forEach((gameName) => {
        if (!config.games.find((g) => g.name === gameName)) {
          config.games.push({
            name: gameName,
            executable: "",
            showFps: false,
            gameFolder: "",
          });
        }
      });

      config.games = config.games.filter((game) =>
        existingDirs.includes(game.name),
      );
      saveConfig(config);
    }
    return config;
  } catch (e) {
    return { games: [] };
  }
}

function saveConfig(config) {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  mainWindow.loadFile("dist/index.html");
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

ipcMain.handle("get-games", async () => {
  const config = getConfig();
  return config.games || [];
});

ipcMain.handle(
  "add-game",
  async (event, gameName, installerPath, gameFolder) => {
    const gamesDir = path.join(os.homedir(), "games");
    const gameDir = path.join(gamesDir, gameName);

    await execAsync(`mkdir -p "${gameDir}"`);
    await execAsync(`WINEPREFIX="${gameDir}" winecfg`);
    await execAsync(`WINEPREFIX="${gameDir}" wine "${installerPath}"`);

    const config = getConfig();
    const gameConfig = {
      name: gameName,
      executable: "",
      showFps: false,
      gameFolder: gameFolder,
    };
    config.games.push(gameConfig);
    saveConfig(config);

    return { success: true };
  },
);

ipcMain.handle("run-game", async (event, gameName, executable, showFps, gameFolder) => {
  const gameDir = path.join(os.homedir(), "games", gameName);

  let command;
  if (showFps) {
    command = `cd "${gameFolder}" && __NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia MESA_VK_DEVICE_SELECT=1 MESA_VK_DEVICE_SELECT_FORCE_DEFAULT_DEVICE=0 MANGOHUD=1 MANGOHUD_DLSYM=1 MANGOHUD_CONFIG=fps,gpuload,gpu_temp mangohud WINEPREFIX="${gameDir}" wine "${executable}"`;
  } else {
    command = `cd "${gameFolder}" && __NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia MESA_VK_DEVICE_SELECT=1 MESA_VK_DEVICE_SELECT_FORCE_DEFAULT_DEVICE=0 DXVK_HUD=fps,gpuload,devinfo WINEPREFIX="${gameDir}" wine "${executable}"`;
  }

  exec(command, (error, stdout, stderr) => {
    if (error) {
      console.error(`Error running game: ${error}`);
    }
  });

  return { success: true };
});

ipcMain.handle("delete-game", async (event, gameName) => {
  const gameDir = path.join(os.homedir(), "games", gameName);

  await execAsync(`rm -rf "${gameDir}"`);

  const config = getConfig();
  config.games = config.games.filter((game) => game.name !== gameName);
  saveConfig(config);

  return { success: true };
});

ipcMain.handle(
  "update-game-executable",
  async (event, gameName, executable, gameFolder) => {
    const config = getConfig();
    const game = config.games.find((g) => g.name === gameName);

    if (game) {
      game.executable = executable;
      game.gameFolder = gameFolder;
      saveConfig(config);
    }

    return { success: true };
  },
);

ipcMain.handle("toggle-fps", async (event, gameName, showFps) => {
  const config = getConfig();
  const game = config.games.find((g) => g.name === gameName);

  if (game) {
    game.showFps = showFps;
    saveConfig(config);
  }

  return { success: true };
});

const { dialog } = require("electron");

ipcMain.handle("select-file", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openFile"],
    filters: [{ name: "Executable", extensions: ["exe"] }],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }

  return { canceled: false, filePath: result.filePaths[0] };
});

ipcMain.handle("select-folder", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openDirectory"],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }

  return { canceled: false, folderPath: result.filePaths[0] };
});
