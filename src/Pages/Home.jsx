import Navbar from "../Components/Navbar"
import Hero from "../Components/Hero"
import Features from "../Components/Features"
import Footer from "../Components/Footer"
import ConstellationBackground from "../Components/ConstellationBackground"

export default function Home() {
  return (
    <div className="bg-black min-h-screen relative">

      {/* Full-screen animated constellation background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <ConstellationBackground />
      </div>

      {/* Page content sits above the background */}
      <div className="relative z-10">
        <Navbar />
        <Hero />
        <Features />
        <Footer />
      </div>

    </div>
  )
}
