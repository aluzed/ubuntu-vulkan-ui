import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { FaPlay, FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import AddModal from "./components/AddModal";
import EditModal from "./components/EditModal";

interface Game {
  name: string;
  executable: string;
  showFps: boolean;
  gameFolder: string;
}

function App() {
  const [games, setGames] = useState<Game[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);

  useEffect(() => {
    loadGames();
    checkDisclaimer();
  }, []);

  const checkDisclaimer = () => {
    const shown = localStorage.getItem("disclaimerShown");
    if (!shown) {
      Swal.fire({
        title: "Requirements",
        html: "Wine >= 10, Vulkan, an Nvidia GPU and GPU drivers are required to use this application.",
        icon: "warning",
        confirmButtonText: "I understand",
      }).then(() => {
        localStorage.setItem("disclaimerShown", "true");
      });
    }
  };

  const loadGames = async () => {
    try {
      const loadedGames = await window.electronAPI.getGames();
      setGames(loadedGames);
    } catch (error) {
      console.error("Failed to load games:", error);
    }
  };

  const handleAddGame = async (gameName: string, installerPath: string, gameFolder: string) => {
    try {
      await window.electronAPI.addGame(gameName, installerPath, gameFolder);
      setShowAddModal(false);
      loadGames();
      Swal.fire({
        title: "Installation Started",
        text: "The game installer has been launched. Follow the installer instructions.",
        icon: "info",
      });
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: "Failed to add game",
        icon: "error",
      });
    }
  };

  const handleRunGame = async (game: Game) => {
    if (!game.executable) {
      Swal.fire({
        title: "No Executable",
        text: "Please set the game executable first",
        icon: "warning",
      });
      return;
    }

    if (!game.gameFolder) {
      Swal.fire({
        title: "No Game Folder",
        text: "Please set the game folder first",
        icon: "warning",
      });
      return;
    }

    try {
      await window.electronAPI.runGame(
        game.name,
        game.executable,
        game.showFps,
        game.gameFolder,
      );
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: "Failed to run game",
        icon: "error",
      });
    }
  };

  const handleEditGame = (game: Game) => {
    setEditingGame(game);
    setShowEditModal(true);
  };

  const handleDeleteGame = async (game: Game) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Delete ${game.name}? This will remove the game directory.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        await window.electronAPI.deleteGame(game.name);
        loadGames();
        Swal.fire({
          title: "Deleted!",
          text: "The game has been deleted.",
          icon: "success",
        });
      } catch (error) {
        Swal.fire({
          title: "Error",
          text: "Failed to delete game",
          icon: "error",
        });
      }
    }
  };

  const handleUpdateExecutable = async (executable: string, gameFolder: string) => {
    if (!editingGame) return;

    try {
      await window.electronAPI.updateGameExecutable(
        editingGame.name,
        executable,
        gameFolder,
      );
      setShowEditModal(false);
      setEditingGame(null);
      loadGames();
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: "Failed to update executable",
        icon: "error",
      });
    }
  };

  const handleToggleFps = async (game: Game) => {
    try {
      await window.electronAPI.toggleFps(game.name, !game.showFps);
      loadGames();
    } catch (error) {
      console.error("Failed to toggle FPS:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Ubuntu Vulkan UI</h1>

        <div className="mb-8">
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg flex items-center gap-2"
          >
            <FaPlus />
            Add New Game
          </button>
        </div>

        <div className="space-y-4">
          {games.map((game) => (
            <div
              key={game.name}
              className="bg-gray-800 rounded-lg p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold">{game.name}</h2>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-sm text-gray-400">Show FPS</span>
                  <input
                    type="checkbox"
                    checked={game.showFps}
                    onChange={() => handleToggleFps(game)}
                    className="w-5 h-5"
                  />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRunGame(game)}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded flex items-center gap-2"
                  title="Run Game"
                >
                  <FaPlay />
                  Run
                </button>
                <button
                  onClick={() => handleEditGame(game)}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded flex items-center gap-2"
                  title="Edit Game"
                >
                  <FaEdit />
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteGame(game)}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded flex items-center gap-2"
                  title="Delete Game"
                >
                  <FaTrash />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {games.length === 0 && (
          <div className="text-center text-gray-500 mt-12">
            <p>
              No games added yet. Click "Add New Game" to get started.
            </p>
          </div>
        )}
      </div>

      {showAddModal && (
        <AddModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddGame}
        />
      )}

      {showEditModal && editingGame && (
        <EditModal
          game={editingGame}
          onClose={() => {
            setShowEditModal(false);
            setEditingGame(null);
          }}
          onUpdate={handleUpdateExecutable}
        />
      )}
    </div>
  );
}

export default App;
