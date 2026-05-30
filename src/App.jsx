import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./Pages/Home";
import Login from "./Pages/Login";
import Signup from "./Pages/Signup";
import Workspace from "./Pages/Workspace";
import NavBarMain from "./Components/NavBarMain";
import SwipeableEdgeDrawer from "./Components/SwipeableEdgeDrawer";
import Work from "./Layouts/Work";
import WorkSpace2 from "./Layouts/WorkSpace2";
import Test from "./Test";

export default function App(){
  return (
    <BrowserRouter>

      <Routes>

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/signup" element={<Signup />} />

      <Route path="/workspace" element={<Workspace />} />
      </Routes>
    </BrowserRouter>
  )
}