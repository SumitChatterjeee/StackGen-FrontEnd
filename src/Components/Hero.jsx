import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Rocket } from "lucide-react";

export default function Hero() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");

  const isLoggedIn = !!localStorage.getItem("token");

  const handleProjectsNavigation = () => {
    if (isLoggedIn) {
      navigate("/projects");
    } else {
      navigate("/login");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    // Save prompt to sessionStorage for use in Projects page
    sessionStorage.setItem("pendingPrompt", prompt);

    // Auth redirection check
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/projects");
    } else {
      navigate("/login");
    }
  };

  return (
    <section className="w-full
      flex
      flex-col
      items-center
      justify-center
      text-center
      py-20
      sm:py-24
      md:py-32
      px-4
      sm:px-6">

      <h1 className="text-4xl
        sm:text-5xl
        md:text-6xl
        lg:text-7xl
        font-bold
        text-white
        max-w-4xl
        leading-tight">
        Build Full Stack Applications Using AI
      </h1>

      <p className="text-gray-400
        text-base
        sm:text-lg
        md:text-xl
        mt-6
        max-w-2xl">
        Describe your idea and StackGen generates production-ready projects instantly.
      </p>

      {/* Prompter Chat Form */}
      <form onSubmit={handleSubmit} className="mt-10 w-full max-w-xl px-2">
        <div className="bg-zinc-900 border border-zinc-800 focus-within:border-zinc-700 rounded-2xl p-2.5 flex items-center gap-2 transition-all shadow-2xl shadow-black/80">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. build a weather dashboard app, red background calculator..."
            className="bg-transparent outline-none flex-1 px-3 py-2 text-sm sm:text-base text-white placeholder-zinc-500"
          />
          <button
            type="submit"
            className="bg-white hover:bg-zinc-200 text-black px-6 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
          >
            Generate App
          </button>
        </div>
      </form>

      {/* Projects Navigation Button */}
      <button
        onClick={handleProjectsNavigation}
        className="mt-6 flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105 active:scale-95 cursor-pointer"
      >
        <Rocket className="h-4 w-4" />
        {isLoggedIn ? "Go to Projects" : "Login to Start Building"}
      </button>

    </section>
  )
}
