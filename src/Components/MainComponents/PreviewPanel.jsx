import { useState } from "react";
import Editor from "@monaco-editor/react";
import { FolderOpen, FileCode, Play, Terminal, ChevronRight, ChevronDown, Folder } from "lucide-react";
import CodeIcon from '@mui/icons-material/Code';
import PreviewIcon from '@mui/icons-material/Preview';

// Build a tree structure from flat file paths
// e.g. "src/components/Header.jsx" -> { src: { components: { "Header.jsx": null } } }
function buildFileTree(filePaths) {
  const root = {};

  filePaths.forEach((filePath) => {
    const parts = filePath.split("/");
    let current = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      if (isFile) {
        current[part] = null; // null marks a file
      } else {
        if (!current[part]) {
          current[part] = {};
        }
        current = current[part];
      }
    });
  });

  return root;
}

function FileTreeNode({ name, children, path, activeFile, onFileSelect, depth = 0 }) {
  const [expanded, setExpanded] = useState(depth < 1); // auto-expand first level
  const isFile = children === null;
  const fullPath = path;

  if (isFile) {
    const isActive = fullPath === activeFile;
    return (
      <button
        onClick={() => onFileSelect(fullPath)}
        className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium tracking-wide transition-all text-left cursor-pointer ml-${depth * 3} ${
          isActive
            ? "bg-blue-600/10 border border-blue-500/25 text-blue-400"
            : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
        }`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
      >
        <FileCode className={`h-3.5 w-3.5 flex-shrink-0 ${
          fullPath.endsWith(".html") ? "text-orange-500" :
          fullPath.endsWith(".css") ? "text-blue-400" :
          fullPath.endsWith(".js") || fullPath.endsWith(".jsx") ? "text-yellow-500" :
          fullPath.endsWith(".ts") || fullPath.endsWith(".tsx") ? "text-blue-500" :
          fullPath.endsWith(".json") ? "text-green-500" : "text-zinc-500"
        }`} />
        <span className="truncate">{name}</span>
      </button>
    );
  }

  const hasFiles = Object.keys(children).length > 0;

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium tracking-wide transition-all text-left cursor-pointer text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900/60"
        style={{ paddingLeft: `${12 + depth * 16}px` }}
      >
        {expanded ? (
          <ChevronDown className="h-3 w-3 flex-shrink-0" />
        ) : (
          <ChevronRight className="h-3 w-3 flex-shrink-0" />
        )}
        <Folder className="h-3.5 w-3.5 flex-shrink-0 text-blue-500" />
        <span className="truncate font-semibold">{name}</span>
        {hasFiles && (
          <span className="text-[10px] text-zinc-600 ml-auto">{Object.keys(children).length}</span>
        )}
      </button>

      {expanded && hasFiles && (
        <div>
          {Object.entries(children).map(([childName, childChildren]) => (
            <FileTreeNode
              key={childName}
              name={childName}
              children={childChildren}
              path={path ? `${path}/${childName}` : childName}
              activeFile={activeFile}
              onFileSelect={onFileSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function PreviewPanel({
  files = {},
  activeFile = "index.html",
  onActiveFileChange,
  onFileContentChange,
  viewMode = "preview", // "preview" | "code"
  onViewModeChange,
}) {
  const filePaths = Object.keys(files);
  const fileTree = buildFileTree(filePaths);
  const getFileLanguage = (filename) => {
    if (filename.endsWith(".html")) return "html";
    if (filename.endsWith(".css")) return "css";
    if (filename.endsWith(".js")) return "javascript";
    return "plaintext";
  };

  // Compile project files dynamically into an iframe srcDoc
  const generatePreviewSrcDoc = () => {
    const htmlFile = files["index.html"]?.content || "<h1>No index.html found</h1>";
    const cssFile = files["style.css"]?.content || "";
    const jsFile = files["script.js"]?.content || "";

    let compiled = htmlFile;

    // Inject CSS
    const cssTag = `<style>\n${cssFile}\n</style>`;
    if (compiled.includes('<link rel="stylesheet" href="style.css">')) {
      compiled = compiled.replace('<link rel="stylesheet" href="style.css">', cssTag);
    } else {
      compiled = compiled.replace('</head>', `${cssTag}\n</head>`);
    }

    // Inject JS
    const jsTag = `<script>\n${jsFile}\n</script>`;
    if (compiled.includes('<script src="script.js"></script>')) {
      compiled = compiled.replace('<script src="script.js"></script>', jsTag);
    } else {
      compiled = compiled.replace('</body>', `${jsTag}\n</body>`);
    }

    return compiled;
  };

  return (
    <div className="h-full w-full bg-zinc-950 flex flex-col border border-zinc-800 rounded-2xl overflow-hidden">
      {/* Browser Bar / Header */}
      <div className="h-14 bg-zinc-950 border-b border-zinc-900 flex items-center justify-between px-4 text-white flex-shrink-0">
        
        {/* Toggle Mode Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => onViewModeChange("preview")}
            className={`
              flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer
              ${viewMode === "preview"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : "border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900"
              }
            `}
          >
            <PreviewIcon className="h-4 w-4" />
            <span>Preview</span>
          </button>
          
          <button
            onClick={() => onViewModeChange("code")}
            className={`
              flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer
              ${viewMode === "code"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : "border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900"
              }
            `}
          >
            <CodeIcon className="h-4 w-4" />
            <span>Editor</span>
          </button>
        </div>

        {/* Selected File Badge */}
        {viewMode === "code" && (
          <div className="text-xs bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-lg text-zinc-400 font-semibold tracking-wide flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-yellow-500 animate-pulse" />
            Editing: <span className="text-zinc-200 font-bold">{activeFile}</span>
          </div>
        )}
      </div>

      {/* Main Panel Content */}
      <div className="flex-1 flex min-h-0 bg-zinc-950/20">
        
        {viewMode === "preview" ? (
          /* Live Iframe Preview Screen */
          <div className="flex-1 relative bg-zinc-950/20 p-2">
            <iframe
              title="Live Project Preview"
              srcDoc={generatePreviewSrcDoc()}
              sandbox="allow-scripts"
              className="w-full h-full bg-white rounded-xl border-none shadow-2xl"
            />
          </div>
        ) : (
          /* Split Editor & Explorer View */
          <div className="flex-1 flex min-h-0">
            {/* File Explorer (Left sidebar) */}
            <div className="w-48 bg-zinc-950 border-r border-zinc-900 flex flex-col flex-shrink-0">
              <div className="p-3 border-b border-zinc-900 flex items-center gap-2 text-xs font-bold tracking-wider text-zinc-500 uppercase">
                <FolderOpen className="h-4 w-4 text-blue-500" />
                <span>Files</span>
              </div>
              <div className="flex-1 p-1 overflow-y-auto">
                {Object.entries(fileTree).map(([childName, childChildren]) => (
                  <FileTreeNode
                    key={childName}
                    name={childName}
                    children={childChildren}
                    path={childName}
                    activeFile={activeFile}
                    onFileSelect={onActiveFileChange}
                    depth={0}
                  />
                ))}
              </div>
            </div>

            {/* Monaco Code Editor container */}
            <div className="flex-1 min-w-0 bg-zinc-950 relative">
              <Editor
                height="100%"
                language={getFileLanguage(activeFile)}
                theme="vs-dark"
                value={files[activeFile]?.content || ""}
                onChange={(val) => onFileContentChange(activeFile, val || "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: "Fira Code, Menlo, Monaco, Consolas, Courier New, monospace",
                  lineNumbers: "on",
                  automaticLayout: true,
                  padding: { top: 12 },
                  scrollbar: {
                    vertical: "visible",
                    horizontal: "visible"
                  }
                }}
              />
            </div>
          </div>
        )}

      </div>
    </div>
  );
}