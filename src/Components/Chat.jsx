export default function Chat() {
  return (
    <div className="h-full flex flex-col border border-white-800">
      
      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3">
        <div className="bg-zinc-900 p-3 rounded-lg w-fit">
          Hello! How can I help you build today?
        </div>

        <div className="bg-blue-600 p-3 rounded-lg w-fit ml-auto">
          Build my UI workspace
        </div>
      </div>

      {/* Input */}
      <div className="p-3 border-t border-white-800">
        <input
          type="text"
          placeholder="Ask something..."
          className="w-full p-3 rounded bg-zinc-900 outline-none"
        />
        <button className="bg-blue-600 text-white p-3 rounded hover:bg-blue-700">
          Submit
        </button>
      </div>
    </div>
  );
}