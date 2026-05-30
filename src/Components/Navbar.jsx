import { Link } from "react-router-dom"

export default function Navbar() {

  return (

    <nav className="flex
  flex-col
  sm:flex-row
  items-center
  justify-between
  gap-4
  px-4
  sm:px-8
  py-4
  border-b
  border-gray-800">

      <h1 className="text-2xl font-bold text-white">
        StackGen
      </h1>

      <div className="flex
  flex-wrap
  justify-center
  gap-4
  sm:gap-6
  text-gray-300
  text-sm
  sm:text-base">

        <Link to="/">
          Home
        </Link>

        <Link to="/login">
          Login
        </Link>

        <Link to="/signup">
          Sign Up
        </Link>

      </div>

    </nav>

  )
}