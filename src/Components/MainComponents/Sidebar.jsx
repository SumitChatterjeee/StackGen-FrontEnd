import { useState, useEffect, useRef } from "react";
import Avatar from "@mui/material/Avatar";
import { deepPurple } from "@mui/material/colors";
import { Link } from "react-router-dom";
import Home from "../../Pages/Home";
import UserAvatar from "../UserAvatar";
import { Crown, LogOut, Users, Trash2, Shield, MoreVertical, Loader2, Sparkles, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import InviteModal from "./InviteModal";
import { getProjectMembers, deleteMember, updateMemberRole } from "../../Services/ProjectApi";

export default function Sidebar() {
  const navigate = useNavigate();

  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = userData?.name || userData?.username || "User";
  const userEmail = userData?.email || userData?.username || "";
  const userPlan = userData?.plan || "Free";
  
  // Get project ID from session storage
  const projectId = sessionStorage.getItem("activeProjectId");

  // Members state
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  // Member action menu state
  const [selectedMemberIdx, setSelectedMemberIdx] = useState(null);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const menuRef = useRef(null);

  // Fetch project members
  useEffect(() => {
    if (!projectId) return;
    
    const fetchMembers = async () => {
      setLoadingMembers(true);
      try {
        const data = await getProjectMembers(projectId);
        setMembers(data);
      } catch (err) {
        console.warn("Failed to fetch project members:", err);
        setMembers([]);
      } finally {
        setLoadingMembers(false);
      }
    };

    fetchMembers();
  }, [projectId]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setSelectedMemberIdx(null);
        setShowRoleMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDeleteMember = async (memberId) => {
    if (!projectId || !memberId) return;
    setActionLoading(true);
    try {
      await deleteMember(projectId, memberId);
      // Refresh members after deletion
      const data = await getProjectMembers(projectId);
      setMembers(data?.members || data || []);
      setSelectedMemberIdx(null);
      setShowRoleMenu(false);
    } catch (err) {
      console.error("Failed to delete member:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateRole = async (memberId, newRole) => {
    if (!projectId || !memberId) return;
    setActionLoading(true);
    try {
      await updateMemberRole(projectId, memberId, newRole);
      // Refresh members after role update
      const data = await getProjectMembers(projectId);
      setMembers(data?.members || data || []);
      setSelectedMemberIdx(null);
      setShowRoleMenu(false);
    } catch (err) {
      console.error("Failed to update member role:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
   <div className="h-full w-full bg-zinc-950 flex flex-col">

      <div className="p-4 border-b border-zinc-800">
        <Link to="/" className="text-xl font-bold tracking-wider hover:text-blue-500 transition-colors">
          StackGen
        </Link>
      </div>

      <div className="p-3 space-y-2">

        <Link
  to="/"
  className="
    block
    w-full
    text-left
    p-3
    rounded-xl
    hover:bg-zinc-900
    transition-colors
    duration-200
  "
>
  Home
</Link>

<Link
  to="/projects"
  className="
    block
    w-full
    text-left
    p-3
    rounded-xl
    hover:bg-zinc-900
    transition-colors
    duration-200
  "
>
  Projects
</Link>
        <Link
  to="/profile"
  className="
    block
    w-full
    text-left
    p-3
    rounded-xl
    hover:bg-zinc-900
    transition-colors
    duration-200
  "
>
  Profile
</Link>

      </div>

      {/* Invite Section */}
      <div className="p-3">
        <InviteModal projectId={projectId} />
      </div>

      {/* Project Members Section */}
      <div className="px-3 py-2 border-t border-zinc-800 flex-1 overflow-hidden flex flex-col">
        <div className="flex items-center gap-2 px-3 py-2">
          <Users size={14} className="text-gray-500" />
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Members</span>
        </div>
        {loadingMembers ? (
          <div className="px-3 py-2 text-gray-500 text-xs">Loading...</div>
        ) : members.length === 0 ? (
          <div className="px-3 py-2 text-gray-500 text-xs">No members yet</div>
        ) : (
          <div className="space-y-1 flex-1 overflow-y-auto">
            {members.map((member, idx) => {
              const memberName = member.username;
              const memberRole = member?.role;
              const memberId = member.userId;
              const isOwner = memberRole === "OWNER";
              const isMenuOpen = selectedMemberIdx === idx;

              return (
                <div key={idx} className="relative flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-zinc-900 transition-colors group">
                  <Avatar
                    sx={{
                      bgcolor: deepPurple[500],
                      width: 24,
                      height: 24,
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  >
                    {String(memberName).charAt(0).toUpperCase()}
                  </Avatar>
                  <span className="text-white text-sm flex-1 truncate">{memberName}</span>
                  <span className="text-gray-500 text-xs flex-shrink-0">
                    {memberRole === "OWNER" ? "Owner" : memberRole === "EDITOR" ? "Editor" : memberRole === "VIEWER" ? "Viewer" : memberRole}
                  </span>

                  {/* 3-dot button - only visible on hover for non-owner */}
                  
                  {!isOwner && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMemberIdx(isMenuOpen ? null : idx);
                        setShowRoleMenu(false);
                      }}
                      className="p-1 rounded-lg text-gray-500 hover:text-white hover:bg-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                    >
                      <MoreVertical size={14} />
                    </button>
                  )}

                  {/* Dropdown Menu */}
                  {isMenuOpen && !isOwner && (
                    <div
                      ref={menuRef}
                      className="absolute right-0 top-full mt-1 w-44 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl z-50 overflow-hidden"
                    >
                      <div className="p-2 space-y-1">
                        <p className="px-3 py-1 text-gray-500 text-xs font-semibold uppercase tracking-wider">Update Role</p>
                        <button
                          onClick={() => handleUpdateRole(memberId, "EDITOR")}
                          disabled={actionLoading}
                          className="w-full text-left px-3 py-2 rounded-lg text-white text-sm hover:bg-zinc-800 transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                          {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <Shield size={14} />}
                          Editor
                        </button>
                        <button
                          onClick={() => handleUpdateRole(memberId, "VIEWER")}
                          disabled={actionLoading}
                          className="w-full text-left px-3 py-2 rounded-lg text-white text-sm hover:bg-zinc-800 transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                          {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <Shield size={14} />}
                          Viewer
                        </button>
                        <div className="border-t border-zinc-800 my-1" />
                        <button
                          onClick={() => handleDeleteMember(memberId)}
                          disabled={actionLoading}
                          className="w-full text-left px-3 py-2 rounded-lg text-red-400 text-sm hover:bg-zinc-800 transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                          {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                          Delete Member
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* User Profile at Bottom */}
      <div className="p-3 border-t border-zinc-800 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2">
          <Avatar
            sx={{
              bgcolor: deepPurple[500],
              width: 40,
              height: 40,
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            {userName?.charAt(0).toUpperCase()}
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{userName}</p>
            <p className="text-gray-500 text-xs truncate">{userEmail}</p>
          </div>
        </div>

        {/* Plan Badge with Upgrade */}
        <Link
          to="/subscription"
          className="flex items-center justify-between px-3 py-2 bg-zinc-900 rounded-xl hover:bg-zinc-800 transition-colors group cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Crown size={14} className="text-yellow-500" />
            <span className="text-gray-400 text-xs">Plan</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white text-xs font-semibold bg-zinc-800 px-2.5 py-0.5 rounded-full group-hover:bg-zinc-700 transition-colors">
              {userPlan}
            </span>
            {userPlan === "Free" && (
              <span className="text-[10px] font-medium text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                <Sparkles size={10} />
                Upgrade
              </span>
            )}
          </div>
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-900 transition-colors duration-200 cursor-pointer text-red-400 hover:text-red-300"
        >
          <LogOut size={16} />
          <span className="text-sm">Logout</span>
        </button>
      </div>

    </div>
  );
}