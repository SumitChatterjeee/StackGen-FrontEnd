import Navbar from "../Components/NavBar"
import Hero from "../Components/Hero"
import Features from "../Components/Features"
import Footer from "../Components/Footer"
export default function Home() {
  return (
    <div className="bg-black min-h-screen">
      <Navbar />
      <Hero />
      <Features />
      <Footer />
    </div>
  )
}