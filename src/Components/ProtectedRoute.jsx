import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children, requireProject = false }) {
  const token = localStorage.getItem("token");
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // For workspace routes, require an active project ID in session storage
  if (requireProject) {
    const activeProjectId = sessionStorage.getItem("activeProjectId");
    if (!activeProjectId) {
      return <Navigate to="/projects" replace state={{ from: location }} />;
    }
  }

  return children;
}
