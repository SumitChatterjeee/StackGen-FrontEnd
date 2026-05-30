export default function SideBarMain() {
  return (
    <div className="w-64 min-h-screen bg-blue-900 flex flex-col justify-between">
      
      {/* Top Section */}
      <div>
        
        {/* Logo */}
        <div className="px-6 pt-6">
          <h1 className="text-4xl font-bold text-white">
            Sumit
          </h1>

          <p className="text-sm italic text-blue-200">
            App
          </p>
        </div>

        {/* Navigation */}
        <nav className="mt-10 px-3">
          <ul className="space-y-2">

            <li>
              <a
                href="#"
                className="flex items-center gap-3 rounded-lg bg-blue-800 px-4 py-3 text-white"
              >
                <span>🏠</span>
                Dashboard
              </a>
            </li>

            <li>
              <a
                href="#"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-white hover:bg-blue-800 transition"
              >
                <span>🎫</span>
                Tickets
              </a>
            </li>

            <li>
              <a
                href="#"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-white hover:bg-blue-800 transition"
              >
                <span>📁</span>
                Parc Client
              </a>
            </li>

            <li>
              <a
                href="#"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-white hover:bg-blue-800 transition"
              >
                <span>📅</span>
                Calendrier
              </a>
            </li>

            <li>
              <a
                href="#"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-white hover:bg-blue-800 transition"
              >
                <span>📦</span>
                Gestion
              </a>
            </li>

            <li>
              <a
                href="#"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-white hover:bg-blue-800 transition"
              >
                <span>📊</span>
                Administration
              </a>
            </li>
          </ul>
        </nav>

        {/* Projects */}
        <div className="mt-10 px-6">
          <h2 className="text-xs uppercase tracking-widest text-blue-200 mb-4">
            Projects
          </h2>

          <div className="space-y-2">
            <div className="rounded-lg px-3 py-2 text-gray-300 hover:bg-white hover:text-black cursor-pointer transition">
              Website redesign
            </div>

            <div className="rounded-lg px-3 py-2 text-gray-300 hover:bg-white hover:text-black cursor-pointer transition">
              GraphQL API
            </div>

            <div className="rounded-lg px-3 py-2 text-gray-300 hover:bg-white hover:text-black cursor-pointer transition">
              Customer migration guides
            </div>

            <div className="rounded-lg px-3 py-2 text-gray-300 hover:bg-white hover:text-black cursor-pointer transition">
              Profit sharing program
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Profile */}
      <div className="border-t border-blue-800 p-5">
        <div className="flex items-center gap-3">
          
          <img
            src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e"
            alt="profile"
            className="h-10 w-10 rounded-full object-cover"
          />

          <div>
            <h3 className="text-sm font-semibold text-white">
              John Doe
            </h3>

            <p className="text-xs text-blue-200">
              View Profile
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}