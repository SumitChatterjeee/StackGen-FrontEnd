import InviteModal from "./InviteModal";
import NotificationDropdown from "./NotificationDropdown";
export default function ChatPanel() {
  return (
    <div className="
  h-full
  w-full
  bg-zinc-950
  border
  border-zinc-800
  rounded-2xl
  flex
  flex-col
">
      {/* Header */}
      <div
  className="
  h-14
  border-b
  border-white-800
  flex
  items-center
  justify-between
  px-4
"
>

  {/* Left */}
  <h1 className="font-semibold text-white">
    AI Builder
  </h1>

  {/* Right */}
  <div className="flex items-center gap-3">

    <NotificationDropdown />

    <InviteModal />

  </div>

</div>

      {/* Messages */}
      <div className="flex-1 border-l border-r border-t border-hsl[291,19%,74%] overflow-y-auto p-4 space-y-4 rounderd-t-2xl">

        <div className="bg-zinc-900 p-4 rounded-2xl w-fit max-w-[80%]">
          Create a modern landing page
        </div>

        <div className="bg-blue-600 p-4 rounded-2xl w-fit max-w-[80%] ml-auto">
          Building your app...
        </div>

      </div>

      {/* Input */}
      <div className="
  p-4
  border-2
  border-[hsla(291,19%,74%,0.50)]
  rounded-2xl
">

        <div className="bg-zinc-900 rounded-2xl p-3 flex items-center gap-3">

          <input
            type="text"
            placeholder="Describe your app..."
            className="bg-transparent outline-none flex-1"
          />

          <button className="bg-blue-600 px-4 py-2 rounded-xl">
            Send
          </button>

        </div>

      </div>

    </div>
  );
}