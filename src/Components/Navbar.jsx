import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Rocket, User, LogOut, ChevronDown, Crown, FolderKanban, Sparkles, UserCircle } from "lucide-react";
import { stopTokenRefresh } from "../Services/TokenRefresh";
import Avatar from "@mui/material/Avatar";
import { deepPurple } from "@mui/material/colors";

export default function Navbar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isLoggedIn = !!localStorage.getItem("token");
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = userData?.name || userData?.username || "User";
  const userEmail = userData?.email || userData?.username || "";
  const userPlan = userData?.plan || "Free";

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleWorkspaceNavigation = () => {
    if (isLoggedIn) {
      navigate("/workspace");
    } else {
      navigate("/login");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    stopTokenRefresh();
    setDropdownOpen(false);
    navigate("/");
  };

  return (
    <nav className="relative bg-black border-b border-zinc-800 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="text-2xl font-bold text-white tracking-wider hover:opacity-80 transition-opacity">
              StackGen
            </Link>
          </div>

          <div className="hidden sm:flex items-center gap-6">
            {isLoggedIn ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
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
                  <ChevronDown
                    size={16}
                    className={`text-gray-400 transition-transform duration-200 ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Profile Dropdown */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-3 w-72 bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden">
                    {/* User Info */}
                    <div className="p-5 border-b border-zinc-800">
                      <div className="flex items-center gap-4">
                        <Avatar
                          sx={{
                            bgcolor: deepPurple[500],
                            width: 48,
                            height: 48,
                            fontSize: 18,
                            fontWeight: 600,
                          }}
                        >
                          {userName?.charAt(0).toUpperCase()}
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-semibold text-base truncate">
                            {userName}
                          </p>
                          <p className="text-gray-400 text-sm truncate">
                            {userEmail}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Plan Info */}
                    <div className="px-5 py-3 border-b border-zinc-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Crown size={16} className="text-yellow-500" />
                          <span className="text-gray-300 text-sm">Current Plan</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-white text-sm font-semibold bg-zinc-800 px-3 py-1 rounded-full">
                            {userPlan}
                          </span>
                          <Link
                            to="/subscription"
                            onClick={() => setDropdownOpen(false)}
                            className="text-[10px] font-medium text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 px-2 py-1 rounded-md transition-colors flex items-center gap-0.5"
                          >
                            <Sparkles size={10} />
                            Upgrade
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="p-2">
                      <button
                        onClick={() => { navigate("/profile"); setDropdownOpen(false); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-300 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors text-sm"
                      >
                        <UserCircle size={16} />
                        Profile
                      </button>
                      <button
                        onClick={() => { navigate("/projects"); setDropdownOpen(false); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-300 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors text-sm"
                      >
                        <FolderKanban size={16} />
                        Projects
                      </button>
                      <button
                        onClick={handleWorkspaceNavigation}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-300 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors text-sm"
                      >
                        <Rocket size={16} />
                        Workspace
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-red-400 hover:text-red-300 hover:bg-zinc-800 rounded-xl transition-colors text-sm"
                      >
                        <LogOut size={16} />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="text-gray-300 hover:text-white text-sm font-medium transition-colors">
                  Login
                </Link>
                <Link to="/signup" className="bg-white text-black hover:bg-zinc-200 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="sm:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-zinc-900 focus:outline-none transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`sm:hidden absolute left-0 right-0 bg-black border-b border-zinc-800 transition-all duration-300 ease-in-out origin-top ${
          isOpen ? "opacity-100 scale-y-100 py-4 px-6 space-y-4" : "opacity-0 scale-y-0 h-0 overflow-hidden pointer-events-none"
        }`}
      >
        {isLoggedIn ? (
          <>
            <div className="flex items-center gap-3 pb-3 border-b border-zinc-800">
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
              <div>
                <p className="text-white font-medium text-sm">{userName}</p>
                <p className="text-gray-400 text-xs">{userEmail}</p>
              </div>
            </div>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate("/projects");
              }}
              className="block w-full text-left text-gray-300 hover:text-white text-base font-medium py-2 transition-colors"
            >
              Projects
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate("/workspace");
              }}
              className="block w-full text-left text-gray-300 hover:text-white text-base font-medium py-2 transition-colors"
            >
              Workspace
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                handleLogout();
              }}
              className="block w-full text-left text-red-400 hover:text-red-300 text-base font-medium py-2 transition-colors"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="block text-gray-300 hover:text-white text-base font-medium py-2 transition-colors border-b border-zinc-900"
            >
              Login
            </Link>
            <Link
              to="/signup"
              onClick={() => setIsOpen(false)}
              className="block text-center bg-white text-black hover:bg-zinc-200 py-3 rounded-xl text-base font-semibold transition-all"
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}