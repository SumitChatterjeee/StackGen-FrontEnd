import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, FolderKanban, Clock, Code2, MoreHorizontal, Trash2, ExternalLink, Loader2, X, Pencil } from "lucide-react";
import ConstellationBackground from "../Components/ConstellationBackground";
import { getProjects, createProject, deleteProject, renameProject } from "../Services/ProjectApi";

export default function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [menuOpen, setMenuOpen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create project modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Rename project modal state
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameProjectName, setRenameProjectName] = useState("");
  const [renameTargetId, setRenameTargetId] = useState(null);
  const [renaming, setRenaming] = useState(false);
  const [renameError, setRenameError] = useState("");

  useEffect(() => {
    fetchProjects();
  }, []);

  // Handle pendingPrompt from Hero — auto-open create modal
  useEffect(() => {
    const pending = sessionStorage.getItem("pendingPrompt");
    if (pending) {
      setShowCreateModal(true);
    }
  }, []);

  // When create modal opens with pendingPrompt, pre-fill the name
  useEffect(() => {
    const pending = sessionStorage.getItem("pendingPrompt");
    if (pending && showCreateModal && !projectName) {
      // Use first few words of the prompt as the project name
      const suggestedName = pending.length > 40
        ? pending.slice(0, 40).trim() + "..."
        : pending;
      setProjectName(suggestedName);
    }
  }, [showCreateModal]);

  const fetchProjects = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getProjects();
      const projectsList = data?.projects || data || [];
      setProjects(projectsList);
      // Save projects with IDs to localStorage for cross-app access
      localStorage.setItem("projects", JSON.stringify(projectsList));
    } catch (err) {
      console.warn("Failed to fetch projects from API. Using empty state.", err);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;

    setCreating(true);
    setCreateError("");
    try {
      const data = await createProject(projectName.trim());
      const newProject = data?.project || data;
      const updatedProjects = [newProject, ...projects];
      setProjects(updatedProjects);
      // Persist updated projects list with IDs
      localStorage.setItem("projects", JSON.stringify(updatedProjects));
      setShowCreateModal(false);
      setProjectName("");
      // Navigate to workspace with the new project
      if (newProject?.id) {
        sessionStorage.setItem("activeProjectId", newProject.id);
        sessionStorage.setItem("activeProject", JSON.stringify(newProject));
        navigate("/workspace");
      }
    } catch (err) {
      console.warn("Failed to create project.", err);
      // Check for 403 project limit error
      if (err?.response?.status === 403) {
        setCreateError(err?.response?.data?.message || "Project Limit Exceeded, Please Upgrade");
      } else {
        setCreateError(err?.response?.data?.message || "Failed to create project. Please try again.");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleRenameProject = async (e) => {
    e.preventDefault();
    if (!renameProjectName.trim() || !renameTargetId) return;

    setRenaming(true);
    setRenameError("");
    try {
      await renameProject(renameTargetId, renameProjectName.trim());
      const updatedProjects = projects.map((p) =>
        p.id === renameTargetId ? { ...p, name: renameProjectName.trim() } : p
      );
      setProjects(updatedProjects);
      localStorage.setItem("projects", JSON.stringify(updatedProjects));
      setShowRenameModal(false);
      setRenameProjectName("");
      setRenameTargetId(null);
    } catch (err) {
      console.warn("Failed to rename project.", err);
      setRenameError(err?.response?.data?.message || "Failed to rename project. Please try again.");
    } finally {
      setRenaming(false);
    }
    setMenuOpen(null);
  };

  const handleDeleteProject = async (id) => {
    try {
      await deleteProject(id);
      const updatedProjects = projects.filter((p) => p.id !== id);
      setProjects(updatedProjects);
      localStorage.setItem("projects", JSON.stringify(updatedProjects));
    } catch (err) {
      console.warn("Failed to delete project from API.", err);
      // Still remove from local state for better UX
      const updatedProjects = projects.filter((p) => p.id !== id);
      setProjects(updatedProjects);
      localStorage.setItem("projects", JSON.stringify(updatedProjects));
    }
    setMenuOpen(null);
  };

  const handleOpenProject = (id) => {
    // Save the project context and navigate to workspace
    sessionStorage.setItem("activeProjectId", id);
    // Also save the full project data for workspace usage
    const project = projects.find((p) => p.id === id);
    if (project) {
      sessionStorage.setItem("activeProject", JSON.stringify(project));
    }
    navigate("/workspace");
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return "Recently";
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <ConstellationBackground />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen">
        {/* Top Navigation Bar */}
        <nav className="border-b border-zinc-800 bg-black/50 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-8">
                <Link to="/" className="text-2xl font-bold text-white tracking-wider hover:opacity-80 transition-opacity">
                  StackGen
                </Link>
                <div className="hidden sm:flex items-center gap-1">
                  <Link
                    to="/"
                    className="px-4 py-2 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all"
                  >
                    Home
                  </Link>
                  <Link
                    to="/projects"
                    className="px-4 py-2 rounded-xl text-sm text-white bg-zinc-900 border border-zinc-800 transition-all"
                  >
                    Projects
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>
        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">
                My Projects
              </h1>
              <p className="text-zinc-400 mt-2">
                Manage and continue building your AI-generated applications
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="hidden sm:flex items-center gap-2 bg-white hover:bg-zinc-200 text-black px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              New Project
            </button>
          </div>
          {/* Loading State */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <Loader2 className="h-10 w-10 text-zinc-500 animate-spin mb-4" />
              <p className="text-zinc-400">Loading your projects...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6">
                <FolderKanban className="h-10 w-10 text-zinc-600" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No projects yet</h3>
              <p className="text-zinc-400 max-w-md mb-8">
                Create your first project by describing what you want to build using our AI builder.
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 bg-white hover:bg-zinc-200 text-black px-6 py-3 rounded-xl font-semibold transition-all hover:scale-105 cursor-pointer"
              >
                <Plus className="h-5 w-5" />
                Create Your First Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {projects.map((project, index) => (
                <div
                  key={project.id || `project-${index}`}
                  className="group relative bg-zinc-900/60 backdrop-blur-sm border border-zinc-800 hover:border-zinc-700 rounded-2xl p-5 transition-all duration-200 hover:shadow-xl hover:shadow-black/40 cursor-pointer"
                  onClick={() => handleOpenProject(project.id)}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                        <Code2 className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">
                          {project.name}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                            project.status === "active" ? "bg-emerald-500" : "bg-zinc-500"
                          }`} />
                          <span className="text-xs text-zinc-500 capitalize">{project.status}</span>
                        </div>
                      </div>
                    </div>
                    {/* Context Menu Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpen(menuOpen === project.id ? null : project.id);
                      }}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                  {/* Description */}
                  <p className="text-sm text-zinc-400 line-clamp-2 mb-4">
                    {project.description}
                  </p>
                  {/* Files Badge */}
                  <div className="flex items-center gap-1.5 flex-wrap mb-4">
                    {(project.files || []).map((file, fileIdx) => {
                      const fileName = typeof file === "string" ? file : file?.name || file?.path || "";
                      return (
                        <span
                          key={`${project.id || index}-file-${fileIdx}`}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 border border-zinc-700/50"
                        >
                          {fileName}
                        </span>
                      );
                    })}
                  </div>
                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{formatTimeAgo(project.lastModified || project.updatedAt || project.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open</span>
                    </div>
                  </div>
                  {/* Dropdown Menu */}
                  {menuOpen === project.id && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuOpen(null);
                        }}
                      />
                      <div
                        className="absolute right-3 top-14 z-20 w-44 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl shadow-black/80 overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => handleOpenProject(project.id)}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors text-left"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Open Project
                        </button>
                        <button
                          onClick={() => {
                            setRenameProjectName(project.name);
                            setRenameTargetId(project.id);
                            setShowRenameModal(true);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors text-left"
                        >
                          <Pencil className="h-4 w-4" />
                          Rename Project
                        </button>
                        <button
                          onClick={() => handleDeleteProject(project.id)}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-zinc-800 transition-colors text-left"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete Project
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowCreateModal(false)}
          />
          {/* Modal */}
          <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white">Create New Project</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProject}>
              <input
                type="text"
                placeholder="Enter project name..."
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                autoFocus
                className="w-full bg-zinc-800 text-white p-3.5 rounded-xl outline-none border border-zinc-700 focus:border-white text-sm mb-3"
              />
              {createError && (
                <div className="mb-4 p-3 rounded-xl bg-red-900/30 border border-red-800 text-red-400 text-sm">
                  {createError}
                </div>
              )}
              <div className="flex items-center gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-2.5 rounded-xl text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !projectName.trim()}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-white text-black hover:bg-zinc-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creating ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Rename Project Modal */}
      {showRenameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => {
              setShowRenameModal(false);
              setRenameProjectName("");
              setRenameTargetId(null);
              setRenameError("");
            }}
          />
          {/* Modal */}
          <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white">Rename Project</h2>
              <button
                onClick={() => {
                  setShowRenameModal(false);
                  setRenameProjectName("");
                  setRenameTargetId(null);
                  setRenameError("");
                }}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleRenameProject}>
              <input
                type="text"
                placeholder="Enter new project name..."
                value={renameProjectName}
                onChange={(e) => setRenameProjectName(e.target.value)}
                autoFocus
                className="w-full bg-zinc-800 text-white p-3.5 rounded-xl outline-none border border-zinc-700 focus:border-white text-sm mb-3"
              />

              {renameError && (
                <div className="mb-4 p-3 rounded-xl bg-red-900/30 border border-red-800 text-red-400 text-sm">
                  {renameError}
                </div>
              )}
              <div className="flex items-center gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowRenameModal(false);
                    setRenameProjectName("");
                    setRenameTargetId(null);
                    setRenameError("");
                  }}
                  className="px-5 py-2.5 rounded-xl text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={renaming || !renameProjectName.trim()}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-white text-black hover:bg-zinc-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {renaming ? "Renaming..." : "Rename"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
