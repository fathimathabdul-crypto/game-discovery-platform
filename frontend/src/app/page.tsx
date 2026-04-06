"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import api from "@/lib/api"
import RecommendedForYou from '@/components/RecommendedForYou'

type Platform = {
  id: number
  name: string
}

type Genre = {
  id: number
  name: string
}

type User = {
  id: number
  name: string
  email: string
}

type Game = {
  id: number
  title: string
  description: string
  user_id: number
  cover_image?: string
  rating?: number
  release_date?: string
  platform?: Platform
  user?: User
}

type PaginatedGames = {
  data: Game[]
  current_page: number
  last_page: number
  total: number
}

export default function Home() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const [authChecked, setAuthChecked] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }
    const timer = setTimeout(() => setAuthChecked(true), 0)
    return () => clearTimeout(timer)
  }, [router])

  const { data: user } = useQuery<User | null>({
    queryKey: ["user"],
    enabled: authChecked,
    queryFn: async () => {
      const token = localStorage.getItem("token")
      if (!token) return null
      const res = await api.get("/user")
      return res.data
    }
  })

  const { data: favorites = [] } = useQuery<Game[]>({
    queryKey: ["favorites"],
    enabled: authChecked,
    queryFn: async () => {
      const res = await api.get("/favorites")
      return res.data
    }
  })

  const favoriteIds = new Set(favorites.map((g) => g.id))

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [platformId, setPlatformId] = useState<number | "">("")
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [filterPlatform, setFilterPlatform] = useState<number | "">("")
  const [filterGenre, setFilterGenre] = useState<number | "">("")
  const [page, setPage] = useState(1)

  useEffect(() => {
    const handler = setTimeout(() => {
      setSearch(searchInput)
      setPage(1)
    }, 500)
    return () => clearTimeout(handler)
  }, [searchInput])

  const { data: platforms = [] } = useQuery<Platform[]>({
    queryKey: ["platforms"],
    enabled: authChecked,
    queryFn: async () => {
      const res = await api.get("/platforms")
      return res.data
    }
  })

  const { data: genres = [] } = useQuery<Genre[]>({
    queryKey: ["genres"],
    enabled: authChecked,
    queryFn: async () => {
      const res = await api.get("/genres")
      return res.data
    }
  })

  const { data: gamesData, isLoading } = useQuery<PaginatedGames>({
    queryKey: ["games", search, filterPlatform, filterGenre, page],
    enabled: authChecked,
    queryFn: async () => {
      const res = await api.get("/games", {
        params: {
          search: search || undefined,
          platform_id: filterPlatform || undefined,
          genre_id: filterGenre || undefined,
          page
        }
      })
      return res.data
    },
    placeholderData: (prev) => prev
  })

  const games = gamesData?.data ?? []
  const currentPage = gamesData?.current_page ?? 1
  const lastPage = gamesData?.last_page ?? 1

  const resetForm = () => {
    setTitle("")
    setDescription("")
    setPlatformId("")
    setEditingId(null)
    setShowForm(false)
  }

  const createGame = useMutation({
    mutationFn: async () => {
      await api.post("/games", { title, description, platform_id: platformId })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["games"] })
      resetForm()
    },
    onError: () => alert("Failed to create game. Please try again.")
  })

  const updateGame = useMutation({
    mutationFn: async () => {
      if (!editingId) return
      await api.put(`/games/${editingId}`, { title, description, platform_id: platformId })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["games"] })
      resetForm()
    },
    onError: () => alert("Failed to update game. Please try again.")
  })

  const deleteGame = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/games/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["games"] })
    },
    onError: () => alert("Failed to delete game. Please try again.")
  })

  const addFavorite = useMutation({
    mutationFn: async (gameId: number) => {
      await api.post(`/favorites/${gameId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] })
    },
    onError: () => alert("Failed to add favorite. Please try again.")
  })

  const removeFavorite = useMutation({
    mutationFn: async (gameId: number) => {
      await api.delete(`/favorites/${gameId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] })
    },
    onError: () => alert("Failed to remove favorite. Please try again.")
  })

  const handleEdit = (game: Game) => {
    setTitle(game.title)
    setDescription(game.description)
    setPlatformId(game.platform?.id ?? "")
    setEditingId(game.id)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const isSubmitting = createGame.isPending || updateGame.isPending

  if (!authChecked) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#111827", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#9ca3af", fontSize: "18px" }}>Loading...</p>
      </div>
    )
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#111827", color: "white", padding: "40px 0" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 24px" }}>

        {/* HEADER */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
          <h1 style={{ fontSize: "28px", fontWeight: "bold" }}>Game Discovery</h1>
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            <button
              onClick={() => { setShowForm(!showForm); setEditingId(null) }}
              style={{ backgroundColor: "white", color: "#111827", fontSize: "14px", fontWeight: "600", padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer" }}
            >
              + Add Game
            </button>
            <Link href="/profile" style={{ fontSize: "14px", color: "#9ca3af", textDecoration: "none" }}>
              My Profile
            </Link>
          </div>
        </div>

        {/* FORM */}
        {showForm && (
          <div style={{ backgroundColor: "#1f2937", padding: "24px", borderRadius: "12px", marginBottom: "32px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px" }}>
              {editingId ? "Edit Game" : "Add New Game"}
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input
                placeholder="Game title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ backgroundColor: "#374151", border: "1px solid #4b5563", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px" }}
              />
              <textarea
                placeholder="Game description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ backgroundColor: "#374151", border: "1px solid #4b5563", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px", minHeight: "80px", resize: "vertical" }}
              />
              <select
                value={platformId}
                onChange={(e) => setPlatformId(e.target.value ? Number(e.target.value) : "")}
                style={{ backgroundColor: "#374151", border: "1px solid #4b5563", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px" }}
              >
                <option value="">Select Platform</option>
                {platforms.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <div style={{ display: "flex", gap: "12px" }}>
                {editingId ? (
                  <>
                    <button
                      onClick={() => updateGame.mutate()}
                      disabled={isSubmitting}
                      style={{ backgroundColor: "#2563eb", color: "white", padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "14px", opacity: isSubmitting ? 0.5 : 1 }}
                    >
                      {updateGame.isPending ? "Saving..." : "Update"}
                    </button>
                    <button
                      onClick={resetForm}
                      style={{ backgroundColor: "#4b5563", color: "white", padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "14px" }}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => createGame.mutate()}
                      disabled={isSubmitting}
                      style={{ backgroundColor: "#16a34a", color: "white", padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "14px", opacity: isSubmitting ? 0.5 : 1 }}
                    >
                      {createGame.isPending ? "Adding..." : "Add Game"}
                    </button>
                    <button
                      onClick={resetForm}
                      style={{ backgroundColor: "#4b5563", color: "white", padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "14px" }}
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SEARCH + FILTERS */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "32px", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Search games..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            style={{ flex: 1, minWidth: "200px", backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px" }}
          />
          <select
            value={filterPlatform}
            onChange={(e) => {
              setFilterPlatform(e.target.value ? Number(e.target.value) : "")
              setPage(1)
            }}
            style={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px" }}
          >
            <option value="">All Platforms</option>
            {platforms.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={filterGenre}
            onChange={(e) => {
              setFilterGenre(e.target.value ? Number(e.target.value) : "")
              setPage(1)
            }}
            style={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px" }}
          >
            <option value="">All Genres</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </div>

        {/* RECOMMENDED FOR YOU */}
        <RecommendedForYou enabled={authChecked} />

        {/* GAME GRID */}
        {isLoading && <p style={{ color: "#9ca3af" }}>Loading games...</p>}
        {!isLoading && games.length === 0 && (
          <p style={{ color: "#9ca3af" }}>No games found.</p>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "24px" }}>
          {games.map((game) => {
            const isOwner = user && user.id === game.user_id
            const isFavorited = favoriteIds.has(game.id)

            return (
              <div
                key={game.id}
                style={{ backgroundColor: "#1f2937", borderRadius: "12px", overflow: "hidden", display: "flex", flexDirection: "column" }}
              >
                <Link href={`/games/${game.id}`}>
                  {game.cover_image ? (
                    <img
                      src={game.cover_image}
                      alt={game.title}
                      style={{ width: "100%", height: "160px", objectFit: "cover", display: "block" }}
                    />
                  ) : (
                    <div style={{ width: "100%", height: "160px", backgroundColor: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ color: "#6b7280", fontSize: "13px" }}>No Image</span>
                    </div>
                  )}
                </Link>

                <div style={{ padding: "14px", display: "flex", flexDirection: "column", flex: 1 }}>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
                    <Link href={`/games/${game.id}`} style={{ textDecoration: "none", flex: 1 }}>
                      <h3 style={{ fontWeight: "bold", color: "white", fontSize: "14px", lineHeight: "1.4", cursor: "pointer", margin: 0 }}>
                        {game.title}
                      </h3>
                    </Link>
                    {game.rating && game.rating > 0 && (
                      <span style={{ fontSize: "11px", backgroundColor: "#374151", color: "#4ade80", padding: "2px 6px", borderRadius: "4px", marginLeft: "8px", flexShrink: 0 }}>
                        {game.rating}
                      </span>
                    )}
                  </div>

                  <p style={{
                    fontSize: "12px",
                    color: "#9ca3af",
                    marginBottom: "8px",
                    lineHeight: "1.5",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden"
                  }}>
                    {game.description}
                  </p>

                  <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "12px" }}>
                    {game.platform && <span>{game.platform.name}</span>}
                    {game.release_date && (
                      <span style={{ marginLeft: "8px" }}>{game.release_date}</span>
                    )}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: "12px", borderTop: "1px solid #374151" }}>
                    <button
                      onClick={() => isFavorited ? removeFavorite.mutate(game.id) : addFavorite.mutate(game.id)}
                      style={{ fontSize: "12px", fontWeight: "500", color: isFavorited ? "#facc15" : "#9ca3af", background: "none", border: "none", cursor: "pointer" }}
                    >
                      {isFavorited ? "★ Saved" : "☆ Save"}
                    </button>

                    {isOwner && (
                      <div style={{ display: "flex", gap: "12px" }}>
                        <button
                          onClick={() => handleEdit(game)}
                          style={{ fontSize: "12px", color: "#60a5fa", background: "none", border: "none", cursor: "pointer" }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (confirm("Delete this game?")) deleteGame.mutate(game.id)
                          }}
                          disabled={deleteGame.isPending}
                          style={{ fontSize: "12px", color: "#f87171", background: "none", border: "none", cursor: "pointer" }}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* PAGINATION */}
        {lastPage > 1 && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "40px" }}>
            <button
              disabled={currentPage === 1}
              onClick={() => setPage((prev) => prev - 1)}
              style={{ padding: "8px 16px", backgroundColor: "#374151", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", opacity: currentPage === 1 ? 0.5 : 1 }}
            >
              Previous
            </button>
            <span style={{ color: "#9ca3af" }}>Page {currentPage} of {lastPage}</span>
            <button
              disabled={currentPage === lastPage}
              onClick={() => setPage((prev) => prev + 1)}
              style={{ padding: "8px 16px", backgroundColor: "#374151", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", opacity: currentPage === lastPage ? 0.5 : 1 }}
            >
              Next
            </button>
          </div>
        )}

      </div>
    </div>
  )
}