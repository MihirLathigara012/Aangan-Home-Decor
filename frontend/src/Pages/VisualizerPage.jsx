import { useCallback, useEffect, useState } from 'react'
import { aiApi, resolveAssetUrl, uploadApi } from '../api/client'
import { ROOM_VISUALIZER_DATA, formatInr } from '../data/catalog'
import { useStore } from '../context/useStore'
import AppLink from '../Components/AppLink'
import PageHeader from '../Components/PageHeader'
import { AlertBanner, EmptyState } from '../Components/ui/Primitives'
import {
  ArrowRight,
  MessageSquare,
  Palette,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'

/**
 * Consumer-facing AI Room Design Studio (/visualizer).
 * Uses editorial interior-design terminology with zero raw database schema labels.
 */
function VisualizerPage() {
  const { user, products, refreshCart } = useStore()

  const [selectedSwatchIndex, setSelectedSwatchIndex] = useState(0)
  const activeMood = ROOM_VISUALIZER_DATA.moodSwatches[selectedSwatchIndex]

  const [projects, setProjects] = useState([])
  const [activeProjectId, setActiveProjectId] = useState('')
  const [activeRoomId, setActiveRoomId] = useState('')
  const [messages, setMessages] = useState([])
  const [loadingProjects, setLoadingProjects] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Forms
  const [projectTitle, setProjectTitle] = useState('')
  const [projectStyle, setProjectStyle] = useState('modern')
  const [projectBudget, setProjectBudget] = useState('75000')

  const [roomType, setRoomType] = useState('living')
  const [roomLength, setRoomLength] = useState('12')
  const [roomWidth, setRoomWidth] = useState('14')
  const [roomPhotoUrl, setRoomPhotoUrl] = useState('/uploads/catalog/hero-living.jpg')
  const [uploadingPhoto, setUploadingPhoto] = useState(false)

  const [prompt, setPrompt] = useState('')
  const [generating, setGenerating] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [sendingChat, setSendingChat] = useState(false)
  const [selectedVariantToAdd, setSelectedVariantToAdd] = useState('')

  const loadStudioData = useCallback(async () => {
    if (!user) {
      setProjects([])
      setMessages([])
      return
    }
    setLoadingProjects(true)
    setErrorMsg('')
    try {
      const [projRes, msgRes] = await Promise.all([
        aiApi.listProjects(),
        aiApi.listMessages(),
      ])
      const list = projRes.projects || []
      setProjects(list)
      setMessages(msgRes.messages || [])
      if (list.length > 0) {
        setActiveProjectId((prev) =>
          list.some((p) => p.id === prev) ? prev : list[0].id
        )
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not load your room projects.')
    } finally {
      setLoadingProjects(false)
    }
  }, [user])

  useEffect(() => {
    if (!user) return undefined
    let active = true
    Promise.all([aiApi.listProjects(), aiApi.listMessages()])
      .then(([projRes, msgRes]) => {
        if (!active) return
        const list = projRes.projects || []
        setProjects(list)
        setMessages(msgRes.messages || [])
        if (list.length > 0) {
          setActiveProjectId((prev) =>
            list.some((p) => p.id === prev) ? prev : list[0].id
          )
        }
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Could not load your room projects.')
      })
      .finally(() => {
        if (active) setLoadingProjects(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null
  const activeRooms = activeProject?.rooms || []
  const activeRoom =
    activeRooms.find((r) => r.id === activeRoomId) || activeRooms[0] || null
  const designs = activeRoom?.designs || []
  const latestDesign = designs[0] || null

  const allVariantOptions = products.flatMap((p) =>
    (p.variants || []).map((v) => ({
      id: v._id,
      label: `${p.name} — ${v.colour || v.size || v.sku} (${formatInr(Number(v.price))})`,
    }))
  )

  const effectiveVariantToAdd = selectedVariantToAdd || allVariantOptions[0]?.id || ''

  const handleCreateProject = async (e) => {
    e.preventDefault()
    if (!projectTitle.trim()) return
    setErrorMsg('')
    try {
      const res = await aiApi.createProject({
        title: projectTitle.trim(),
        style: projectStyle,
        budget: Number(projectBudget) || 0,
      })
      setProjectTitle('')
      setStatusMsg(`Created project "${res.project.title}".`)
      await loadStudioData()
      setActiveProjectId(String(res.project._id))
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleRoomPhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingPhoto(true)
    setErrorMsg('')
    try {
      const res = await uploadApi.uploadFile('rooms', file)
      setRoomPhotoUrl(res.url)
      setStatusMsg('Room photograph uploaded.')
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleAddRoom = async (e) => {
    e.preventDefault()
    if (!activeProject) return
    setErrorMsg('')
    try {
      const res = await aiApi.createRoom(activeProject.id, {
        room_type: roomType,
        length_ft: Number(roomLength),
        width_ft: Number(roomWidth),
        photo_url: roomPhotoUrl,
      })
      setStatusMsg(`Added ${roomType} room to "${activeProject.title}".`)
      await loadStudioData()
      setActiveRoomId(String(res.room._id))
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleGenerateDesign = async (e) => {
    e.preventDefault()
    if (!activeRoom || !prompt.trim()) return
    setGenerating(true)
    setErrorMsg('')
    try {
      const res = await aiApi.generateDesign(activeRoom.id, {
        prompt: prompt.trim(),
        selectedStyle: activeProject?.style || 'modern',
      })
      setProjects(res.projects || [])
      setPrompt('')
      const msgRes = await aiApi.listMessages()
      setMessages(msgRes.messages || [])
      setStatusMsg(`Created Concept v${res.design.version} with curated product pairings.`)
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setGenerating(false)
    }
  }

  const handleUpdateDesignStatus = async (designId, status) => {
    setErrorMsg('')
    try {
      await aiApi.updateDesignStatus(designId, status)
      await loadStudioData()
      setStatusMsg(`Concept marked as "${status}".`)
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleAddDesignToCart = async (designId) => {
    setErrorMsg('')
    try {
      await aiApi.addDesignToCart(designId)
      await refreshCart()
      setStatusMsg('Added all pieces from this room look to your shopping bag.')
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleAddVariantToDesign = async (designId) => {
    if (!effectiveVariantToAdd) return
    setErrorMsg('')
    try {
      await aiApi.addDesignItem(designId, {
        variant_id: effectiveVariantToAdd,
        quantity: 1,
        placement: 'Custom studio addition',
      })
      await loadStudioData()
      setStatusMsg('Added piece to your room concept.')
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleRemoveDesignItem = async (itemId) => {
    setErrorMsg('')
    try {
      await aiApi.removeDesignItem(itemId)
      await loadStudioData()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleSendChat = async (e) => {
    e.preventDefault()
    if (!chatInput.trim()) return
    setSendingChat(true)
    setErrorMsg('')
    try {
      const res = await aiApi.sendMessage({
        message: chatInput.trim(),
        project_id: activeProject?.id || null,
      })
      setMessages((prev) => [...prev, ...(res.messages || [])])
      setChatInput('')
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setSendingChat(false)
    }
  }

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="AI Room Design Studio"
        title={ROOM_VISUALIZER_DATA.heading}
        description="Explore mineral wall tones, plan your room dimensions, generate curated styling concepts, and shop every piece directly into your bag."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'AI Room Studio' },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="space-y-3 pb-6">
          <AlertBanner type="info" message={statusMsg} onDismiss={() => setStatusMsg('')} />
          <AlertBanner type="error" message={errorMsg} onDismiss={() => setErrorMsg('')} />
        </div>

        {/* Interactive Wall Tone & Render Stage */}
        <div className="grid gap-8 rounded-[32px] border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div
              className="rounded-3xl border border-[#D4C3B0] p-4 transition-colors duration-300 sm:p-5"
              style={{ backgroundColor: activeMood.wallHex }}
            >
              <img
                src={
                  latestDesign?.generation?.output_image_url
                    ? resolveAssetUrl(latestDesign.generation.output_image_url)
                    : activeRoom?.photo_url
                      ? resolveAssetUrl(activeRoom.photo_url)
                      : ROOM_VISUALIZER_DATA.image
                }
                alt="Room visualization preview"
                className="aspect-[16/10] w-full rounded-2xl object-cover shadow-md"
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FBF9F5]/95 px-4 py-3 backdrop-blur-xs">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6246]">
                    {latestDesign
                      ? `Concept v${latestDesign.version} · ${latestDesign.status}`
                      : 'Wall Tone Preview'}
                  </p>
                  <p className="font-serif text-lg font-semibold text-[#2C241E]">
                    {latestDesign
                      ? latestDesign.generation?.prompt
                      : activeMood.name}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {[activeMood.wallHex, activeMood.trimHex, activeMood.woodHex].map((hex) => (
                    <span
                      key={hex}
                      className="h-7 w-7 rounded-full border border-[#D4C3B0]"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-5 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                <Palette className="h-3.5 w-3.5" />
                <span>Palette Swatches</span>
              </div>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#2C241E]">
                Wall &amp; Timber Mood Switcher
              </h2>
              <p className="mt-2 text-sm text-[#68594E]">{activeMood.note}</p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {ROOM_VISUALIZER_DATA.moodSwatches.map((swatch, index) => (
                  <button
                    key={swatch.name}
                    type="button"
                    onClick={() => setSelectedSwatchIndex(index)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border p-3 text-left transition-all ${
                      index === selectedSwatchIndex
                        ? 'border-[#5E3C2A] bg-[#E8DED1]'
                        : 'border-[#E3D8CB] bg-[#F7F3EC] hover:border-[#B7855A]'
                    }`}
                  >
                    <span
                      className="h-7 w-7 shrink-0 rounded-full border border-[#D4C3B0]"
                      style={{ backgroundColor: swatch.wallHex }}
                    />
                    <span className="text-xs font-medium text-[#2C241E]">
                      {swatch.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {!user ? (
              <div className="rounded-2xl border border-[#D4C3B0] bg-[#E8DED1]/75 p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E3C2A]">
                  Save &amp; Shop Room Concepts
                </p>
                <p className="mt-2 text-sm text-[#2C241E]">
                  Sign in to your Aangan account to save room dimensions, upload room photos, generate concept versions, and add matched furniture straight to your bag.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <AppLink
                    to="/account"
                    className="inline-flex items-center gap-2 rounded-full bg-[#5E3C2A] px-5 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                  >
                    <span>Sign In or Create Account</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </AppLink>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6246]">
                  Active Studio Session
                </p>
                <p className="mt-1 font-serif text-lg font-semibold text-[#2C241E]">
                  {user.name} &middot; {projects.length} Project{projects.length === 1 ? '' : 's'}
                </p>
                <p className="mt-1 text-xs text-[#68594E]">
                  Your room layouts, styled concepts, and stylist conversations remain saved to your account.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Authenticated Studio Workbench */}
        {user && (
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Left Column: Projects, Rooms & AI Stylist Chat */}
            <div className="space-y-6 lg:col-span-5">
              <form
                onSubmit={handleCreateProject}
                className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                  Step 1 &middot; Project Brief
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold text-[#2C241E]">
                  Your Design Projects
                </h3>

                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    required
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g. Sunlit Living Room Refresh"
                    className="w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm focus:border-[#5E3C2A] focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={projectStyle}
                      onChange={(e) => setProjectStyle(e.target.value)}
                      className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2.5 text-sm focus:border-[#5E3C2A] focus:outline-none"
                    >
                      <option value="modern">Modern Minimalist</option>
                      <option value="traditional">Contemporary Indian</option>
                      <option value="luxury">Warm Luxury</option>
                      <option value="bohemian">Natural Bohemian</option>
                    </select>
                    <input
                      type="number"
                      min="0"
                      value={projectBudget}
                      onChange={(e) => setProjectBudget(e.target.value)}
                      placeholder="Budget (INR)"
                      className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2.5 text-sm focus:border-[#5E3C2A] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#5E3C2A] px-5 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create Design Project</span>
                  </button>
                </div>

                {loadingProjects ? (
                  <p className="mt-4 text-xs text-[#68594E]">Loading your projects...</p>
                ) : (
                  <div className="mt-5 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                      Saved Projects ({projects.length})
                    </p>
                    {projects.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => setActiveProjectId(proj.id)}
                        className={`w-full cursor-pointer rounded-2xl border p-3.5 text-left transition-colors ${
                          activeProject?.id === proj.id
                            ? 'border-[#5E3C2A] bg-[#E8DED1]'
                            : 'border-[#E3D8CB] bg-[#F7F3EC] hover:border-[#B7855A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-base font-semibold text-[#2C241E]">
                            {proj.title}
                          </span>
                          <span className="rounded-full bg-[#FBF9F5] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[#5E3C2A]">
                            {proj.style}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#68594E]">
                          Budget: {formatInr(Number(proj.budget))} &middot; {proj.rooms?.length || 0} room(s)
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </form>

              {activeProject && (
                <form
                  onSubmit={handleAddRoom}
                  className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                    Step 2 &middot; Room Measurements
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-[#2C241E]">
                    Rooms in {activeProject.title}
                  </h3>

                  <div className="mt-4 grid grid-cols-3 gap-2.5">
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value)}
                      className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2 text-xs focus:border-[#5E3C2A] focus:outline-none"
                    >
                      <option value="living">Living</option>
                      <option value="bedroom">Bedroom</option>
                      <option value="kitchen">Kitchen</option>
                      <option value="dining">Dining</option>
                      <option value="study">Study</option>
                    </select>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      required
                      value={roomLength}
                      onChange={(e) => setRoomLength(e.target.value)}
                      placeholder="Length ft"
                      className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2 text-xs focus:border-[#5E3C2A] focus:outline-none"
                    />
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      required
                      value={roomWidth}
                      onChange={(e) => setRoomWidth(e.target.value)}
                      placeholder="Width ft"
                      className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2 text-xs focus:border-[#5E3C2A] focus:outline-none"
                    />
                  </div>

                  <div className="mt-3">
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-2.5 text-xs text-[#68594E] hover:border-[#8A6246]">
                      <Upload className="h-4 w-4 text-[#8A6246]" />
                      <span>{uploadingPhoto ? 'Uploading photo...' : 'Upload Room Photo (optional)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleRoomPhotoUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="mt-4 w-full cursor-pointer rounded-full border border-[#5E3C2A] bg-[#F7F3EC] px-5 py-2 text-xs font-semibold text-[#5E3C2A] hover:bg-[#E8DED1]"
                  >
                    + Add Room to Project
                  </button>

                  {activeRooms.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {activeRooms.map((rm) => (
                        <button
                          key={rm.id}
                          type="button"
                          onClick={() => setActiveRoomId(rm.id)}
                          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize ${
                            activeRoom?.id === rm.id
                              ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                              : 'border border-[#D4C3B0] bg-[#F7F3EC] text-[#2C241E]'
                          }`}
                        >
                          {rm.room_type} ({rm.length_ft}&times;{rm.width_ft} ft)
                        </button>
                      ))}
                    </div>
                  )}
                </form>
              )}

              {/* AI Stylist Chat */}
              <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Design Assistant</span>
                </div>
                <h3 className="mt-1 font-serif text-xl font-semibold text-[#2C241E]">
                  Ask Your Aangan Stylist
                </h3>

                <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto pr-1">
                  {messages.length === 0 ? (
                    <p className="text-xs text-[#68594E]">
                      Ask for walnut furniture, limewash shades, or lighting layering ideas.
                    </p>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg._id}
                        className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          msg.sender === 'customer'
                            ? 'ml-6 bg-[#5E3C2A] text-[#FBF9F5]'
                            : 'mr-6 border border-[#E3D8CB] bg-[#F7F3EC] text-[#2C241E]'
                        }`}
                      >
                        <span className="block text-[10px] font-semibold uppercase opacity-75">
                          {msg.sender === 'customer' ? 'You' : 'Aangan Stylist'}
                        </span>
                        {msg.message}
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleSendChat} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask for material or lamp pairings..."
                    className="flex-1 rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2 text-xs focus:border-[#5E3C2A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingChat}
                    className="cursor-pointer rounded-full bg-[#5E3C2A] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                  >
                    Send
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Concept Generation + Shoppable Looks */}
            <div className="space-y-6 lg:col-span-7">
              {activeRoom ? (
                <>
                  <form
                    onSubmit={handleGenerateDesign}
                    className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                      Step 3 &middot; Room Concept Generator
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-semibold capitalize text-[#2C241E]">
                      Style Your {activeRoom.room_type}
                    </h3>
                    <p className="mt-1 text-xs text-[#68594E]">
                      Describe the mood, furniture, and lighting you want. We match real Aangan pieces to your room.
                    </p>

                    <textarea
                      rows={3}
                      required
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="e.g. Warm walnut center table, oatmeal cane lounge chair, woven rattan lamp, and calm limewash walls..."
                      className="mt-4 w-full rounded-2xl border border-[#D4C3B0] bg-[#F7F3EC] p-4 text-sm focus:border-[#5E3C2A] focus:outline-none"
                    />

                    <button
                      type="submit"
                      disabled={generating}
                      className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#5E3C2A] px-6 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{generating ? 'Creating Concept...' : 'Generate Room Concept'}</span>
                    </button>
                  </form>

                  <div className="space-y-6">
                    {designs.length === 0 ? (
                      <EmptyState
                        icon={Sparkles}
                        title="No room concepts yet"
                        description="Enter your styling notes above to generate your first shoppable room look."
                      />
                    ) : (
                      designs.map((design) => {
                        const designTotal = (design.items || []).reduce(
                          (sum, item) => sum + item.unitPrice * item.quantity,
                          0
                        )
                        return (
                          <article
                            key={design.id}
                            className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E3D8CB] pb-4">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="rounded-full bg-[#3E2A20] px-3 py-0.5 text-xs font-semibold text-[#F7F3EC]">
                                    Concept v{design.version}
                                  </span>
                                  <span className="rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-0.5 text-xs font-medium capitalize text-[#5E3C2A]">
                                    {design.status}
                                  </span>
                                </div>
                                <p className="mt-2 text-sm text-[#2C241E]">
                                  {design.generation?.prompt}
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-1.5">
                                {['draft', 'liked', 'approved'].map((st) => (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => handleUpdateDesignStatus(design.id, st)}
                                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium capitalize ${
                                      design.status === st
                                        ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                                        : 'border border-[#D4C3B0] bg-[#F7F3EC] text-[#2C241E]'
                                    }`}
                                  >
                                    {st}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="mt-4 space-y-3">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                                Shop This Look ({design.items?.length || 0} pieces)
                              </p>
                              {(design.items || []).map((item) => (
                                <div
                                  key={item.id}
                                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] p-3"
                                >
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={resolveAssetUrl(item.image)}
                                      alt={item.productName}
                                      className="h-14 w-14 rounded-xl object-cover"
                                    />
                                    <div>
                                      <AppLink
                                        to={`/product/${item.productId}`}
                                        className="font-serif text-base font-semibold text-[#2C241E] hover:text-[#5E3C2A]"
                                      >
                                        {item.productName}
                                      </AppLink>
                                      <p className="text-xs text-[#68594E]">
                                        Qty {item.quantity} &middot; {item.placement || 'Studio pick'}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <span className="text-sm font-semibold text-[#2C241E]">
                                      {formatInr(item.unitPrice * item.quantity)}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveDesignItem(item.id)}
                                      aria-label="Remove piece from concept"
                                      className="cursor-pointer rounded-full p-1.5 text-[#8A6246] hover:bg-[#E8DED1] hover:text-red-700"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="mt-5 flex flex-col gap-3 border-t border-[#E3D8CB] pt-4 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex flex-1 gap-2">
                                <select
                                  value={effectiveVariantToAdd}
                                  onChange={(e) => setSelectedVariantToAdd(e.target.value)}
                                  className="min-w-0 flex-1 rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2 text-xs focus:border-[#5E3C2A] focus:outline-none"
                                >
                                  {allVariantOptions.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => handleAddVariantToDesign(design.id)}
                                  className="shrink-0 cursor-pointer rounded-full border border-[#5E3C2A] px-4 py-2 text-xs font-semibold text-[#5E3C2A] hover:bg-[#E8DED1]"
                                >
                                  + Piece
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleAddDesignToCart(design.id)}
                                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#5E3C2A] px-5 py-2.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                              >
                                <ShoppingBag className="h-3.5 w-3.5" />
                                <span>Add Complete Look ({formatInr(designTotal)})</span>
                              </button>
                            </div>
                          </article>
                        )
                      })
                    )}
                  </div>
                </>
              ) : (
                <EmptyState
                  icon={Sparkles}
                  title="Add a room to begin designing"
                  description="Create or choose a Design Project and add a room on the left to generate styled concepts."
                />
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

export default VisualizerPage
