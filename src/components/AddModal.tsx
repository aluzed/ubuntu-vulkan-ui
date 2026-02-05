import { useState } from 'react'

interface AddModalProps {
  onClose: () => void
  onAdd: (gameName: string, installerPath: string, gameFolder: string) => void
}

function AddModal({ onClose, onAdd }: AddModalProps) {
  const [installerPath, setInstallerPath] = useState('')
  const [gameName, setGameName] = useState('')
  const [gameFolder, setGameFolder] = useState('')

  const handleFileSelect = async () => {
    try {
      const result = await window.electronAPI.selectFile()
      if (!result.canceled && result.filePath) {
        setInstallerPath(result.filePath)
        const fileName = result.filePath.split('/').pop()?.replace(/\.exe$/i, '') || ''
        const sanitizedName = fileName
          .replace(/[^a-zA-Z0-9]/g, '_')
          .replace(/_+/g, '_')
        setGameName(sanitizedName)
      }
    } catch (error) {
      console.error('Failed to select file:', error)
    }
  }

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
    if (installerPath && gameName && gameFolder) {
      onAdd(gameName, installerPath, gameFolder)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Add New Game</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Installer File (.exe)</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleFileSelect}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
              >
                Select File
              </button>
              {installerPath && (
                <p className="flex-1 py-2 px-3 text-sm text-gray-300 truncate">{installerPath}</p>
              )}
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Game Name</label>
            <input
              type="text"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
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
              disabled={!installerPath || !gameName || !gameFolder}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 text-white rounded-md"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddModal
