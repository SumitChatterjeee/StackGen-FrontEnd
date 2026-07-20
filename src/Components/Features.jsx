export default function Features() {
  return (
    <section className="grid
  grid-cols-1
  md:grid-cols-2
  lg:grid-cols-3
  gap-6
  max-w-7xl
  mx-auto
  px-4
  sm:px-6
  lg:px-8
  py-16
  sm:py-20">

      <div className="bg-zinc-900
  p-5
  sm:p-6
  rounded-2xl
  hover:bg-zinc-800
  transition">
        <h2 className="text-white text-2xl font-semibold">
          AI Project Generation
        </h2>

        <p className="text-gray-400 mt-4">
          Generate complete applications from natural language prompts.
        </p>
      </div>

      <div className="bg-zinc-900
  p-5
  sm:p-6
  rounded-2xl
  hover:bg-zinc-800
  transition">
        <h2 className="text-white text-2xl font-semibold">
          Live Preview
        </h2>

        <p className="text-gray-400 mt-4 leading-relaxed">
          Instantly preview generated applications in real time.
        </p>
      </div>

      <div className="bg-zinc-900
  p-5
  sm:p-6
  rounded-2xl
  hover:bg-zinc-800
  transition">
        <h2 className="text-white text-2xl font-semibold">
          Editable Code
        </h2>

        <p className="text-gray-400 mt-4 leading-relaxed">
          Modify and customize generated code directly in the browser.
        </p>
      </div>
    </section>
  )
}
