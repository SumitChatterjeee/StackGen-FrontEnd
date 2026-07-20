import { useState, useEffect, useCallback, useRef } from "react";
import {
  PanelGroup,
  Panel,
  PanelResizeHandle,
} from "react-resizable-panels";
import { Menu, X, MessageSquare, Eye, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

import Sidebar from "../Components/MainComponents/Sidebar";
import ChatPanel from "../Components/MainComponents/ChatPanel";
import PreviewPanel from "../Components/MainComponents/PreviewPanel";
import { getProjectFiles, getFileContent } from "../Services/ProjectApi";
import { sendChatMessage } from "../Services/ChatApi";

const STARTER_FILES = {
  "index.html": {
    content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>StackGen App</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="card">
        <h1>Welcome to StackGen</h1>
        <p>Your AI-generated application is running successfully!</p>
        <button id="action-btn">Click Me</button>
    </div>
    <script src="script.js"></script>
</body>
</html>`
  },
  "style.css": {
    content: `body {
    margin: 0;
    padding: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background: linear-gradient(135deg, #09090b 0%, #18181b 100%);
    font-family: system-ui, -apple-system, sans-serif;
    color: #ffffff;
}

.card {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(16px);
    padding: 2.5rem;
    border-radius: 24px;
    text-align: center;
    max-width: 400px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

h1 {
    font-size: 2rem;
    margin-bottom: 1rem;
    background: linear-gradient(to right, #3b82f6, #8b5cf6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

p {
    color: #a1a1aa;
    line-height: 1.6;
    margin-bottom: 2rem;
}

button {
    background: #ffffff;
    color: #000000;
    border: none;
    padding: 0.8rem 2rem;
    border-radius: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
}

button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(255, 255, 255, 0.1);
}

button:active {
    transform: translateY(0);
}`
  },
  "script.js": {
    content: `document.getElementById('action-btn').addEventListener('click', () => {
    alert('Hello from StackGen script!');
});`
  }
};

const DEFAULT_MESSAGES = [
  {
    role: "assistant",
    content: "Hi there! I am your AI Builder assistant. Describe the application you want to build (e.g. 'make the background green', 'create a calculator'), and I will generate and edit files for you in real-time."
  }
];

export default function WorkSpace2() {
  const [activeTab, setActiveTab] = useState("chat"); // "chat" | "preview" (for mobile view switching)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Project Editor State
  const [files, setFiles] = useState(STARTER_FILES);
  const [activeFile, setActiveFile] = useState("index.html");
  const [chatMessages, setChatMessages] = useState(DEFAULT_MESSAGES);
  const [isGenerating, setIsGenerating] = useState(false);
  const [viewMode, setViewMode] = useState("preview"); // "preview" | "code" (for toggling right panel)

  // Project files API state
  const [projectId, setProjectId] = useState(null);
  const [filePaths, setFilePaths] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [loadingContent, setLoadingContent] = useState({}); // track which files are loading

  // Get active project ID on mount
  useEffect(() => {
    const id = sessionStorage.getItem("activeProjectId");
    if (id) {
      setProjectId(id);
      fetchFilePaths(id);
    }
  }, []);

  // Fetch file paths from API
  const fetchFilePaths = async (id) => {
    setLoadingFiles(true);
    try {
      const data = await getProjectFiles(id);
      const paths = data?.files || data || [];
      setFilePaths(paths);

      // Initialize files state with empty content for each path
      const initialFiles = {};
      paths.forEach((filePath) => {
        const fileName = typeof filePath === "string" ? filePath : filePath?.path || filePath?.name || "";
        if (fileName) {
          initialFiles[fileName] = { content: "" };
        }
      });

      if (Object.keys(initialFiles).length > 0) {
        setFiles(initialFiles);
        setActiveFile(Object.keys(initialFiles)[0]);
        // Auto-fetch the first file's content
        fetchFileContent(id, Object.keys(initialFiles)[0]);
      }
    } catch (err) {
      console.warn("Failed to fetch project files. Using starter files.", err);
    } finally {
      setLoadingFiles(false);
    }
  };

  // Ref to track current file being streamed from AI
  const currentFilePath = useRef(null);

  // Use a ref to track loaded files to avoid stale closure issues
  const loadedFilesRef = useRef({});

  // Lazy fetch file content when a file is clicked
  const fetchFileContent = useCallback(async (id, filePath) => {
    if (!id || !filePath) return;
    // Skip if already loaded
    if (loadedFilesRef.current[filePath]) return;

    setLoadingContent((prev) => ({ ...prev, [filePath]: true }));
    try {
      const data = await getFileContent(id, filePath);
      const content = data?.content || data?.data || "";
      loadedFilesRef.current[filePath] = true;
      setFiles((prev) => ({
        ...prev,
        [filePath]: { content },
      }));
    } catch (err) {
      console.warn(`Failed to fetch content for ${filePath}`, err);
      loadedFilesRef.current[filePath] = true;
      setFiles((prev) => ({
        ...prev,
        [filePath]: { content: `// Error loading ${filePath}` },
      }));
    } finally {
      setLoadingContent((prev) => ({ ...prev, [filePath]: false }));
    }
  }, []); // No dependencies needed thanks to ref

  // Handle file click - lazy load content
  const handleFileChange = (path) => {
    setActiveFile(path);
    if (projectId) {
      fetchFileContent(projectId, path);
    }
  };

  const handleFileContentChange = (path, newContent) => {
    setFiles((prev) => ({
      ...prev,
      [path]: {
        ...prev[path],
        content: newContent,
      },
    }));
  };

 const handleSendMessage = async (messageText) => {
  if (!messageText.trim()) return;

  // Add user message
  setChatMessages((prev) => [
    ...prev,
    {
      role: "user",
      content: messageText,
    },
  ]);

  setIsGenerating(true);


  try {
    await sendChatMessage(projectId, messageText, (event) => {
      
       console.log("STREAM EVENT:", event);
      switch (event.type) {


        // ============================
        // MESSAGE STREAM
        // ============================

        case "message_start":

          setChatMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              phase: event.phase,
              content: "",
              streaming: true,
            },
          ]);

          break;



        case "message_chunk":

          setChatMessages((prev) => {

            const updated = [...prev];

            const last =
              updated[updated.length - 1];


            if (
              last &&
              last.role === "assistant" &&
              last.streaming
            ) {
              last.content += event.content;
            }


            return updated;
          });

          break;



        case "message_end":

          setChatMessages((prev) => {

            const updated = [...prev];

            const last =
              updated[updated.length - 1];


            if (
              last &&
              last.role === "assistant"
            ) {
              last.streaming = false;
            }


            return updated;

          });

          break;



        // ============================
        // TOOL STREAM
        // ============================

        case "tool_start":

          setChatMessages((prev) => [
            ...prev,
            {
              role: "tool",
              name: event.name,
              args: event.args,
              content: "",
              streaming: true,
            },
          ]);

          break;



        case "tool_chunk":

          setChatMessages((prev) => {

            const updated = [...prev];

            const last =
              updated[updated.length - 1];


            if (
              last &&
              last.role === "tool" &&
              last.streaming
            ) {
              last.content += event.content;
            }


            return updated;

          });

          break;



        case "tool_end":

          setChatMessages((prev) => {

            const updated = [...prev];

            const last =
              updated[updated.length - 1];


            if (
              last &&
              last.role === "tool"
            ) {
              last.streaming = false;
            }


            return updated;

          });

          break;



        // ============================
        // FILE STREAM
        // ============================

        case "file_start":

          currentFilePath.current = event.path;


          setFiles((prev) => ({
            ...prev,

            [event.path]: {
              content: "",
            },
          }));

          break;



        case "file_chunk":

          setFiles((prev) => {

            const updated = {
              ...prev,
            };


            const path =
              currentFilePath.current;


            if (path && updated[path]) {

              updated[path] = {
                ...updated[path],
                content:
                  updated[path].content +
                  event.content,
              };

            }


            return updated;

          });


          setViewMode("preview");

          break;



        case "file_end":

          currentFilePath.current = null;


          if (projectId) {

            getProjectFiles(projectId)
              .then((data) => {

                const paths =
                  data?.files || data || [];

                setFilePaths(paths);

              })
              .catch(() => {});

          }


          break;




        // ============================
        // PLAIN TEXT (no XML tag)
        // ============================

        case "text_chunk":

          setChatMessages((prev) => {

            const updated = [...prev];

            const last = updated[updated.length - 1];

            // If the last message is an assistant message (streaming or not),
            // append to it. Otherwise, start a new assistant message.
            if (last && last.role === "assistant") {
              last.content += event.content;
              if (!last.streaming) {
                last.streaming = true;
              }
            } else if (last && last.role === "tool") {
              // Text after a tool message - start assistant message
              updated.push({
                role: "assistant",
                phase: "response",
                content: event.content,
                streaming: false,
              });
            } else {
              // No assistant message yet - create one
              updated.push({
                role: "assistant",
                phase: "",
                content: event.content,
                streaming: false,
              });
            }

            return updated;
          });

          break;


        default:

          console.log(
            "Unknown stream event:",
            event
          );

      }

    });


  } catch (err) {


    console.warn(
      "Chat API failed:",
      err
    );


    setChatMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content:
          "Sorry, I encountered an error. Please try again.",
        phase: "error",
      },
    ]);


  } finally {

    setIsGenerating(false);

  }
};

  // Handle incoming prompts from home screen redirect
  useEffect(() => {
    const pending = sessionStorage.getItem("pendingPrompt");
    if (pending) {
      sessionStorage.removeItem("pendingPrompt");
      handleSendMessage(pending);
    }
  }, []);

  return (
    <div className="h-screen bg-black overflow-hidden text-white flex flex-col">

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
            <ChatPanel 
              chatMessages={chatMessages}
              isGenerating={isGenerating}
              onSendMessage={handleSendMessage}
            />
          </Panel>

          <PanelResizeHandle className="w-[2px] bg-zinc-800" />

          <Panel defaultSize={50}>
            <PreviewPanel 
              files={files}
              activeFile={activeFile}
              onActiveFileChange={handleFileChange}
              onFileContentChange={handleFileContentChange}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />
          </Panel>
        </PanelGroup>
      </div>

      {/* MOBILE VIEW */}
      <div className="md:hidden h-full flex flex-col">

        {/* TOP BAR */}
        <div className="h-14 border-b border-zinc-900 bg-zinc-950 flex items-center px-4 justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-zinc-900 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" className="font-bold tracking-wider text-white hover:text-blue-500 transition-colors">StackGen</Link>
          </div>

          <div className="text-xs text-zinc-500 font-semibold bg-zinc-900 px-2.5 py-1 rounded-md border border-zinc-800">
            v0.1.0
          </div>
        </div>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 min-h-0 relative">
          <div className={`absolute inset-0 transition-opacity duration-200 ${
            activeTab === "chat" ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}>
            <ChatPanel 
              chatMessages={chatMessages}
              isGenerating={isGenerating}
              onSendMessage={handleSendMessage}
            />
          </div>
          <div className={`absolute inset-0 transition-opacity duration-200 ${
            activeTab === "preview" ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}>
            <PreviewPanel 
              files={files}
              activeFile={activeFile}
              onActiveFileChange={handleFileChange}
              onFileContentChange={handleFileContentChange}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />
          </div>
        </div>

        {/* BOTTOM TAB BAR */}
        <div className="h-16 border-t border-zinc-900 bg-zinc-950 flex items-center justify-around px-6 flex-shrink-0">
          <button
            onClick={() => setActiveTab("chat")}
            className={`flex flex-col items-center gap-1 text-xs font-semibold py-1 px-4 rounded-xl transition-all ${
              activeTab === "chat" ? "text-blue-500 scale-105" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <MessageSquare className="h-5 w-5" />
            <span>Chat</span>
          </button>
          
          <button
            onClick={() => setActiveTab("preview")}
            className={`flex flex-col items-center gap-1 text-xs font-semibold py-1 px-4 rounded-xl transition-all ${
              activeTab === "preview" ? "text-blue-500 scale-105" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <Eye className="h-5 w-5" />
            <span>Preview</span>
          </button>
        </div>

      </div>

      {/* MOBILE DRAWER SIDEBAR */}
      <div className={`md:hidden fixed inset-0 z-50 transition-all duration-300 ${
        isSidebarOpen ? "visible opacity-100" : "invisible opacity-0"
      }`}>
        {/* Backdrop */}
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity duration-300"
        />

        {/* Drawer content */}
        <div className={`absolute top-0 bottom-0 left-0 w-72 bg-zinc-950 border-r border-zinc-900 transition-transform duration-300 transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}>
          {/* Close button inside Drawer */}
          <div className="absolute right-4 top-4 z-50">
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <Sidebar />
        </div>
      </div>

    </div>
  );
}