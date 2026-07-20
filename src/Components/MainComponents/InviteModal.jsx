import { useState, useEffect, useRef } from "react";
import { HiUserAdd } from "react-icons/hi";
import { searchUsernames, inviteMember } from "../../Services/ProjectApi";
import { Loader2, Check, X } from "lucide-react";

export default function InviteModal({ projectId }) {
  const [openInvite, setOpenInvite] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setselectedRole] = useState("EDITOR");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState("");

  // Debounce ref for search
  const searchTimeoutRef = useRef(null);
  const isSelectingUser = useRef(false);

  // Search usernames when search input changes (with debounce)
  useEffect(() => {
    // Skip search if we're just selecting a user
    if (isSelectingUser.current) {
      isSelectingUser.current = false;
      return;
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (!search.trim()) {
      setUsers([]);
      return;
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const data = await searchUsernames(search);
        setUsers(data?.users || data || []);
      } catch (err) {
        console.error("Failed to search usernames:", err);
        setError("Failed to search users. Please try again.");
        setUsers([]);
      } finally {
        setLoading(false);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(searchTimeoutRef.current);
  }, [search]);

  // Handle user selection from search results
  const handleSelectUser = (user) => {
    const username = typeof user === "string" ? user : (user.username || user);
    isSelectingUser.current = true;
    setSelectedUser(username);
    setSearch(username);
    setUsers([]);
  };

  // Handle invite submission
  const handleInvite = async () => {
    if (!selectedUser || !projectId) return;

    setInviting(true);
    setError("");

    try {
      await inviteMember(projectId, selectedUser, selectedRole);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setOpenInvite(false);
        setSearch("");
        setSelectedUser(null);
        setselectedRole("EDITOR");
      }, 1500);
    } catch (err) {
      console.error("Failed to invite member:", err);
      setError(err.response?.data?.message || "Failed to send invite. Please try again.");
    } finally {
      setInviting(false);
    }
  };

  // Handle modal close
  const handleClose = () => {
    setOpenInvite(false);
    setSearch("");
    setSelectedUser(null);
    setselectedRole("EDITOR");
    setUsers([]);
    setError("");
  };

  return (
    <>
      {/* Invite Button */}
      <button
        onClick={() => setOpenInvite(true)}
        className="
          flex
          items-center
          gap-2
          bg-blue-600
          hover:bg-blue-500
          px-4
          py-2
          rounded-xl
          text-white
          transition
        "
      >
        <HiUserAdd size={20} />
        Invite
      </button>

      {/* Modal */}
      {openInvite && (
        <div
          className="
            fixed
            inset-0
            bg-black/60
            backdrop-blur-sm
            flex
            items-center
            justify-center
            z-50
            p-4
          "
          onClick={handleClose}
        >
          <div
            className="
              w-full
              max-w-md
              bg-zinc-900
              border
              border-zinc-800
              rounded-2xl
              p-6
              shadow-2xl
            "
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">
                Invite Collaborator
              </h2>

              <button
                onClick={handleClose}
                className="
                  text-zinc-400
                  hover:text-white
                  transition
                "
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!showSuccess ? (
              <>
                {/* Search Input */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search username..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setSelectedUser(null);
                    }}
                    className="
                      w-full
                      bg-zinc-800
                      text-white
                      p-3
                      rounded-xl
                      outline-none
                      border
                      border-zinc-700
                      focus:border-blue-500
                    "
                  />
                  {loading && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
                    </div>
                  )}
                </div>

                {/* Search Results */}
                {users.length > 0 && (
                  <div className="mt-2 space-y-1 max-h-40 overflow-y-auto border border-zinc-700 rounded-xl bg-zinc-800">
                    {users.map((user, index) => (
                      <div
                        key={index}
                        onClick={() => handleSelectUser(typeof user === "string" ? user : user.username || user)}
                        className="
                          bg-zinc-800
                          hover:bg-zinc-700
                          p-3
                          rounded-xl
                          text-white
                          cursor-pointer
                          transition
                        "
                      >
                        {typeof user === "string" ? user : user.username || user}
                      </div>
                    ))}
                  </div>
                )}

                {/* Role Selector */}
                <div className="mt-5">
                  <label className="text-sm text-zinc-400">
                    Role
                  </label>

                  <select
                    value={selectedRole}
                    onChange={(e) => setselectedRole(e.target.value)}
                    className="
                      w-full
                      mt-2
                      bg-zinc-800
                      text-white
                      p-3
                      rounded-xl
                      outline-none
                      border
                      border-zinc-700
                    "
                  >
                    <option value="EDITOR">
                      Editor
                    </option>

                    <option value="VIEWER">
                      Viewer
                    </option>
                  </select>
                </div>

                {/* Error Message */}
                {error && (
                  <p className="mt-3 text-red-400 text-sm">{error}</p>
                )}

                {/* Invite Button */}
                <button
                  onClick={handleInvite}
                  disabled={!selectedUser || inviting}
                  className="
                    w-full
                    mt-6
                    bg-blue-600
                    hover:bg-blue-500
                    disabled:bg-blue-800
                    disabled:cursor-not-allowed
                    text-white
                    py-3
                    rounded-xl
                    transition
                    flex
                    items-center
                    justify-center
                    gap-2
                  "
                >
                  {inviting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Invite"
                  )}
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center py-8">
                <div className="bg-green-500/20 p-4 rounded-full mb-4">
                  <Check className="h-8 w-8 text-green-500" />
                </div>
                <p className="text-white text-lg font-medium">
                  Invite sent successfully!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}