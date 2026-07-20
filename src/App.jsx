import { BrowserRouter, Routes, Route } from "react-router-dom"
import { useEffect } from "react";
import Home from "./Pages/Home";
import Login from "./Pages/Login";
import Signup from "./Pages/Signup";
import Workspace from "./Pages/Workspace";
import NavBarMain from "./Components/NavBarMain";
import SwipeableEdgeDrawer from "./Components/SwipeableEdgeDrawer";
import Work from "./Layouts/Work";
import WorkSpace2 from "./Layouts/WorkSpace2";
import Test from "./Test";
import Projects from "./Pages/Projects";
import Subscription from "./Pages/Subscription";
import Profile from "./Pages/Profile";
import ProtectedRoute from "./Components/ProtectedRoute";
import { startTokenRefresh, stopTokenRefresh } from "./Services/TokenRefresh";

export default function App(){
  useEffect(() => {
    startTokenRefresh();
    return () => stopTokenRefresh();
  }, []);

  return (
    <BrowserRouter>

      <Routes>

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/signup" element={<Signup />} />

      <Route path="/workspace" element={<ProtectedRoute requireProject={true}><Workspace /></ProtectedRoute>} />

      <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
      <Route path="/subscription" element={<ProtectedRoute><Subscription /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
