import { FaBorderAll } from "react-icons/fa";
import Chat from "../Components/Chat";
import Preview from "../Components/Preview";
import Sidebar from "../Components/SwipeableEdgeDrawer";
import SideBarMain from "../Components/SideBarMain";
import NavBarMain from "../Components/NavBarMain";
export default function WorkspaceLayout() {
  return (
    <div className="h-screen w-full flex bg-zinc-950 text-white">
    
      {/* Sidebar */}
      
        <div className="w-64 bg-zinc-900 border-r border-zinc-800 p-4">
          <SideBarMain></SideBarMain>
        </div>
      

      {/* Chat */}
        <div className="flex-1 flex flex-col bg-zinc-950 p-4">
          <Chat />
        </div>

      {/* Preview */}
        <div className="w-[420px] bg-zinc-900 border-l border-zinc-800 p-4">
          <Preview />
        </div>
    </div>
  );
}