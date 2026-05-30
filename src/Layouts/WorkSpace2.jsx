import {
  PanelGroup,
  Panel,
  PanelResizeHandle,
} from "react-resizable-panels";

import Sidebar from "../Components/MainComponents/Sidebar";
import ChatPanel from "../Components/MainComponents/ChatPanel";
import PreviewPanel from "../Components/MainComponents/PreviewPanel";

export default function WorkSpace2() {
  return (
  <div className="h-screen bg-black overflow-hidden text-white">

    {/* DESKTOP VIEW */}
    <div className="hidden md:block h-full">

      <PanelGroup
        direction="horizontal"
        className="h-full gap-2 p-2"
      >

        <Panel defaultSize={15} minSize={12}>
          <Sidebar />
        </Panel>

        <PanelResizeHandle className="w-[2px] bg-zinc-800" />

        <Panel defaultSize={35} minSize={25}>
          <ChatPanel />
        </Panel>

        <PanelResizeHandle className="w-[2px] bg-zinc-800" />

        <Panel defaultSize={50}>
          <PreviewPanel />
        </Panel>

      </PanelGroup>

    </div>

    {/* MOBILE VIEW */}
    <div className="md:hidden h-full flex flex-col">

      {/* TOP BAR */}
      <div className="h-14 border-b border-zinc-800 flex items-center px-4 justify-between">
        <span className="font-bold">StackGen</span>

        <button className="px-3 py-1 rounded-lg bg-zinc-900">
          Menu
        </button>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1">
        <ChatPanel />
      </div>

    </div>

  </div>
);
}