import { useState } from "react";

import { HiUserAdd } from "react-icons/hi";

export default function InviteModal() {

  const [openInvite, setOpenInvite] = useState(false);

  const [search, setSearch] = useState("");

  const fakeUsers = [
    "sumit",
    "suresh",
    "john",
    "alex",
  ];

  const filteredUsers = fakeUsers.filter((user) =>
    user.toLowerCase().includes(search.toLowerCase())
  );

  return (

    <>

      {/* Invite Button */}
      <button
        onClick={() => setOpenInvite(true)}
        className="
        flex
        items-center
        gap-2
        bg-blue-600
        hover:bg-blue-500
        px-4
        py-2
        rounded-xl
        text-white
        transition
      "
      >

        <HiUserAdd size={20} />

        Invite

      </button>

      {/* Modal */}
      {openInvite && (

        <div
          className="
          fixed
          inset-0
          bg-black/50
          flex
          items-center
          justify-center
          z-50
        "
        >

          <div
            className="
            w-full
            max-w-md
            bg-zinc-900
            border
            border-zinc-800
            rounded-2xl
            p-6
          "
          >

            {/* Header */}
            <div className="flex items-center justify-between mb-6">

              <h2 className="text-xl font-semibold text-white">
                Invite Collaborator
              </h2>

              <button
                onClick={() => setOpenInvite(false)}
                className="
                text-zinc-400
                hover:text-white
                transition
              "
              >
                ✕
              </button>

            </div>

            {/* Search Input */}
            <input
              type="text"
              placeholder="Search username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="
              w-full
              bg-zinc-800
              text-white
              p-3
              rounded-xl
              outline-none
              border
              border-zinc-700
              focus:border-blue-500
            "
            />

            {/* Search Results */}
            <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">

              {filteredUsers.map((user, index) => (

                <div
                  key={index}
                  className="
                  bg-zinc-800
                  hover:bg-zinc-700
                  p-3
                  rounded-xl
                  text-white
                  cursor-pointer
                  transition
                "
                >
                  {user}
                </div>

              ))}

            </div>

            {/* Role */}
            <div className="mt-5">

              <label className="text-sm text-zinc-400">
                Role
              </label>

              <select
                className="
                w-full
                mt-2
                bg-zinc-800
                text-white
                p-3
                rounded-xl
                outline-none
                border
                border-zinc-700
              "
              >

                <option value="editor">
                  Editor
                </option>

                <option value="viewer">
                  Viewer
                </option>

              </select>

            </div>

            {/* Invite Button */}
            <button
              className="
              w-full
              mt-6
              bg-blue-600
              hover:bg-blue-500
              text-white
              py-3
              rounded-xl
              transition
            "
            >
              Send Invite
            </button>

          </div>

        </div>

      )}

    </>

  );
}