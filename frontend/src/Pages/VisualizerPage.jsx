import { useState } from 'react'
import { ROOM_VISUALIZER_DATA } from '../data/catalog'
import AppLink from '../Components/AppLink'
import PageHeader from '../Components/PageHeader'
import { ArrowRightIcon } from '../Components/Icons'

/**
 * Dedicated Room Visualizer page (/visualizer) with honest upcoming-tool disclosure
 * and interactive warm material mood switcher.
 */
function VisualizerPage() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const activeMood = ROOM_VISUALIZER_DATA.moodSwatches[selectedIndex]

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Upcoming Interactive Experience"
        title={ROOM_VISUALIZER_DATA.heading}
        description={ROOM_VISUALIZER_DATA.description}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Room Visualizer' },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-10 lg:grid-cols-12">
          {/* Mood Canvas Preview */}
          <div className="lg:col-span-7">
            <div
              className="rounded-2xl border border-[#D8C5B2] p-4 transition-colors duration-300 sm:p-6"
              style={{ backgroundColor: activeMood.wallHex }}
            >
              <img
                src={ROOM_VISUALIZER_DATA.image}
                alt={ROOM_VISUALIZER_DATA.imageAlt}
                className="aspect-[16/10] w-full rounded-xl object-cover shadow-md"
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FBF9F5]/90 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6246]">
                    Selected Wall Mood
                  </p>
                  <p className="font-serif text-lg font-semibold text-[#302923]">
                    {activeMood.name}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="h-7 w-7 rounded-full border border-[#D8C5B2]"
                    style={{ backgroundColor: activeMood.wallHex }}
                    title="Wall Tone"
                  />
                  <span
                    className="h-7 w-7 rounded-full border border-[#D8C5B2]"
                    style={{ backgroundColor: activeMood.trimHex }}
                    title="Trim / Textile Accent"
                  />
                  <span
                    className="h-7 w-7 rounded-full border border-[#D8C5B2]"
                    style={{ backgroundColor: activeMood.woodHex }}
                    title="Wood Finish"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Controls & Honest Roadmap Notice */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                Preview Sample Moods
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#302923]">
                Compare Earthy Wall &amp; Wood Combinations
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#68594E]">
                {activeMood.note}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {ROOM_VISUALIZER_DATA.moodSwatches.map((swatch, index) => {
                  const selected = index === selectedIndex
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={() => setSelectedIndex(index)}
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                        selected
                          ? 'border-[#6B4632] bg-[#E8DED1]'
                          : 'border-[#E3D8CB] bg-[#F7F3EC] hover:border-[#B7855A]'
                      }`}
                    >
                      <span
                        className="h-8 w-8 shrink-0 rounded-full border border-[#D8C5B2]"
                        style={{ backgroundColor: swatch.wallHex }}
                      />
                      <span className="text-xs font-medium text-[#302923]">
                        {swatch.name}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#D8C5B2] bg-[#E8DED1]/75 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6B4632]">
                Release Status
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#302923]">
                Full interactive room visualization—allowing you to upload your
                own room photograph and swap live wall paints, wallpapers, and
                furniture—is planned for a future release and is not yet
                operational.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <AppLink
                  to="/contact?subject=consultation"
                  className="inline-flex items-center gap-2 rounded-full bg-[#6B4632] px-5 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                >
                  <span>Book Live Designer Advice</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </AppLink>
                <AppLink
                  to="/themes"
                  className="inline-flex items-center rounded-full border border-[#8A6246]/40 bg-[#FBF9F5] px-5 py-2.5 text-xs font-medium text-[#302923] hover:bg-[#F7F3EC]"
                >
                  Browse Interior Themes
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default VisualizerPage
