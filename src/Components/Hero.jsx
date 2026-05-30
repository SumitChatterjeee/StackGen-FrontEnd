import { Link } from "react-router-dom";
import Workspace from "../Pages/Workspace";
import { useNavigate } from "react-router-dom";
export default function Hero() {

  const navigate = useNavigate();

  function handleBuild() {

    const token = localStorage.getItem("token");

    if (token) {

      navigate("/workspace");

    } else {

      navigate("/login");

    }
  }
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

      <p className=" text-gray-400
  text-base
  sm:text-lg
  md:text-xl
  mt-6
  max-w-2xl">
        Describe your idea and StackGen generates production-ready projects instantly.
      </p>

      <button
        onClick={handleBuild}
        className="mt-10
        bg-white
        text-black
        px-6
        sm:px-8
        py-3
        sm:py-4
        rounded-xl
        font-semibold
        hover:scale-105
        transition"
      >
        Start Building
      </button>

    </section>
  )
}