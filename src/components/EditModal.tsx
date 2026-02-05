import { useState, useEffect } from 'react'

interface EditModalProps {
  game: { name: string; executable: string; showFps: boolean; gameFolder: string }
  onClose: () => void
  onUpdate: (executable: string, gameFolder: string) => void
}

function EditModal({ game, onClose, onUpdate }: EditModalProps) {
  const [executable, setExecutable] = useState(game.executable)
  const [gameFolder, setGameFolder] = useState(game.gameFolder)

  useEffect(() => {
    setExecutable(game.executable)
    setGameFolder(game.gameFolder)
  }, [game.executable, game.gameFolder])

  const handleFolderSelect = async () => {
    try {
      const result = await window.electronAPI.selectFolder()
      if (!result.canceled && result.folderPath) {
        setGameFolder(result.folderPath)
      }
    } catch (error) {
      console.error('Failed to select folder:', error)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (executable && gameFolder) {
      onUpdate(executable, gameFolder)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Edit Game Executable</h2>
        <h3 className="text-lg text-gray-300 mb-4">{game.name}</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Game Executable</label>
            <input
              type="text"
              value={executable}
              onChange={(e) => setExecutable(e.target.value)}
              placeholder="game.exe"
              className="w-full px-3 py-2 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
            <p className="mt-2 text-sm text-gray-400">Enter the .exe file name to run the game</p>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Game Folder</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleFolderSelect}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
              >
                Select Folder
              </button>
              {gameFolder && (
                <p className="flex-1 py-2 px-3 text-sm text-gray-300 truncate">{gameFolder}</p>
              )}
            </div>
            <input
              type="text"
              value={gameFolder}
              onChange={(e) => setGameFolder(e.target.value)}
              placeholder="Or enter folder path manually"
              className="w-full px-3 py-2 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 mt-2"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!executable || !gameFolder}
              className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-500 text-white rounded-md"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditModal
