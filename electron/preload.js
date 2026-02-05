const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getGames: () => ipcRenderer.invoke('get-games'),
  addGame: (gameName, installerPath, gameFolder) => ipcRenderer.invoke('add-game', gameName, installerPath, gameFolder),
  runGame: (gameName, executable, showFps, gameFolder) => ipcRenderer.invoke('run-game', gameName, executable, showFps, gameFolder),
  deleteGame: (gameName) => ipcRenderer.invoke('delete-game', gameName),
  updateGameExecutable: (gameName, executable, gameFolder) => ipcRenderer.invoke('update-game-executable', gameName, executable, gameFolder),
  toggleFps: (gameName, showFps) => ipcRenderer.invoke('toggle-fps', gameName, showFps),
  selectFile: () => ipcRenderer.invoke('select-file'),
  selectFolder: () => ipcRenderer.invoke('select-folder')
})
