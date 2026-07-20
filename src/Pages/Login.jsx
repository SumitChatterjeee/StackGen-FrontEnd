import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import ConstellationBackground from "../Components/ConstellationBackground";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Invalid username or password");
      }

      const data = await response.json();

      // Save token
      localStorage.setItem("token", data.token);

      // Save user
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">

      {/* Animated Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <ConstellationBackground />
      </div>

      {/* Login Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-6">

        <div className="w-full max-w-md rounded-2xl
                    bg-black/40
                    backdrop-blur-xl
                    border border-white/10
                    shadow-2xl
                    p-6 sm:p-10">

          <h1 className="text-3xl sm:text-4xl font-bold text-white text-center">
            Welcome Back
          </h1>

          <p className="text-gray-400 text-center mt-3">
            Login to continue building with StackGen
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-8">

            <input
              type="text"
              name="username"
              placeholder="Username"
              value={formData.username}
              onChange={handleChange}
              required
              className="bg-zinc-800 text-white p-3.5 rounded-xl outline-none border border-zinc-700 focus:border-white"
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              className="bg-zinc-800 text-white p-3.5 rounded-xl outline-none border border-zinc-700 focus:border-white"
            />

            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="bg-white text-black p-3.5 rounded-xl font-semibold hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-[1px] bg-zinc-800"></div>
            <span className="text-gray-500 text-xs">OR</span>
            <div className="flex-1 h-[1px] bg-zinc-800"></div>
          </div>

          <div className="flex flex-col gap-3">

            <button className="flex items-center justify-center gap-3 bg-zinc-800 text-white p-3.5 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition">
              <FcGoogle size={20} />
              Continue with Google
            </button>

            <button className="flex items-center justify-center gap-3 bg-zinc-800 text-white p-3.5 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition">
              <FaGithub size={20} />
              Continue with GitHub
            </button>

            <Link
              to="/signup"
              className="flex items-center justify-center bg-zinc-900 text-zinc-300 p-3.5 rounded-xl border border-zinc-800 hover:bg-zinc-800 transition"
            >
              Create New Account
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}