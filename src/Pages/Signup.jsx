import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import SignUpApi from "../Services/SignUpApi";
import ConstellationBackground from "../Components/ConstellationBackground";

export default function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = await SignUpApi(formData);

      console.log(data);

      localStorage.setItem(
        "token",
        data?.token || "dummy-jwt-token-value"
      );

      // Save user data for profile display
      const userData = data?.user || {
        name: formData.name,
        username: formData.username,
        email: formData.username,
        plan: "Free",
      };
      localStorage.setItem("user", JSON.stringify(userData));

      navigate("/");
    } catch (error) {
      console.warn(
        "Backend API unreachable. Falling back to dummy token for frontend testing.",
        error
      );

      localStorage.setItem("token", "dummy-jwt-token-value");

      // Save user data for profile display
      const fallbackUser = {
        name: formData.name,
        username: formData.username,
        email: formData.username,
        plan: "Free",
      };
      localStorage.setItem("user", JSON.stringify(fallbackUser));

      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">

      {/* Animated Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <ConstellationBackground />
      </div>

      {/* Signup Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-6">

        <div className="w-full max-w-md bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl rounded-2xl p-6 sm:p-10">

          <h1 className="text-3xl sm:text-4xl font-bold text-white text-center">
            Create Account
          </h1>

          <p className="text-gray-400 text-center mt-3 text-sm sm:text-base">
            Start generating projects with AI
          </p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 mt-8"
          >

            <input
              type="text"
              name="name"
              placeholder="Username"
              value={formData.name}
              onChange={handleChange}
              className="bg-zinc-800 text-white p-3.5 rounded-xl outline-none border border-zinc-700 focus:border-white text-sm"
            />

            <input
              type="email"
              name="username"
              placeholder="Email"
              value={formData.username}
              onChange={handleChange}
              className="bg-zinc-800 text-white p-3.5 rounded-xl outline-none border border-zinc-700 focus:border-white text-sm"
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="bg-zinc-800 text-white p-3.5 rounded-xl outline-none border border-zinc-700 focus:border-white text-sm"
            />

            <button
              type="submit"
              className="bg-white text-black p-3.5 rounded-xl font-semibold hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer text-sm"
            >
              Sign Up
            </button>

          </form>

          <div className="flex items-center gap-4 my-6">

            <div className="flex-1 h-px bg-zinc-700"></div>

            <span className="text-gray-500 text-xs tracking-wider">
              OR
            </span>

            <div className="flex-1 h-px bg-zinc-700"></div>

          </div>

          <div className="flex flex-col gap-3">

            <button className="flex items-center justify-center gap-3 bg-zinc-800 text-white p-3.5 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition text-sm font-medium">

              <FcGoogle size={20} />

              Continue with Google

            </button>

            <button className="flex items-center justify-center gap-3 bg-zinc-800 text-white p-3.5 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition text-sm font-medium">

              <FaGithub size={20} />

              Continue with GitHub

            </button>

            <Link
              to="/login"
              className="flex items-center justify-center bg-zinc-900/70 text-zinc-300 hover:text-white p-3.5 rounded-xl border border-zinc-700 hover:border-white transition text-sm font-medium"
            >
              Already have an account? Login
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}