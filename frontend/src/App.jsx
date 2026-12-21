const HIGHLIGHTS = [
  {
    title: 'Living Spaces',
    description: 'Warm accents and balanced styling tailored for modern homes.',
  },
  {
    title: 'Natural Textures',
    description: 'Earthy tones and handcrafted finishes that feel welcoming.',
  },
  {
    title: 'Thoughtful Details',
    description: 'Simple pieces chosen for lasting everyday charm.',
  },
]

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f7f2ea] text-[#312923]">
      <header className="border-b border-[#634d39]/15 bg-white/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="font-serif text-xl font-semibold tracking-tight text-[#5f3828]">
            Aangan Home Decor
          </span>
          <span className="hidden text-xs font-medium uppercase tracking-[0.2em] text-[#a26f50] sm:inline">
            Mihir Lathigara and Group
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <section className="w-full max-w-3xl rounded-3xl border border-[#634d39]/15 bg-white p-8 text-center shadow-lg sm:p-14">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a26f50]">
            Beautiful spaces, thoughtfully crafted
          </p>
          <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-[#5f3828] sm:text-6xl">
            Aangan Home Decor
          </h1>
          <div className="mx-auto my-6 h-0.5 w-16 bg-[#b98970]" />
          <p className="mx-auto max-w-xl text-base leading-relaxed text-[#63564c] sm:text-lg">
            Curated home decor, warm textures, and timeless accents designed to
            bring comfort and character to everyday living.
          </p>

          <div className="mt-10 grid gap-4 text-left sm:grid-cols-3">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#634d39]/10 bg-[#faf6f0] p-5"
              >
                <h2 className="font-serif text-lg font-semibold text-[#5f3828]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#63564c]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#634d39]/15 py-6 text-center text-sm text-[#63564c]">
        Aangan Home Decor &middot; Mihir Lathigara and Group
      </footer>
    </div>
  )
}

export default App
