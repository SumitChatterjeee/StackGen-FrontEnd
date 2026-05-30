import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import SignUpApi from "../Services/SignUpApi";

export default function Signup() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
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

      // assuming backend returns:
      // { token: "jwt_here" }

      localStorage.setItem("token", data.token);

      navigate("/workspace");

    } catch (error) {

      console.error("Error signing up:", error);

      alert("Signup failed");
    }
  };

  return (

    <div className="min-h-screen bg-black flex items-center justify-center px-6">

      <div className="w-full max-w-md bg-zinc-900 p-10 rounded-2xl border border-zinc-800">

        <h1 className="text-4xl font-bold text-white text-center">
          Create Account
        </h1>

        <p className="text-gray-400 text-center mt-3">
          Start generating projects with AI
        </p>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 mt-10"
        >

          <input
            type="text"
            name="name"
            placeholder="Username"
            value={formData.name}
            onChange={handleChange}
            className="bg-zinc-800 text-white p-4 rounded-xl outline-none border border-zinc-700 focus:border-white"
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="bg-zinc-800 text-white p-4 rounded-xl outline-none border border-zinc-700 focus:border-white"
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="bg-zinc-800 text-white p-4 rounded-xl outline-none border border-zinc-700 focus:border-white"
          />

          <button
            type="submit"
            className="bg-white text-black p-4 rounded-xl font-semibold hover:scale-105 transition"
          >
            Sign Up
          </button>

        </form>

        <div className="flex items-center gap-4 my-8">

          <div className="flex-1 h-[1px] bg-zinc-700"></div>

          <span className="text-gray-500 text-sm">
            OR
          </span>

          <div className="flex-1 h-[1px] bg-zinc-700"></div>

        </div>

        <div className="flex flex-col gap-4">

          <button className="flex items-center justify-center gap-3 bg-zinc-800 text-white p-4 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition">

            <FcGoogle size={24} />

            Continue with Google

          </button>

          <button className="flex items-center justify-center gap-3 bg-zinc-800 text-white p-4 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition">

            <FaGithub size={24} />

            Continue with GitHub

          </button>

        </div>

      </div>

    </div>
  );
}