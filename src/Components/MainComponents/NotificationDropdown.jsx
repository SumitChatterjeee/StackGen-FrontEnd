import { useState } from "react";

import { IoNotificationsOutline } from "react-icons/io5";

export default function NotificationDropdown() {

  const [openNotification, setOpenNotification] = useState(false);

  const notifications = [
    {
      id: 1,
      user: "John",
      project: "AI Dashboard",
    },

    {
      id: 2,
      user: "Alex",
      project: "StackGen",
    },
  ];

  return (

    <div className="relative">

      {/* Notification Button */}
      <button
        onClick={() =>
          setOpenNotification(!openNotification)
        }
        className="
        p-2
        rounded-xl
        bg-zinc-900
        hover:bg-zinc-800
        transition
      "
      >

        <IoNotificationsOutline
          size={22}
          className="text-white"
        />

      </button>

      {/* Dropdown */}
      {openNotification && (

        <div
          className="
          absolute
          right-0
          top-14
          w-[calc(100vw-2rem)]
          sm:w-96
          bg-zinc-900
          border
          border-zinc-800
          rounded-2xl
          p-4
          shadow-2xl
          z-50
        "
        >

          {/* Header */}
          <div className="mb-4">

            <h2 className="text-white font-semibold text-lg">
              Notifications
            </h2>

            <p className="text-zinc-400 text-sm mt-1">
              Project invitations and updates
            </p>

          </div>

          {/* Notification List */}
          <div className="space-y-3">

            {notifications.map((notification) => (

              <div
                key={notification.id}
                className="
                bg-zinc-800
                p-4
                rounded-2xl
              "
              >

                <p className="text-white text-sm">

                  <span className="font-semibold">
                    {notification.user}
                  </span>

                  {" "}invited you to{" "}

                  <span className="text-blue-400">
                    {notification.project}
                  </span>

                </p>

                {/* Actions */}
                <div className="flex gap-2 mt-4">

                  <button
                    className="
                    flex-1
                    bg-green-600
                    hover:bg-green-500
                    py-2
                    rounded-xl
                    text-white
                    text-sm
                    transition
                  "
                  >
                    Accept
                  </button>

                  <button
                    className="
                    flex-1
                    bg-red-600
                    hover:bg-red-500
                    py-2
                    rounded-xl
                    text-white
                    text-sm
                    transition
                  "
                  >
                    Reject
                  </button>

                </div>

              </div>

            ))}

          </div>

        </div>

      )}

    </div>

  );
}