import Avatar from "@mui/material/Avatar"
export default function Sidebar() {
  return (
   <div className="h-full w-full bg-zinc-950 flex flex-col">

      <div className="p-4 border-b border-zinc-800">
        <h1 className="text-xl font-bold">
          StackGen
        </h1>
      </div>

      <div className="p-3 space-y-2">

        <button className="
    w-full
    text-left
    p-3
    rounded-xl
    hover:bg-zinc-900
    transition-colors
    duration-200
  ">
          Home
        </button>

        <button className="
    w-full
    text-left
    p-3
    rounded-xl
    hover:bg-zinc-900
    transition-colors
    duration-200
  ">
          Projects
        </button>

        <button className="
    w-full
    text-left
    p-3
    rounded-xl
    hover:bg-zinc-900
    transition-colors
    duration-200
  ">
          Settings
        </button>

      </div>

      <div className="mt-auto p-4 border-t border-white-800">
        <button
        className="w-full flex items-center justify-center gap-3 p-3 rounded-xl hover:bg-zinc-900 transition-colors duration-200">
        <Avatar />
        <span>Profile</span>
      </button>

      </div>

    </div>
  );
}