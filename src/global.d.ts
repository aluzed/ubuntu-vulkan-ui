declare global {
  interface Window {
    electronAPI: {
      getGames: () => Promise<Array<{ name: string; executable: string; showFps: boolean; gameFolder: string }>>
      addGame: (gameName: string, installerPath: string, gameFolder: string) => Promise<{ success: boolean }>
      runGame: (gameName: string, executable: string, showFps: boolean, gameFolder: string) => Promise<{ success: boolean }>
      deleteGame: (gameName: string) => Promise<{ success: boolean }>
      updateGameExecutable: (gameName: string, executable: string, gameFolder: string) => Promise<{ success: boolean }>
      toggleFps: (gameName: string, showFps: boolean) => Promise<{ success: boolean }>
      selectFile: () => Promise<{ canceled: boolean; filePath?: string }>
      selectFolder: () => Promise<{ canceled: boolean; folderPath?: string }>
    }
  }
}

export {}
