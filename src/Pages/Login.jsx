import { FcGoogle } from "react-icons/fc"
import { FaGithub } from "react-icons/fa"
import { Link } from "react-router-dom"
export default function Login() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-6">

      <div className="w-full max-w-md bg-zinc-900 p-10 rounded-2xl border border-zinc-800">

        <h1 className="text-4xl font-bold text-white text-center">
          Welcome Back
        </h1>

        <p className="text-gray-400 text-center mt-3">
          Login to continue building with StackGen
        </p>

        <form className="flex flex-col gap-5 mt-10">

          <input
            type="email"
            placeholder="Email"
            className="bg-zinc-800 text-white p-4 rounded-xl outline-none border border-zinc-700 focus:border-white"
          />

          <input
            type="password"
            placeholder="Password"
            className="bg-zinc-800 text-white p-4 rounded-xl outline-none border border-zinc-700 focus:border-white"
          />

          <button
            className="bg-white text-black p-4 rounded-xl font-semibold hover:scale-105 transition"
          >
            Login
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

          <button className="bg-zinc-800 text-white p-4 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition">
            Continue with Google
            <FcGoogle size={24}/>

          </button>

          <button className="bg-zinc-800 text-white p-4 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition">
            Continue with GitHub
            <FaGithub size={24} />
          </button>

          <button className="bg-zinc-800 text-white p-4 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition">
           <Link to="/signup">
              Create New Account
            </Link>
          </button>

        </div>

      </div>

    </div>
  )
}