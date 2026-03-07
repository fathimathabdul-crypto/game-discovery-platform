"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import api from "@/lib/api"

type Game = {
  id: number
  title: string
  description: string
  cover_image?: string
  rating?: number
  platform?: { id: number; name: string }
  genres?: { id: number; name: string }[]
}

type User = {
  id: number
  name: string
  email: string
}

export default function ProfilePage() {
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

  const { data: user } = useQuery<User>({
    queryKey: ["user"],
    enabled: authChecked,
    queryFn: async () => {
      const res = await api.get("/user")
      return res.data
    }
  })

  const { data: favorites = [], isLoading } = useQuery<Game[]>({
    queryKey: ["favorites"],
    enabled: authChecked,
    queryFn: async () => {
      const res = await api.get("/favorites")
      return res.data
    }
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

  const handleLogout = async () => {
    try {
      await api.post("/logout")
    } catch {
      // continue even if logout fails
    }
    localStorage.removeItem("token")
    router.push("/login")
  }

  if (!authChecked) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#111827", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#9ca3af", fontSize: "18px" }}>Loading...</p>
      </div>
    )
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#111827", color: "white", padding: "40px 0" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "0 24px" }}>

        {/* HEADER */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
          <h1 style={{ fontSize: "28px", fontWeight: "bold" }}>My Profile</h1>
          <Link href="/" style={{ fontSize: "14px", color: "#9ca3af", textDecoration: "none" }}>
            Back to Games
          </Link>
        </div>

        {/* USER INFO */}
        <div style={{ backgroundColor: "#1f2937", padding: "24px", borderRadius: "12px", marginBottom: "32px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px" }}>Account Info</h2>
          <p style={{ color: "#d1d5db", marginBottom: "8px" }}>
            <span style={{ color: "white", fontWeight: "500" }}>Name: </span>{user?.name}
          </p>
          <p style={{ color: "#d1d5db" }}>
            <span style={{ color: "white", fontWeight: "500" }}>Email: </span>{user?.email}
          </p>
          <button
            onClick={handleLogout}
            style={{ marginTop: "16px", backgroundColor: "#dc2626", color: "white", padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "14px" }}
          >
            Logout
          </button>
        </div>

        {/* FAVORITES */}
        <div style={{ backgroundColor: "#1f2937", padding: "24px", borderRadius: "12px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "24px" }}>My Favorites</h2>

          {isLoading && <p style={{ color: "#9ca3af" }}>Loading favorites...</p>}

          {!isLoading && favorites.length === 0 && (
            <p style={{ color: "#9ca3af" }}>You have not added any favorites yet.</p>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px" }}>
            {favorites.map((game) => (
              <div
                key={game.id}
                style={{ backgroundColor: "#374151", borderRadius: "12px", overflow: "hidden", display: "flex", flexDirection: "column" }}
              >
                {game.cover_image ? (
                  <img
                    src={game.cover_image}
                    alt={game.title}
                    style={{ width: "100%", height: "130px", objectFit: "cover", display: "block" }}
                  />
                ) : (
                  <div style={{ width: "100%", height: "130px", backgroundColor: "#4b5563", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ color: "#9ca3af", fontSize: "13px" }}>No Image</span>
                  </div>
                )}

                <div style={{ padding: "12px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <Link href={`/games/${game.id}`} style={{ textDecoration: "none" }}>
                    <h3 style={{ fontWeight: "bold", color: "white", fontSize: "14px", marginBottom: "6px", cursor: "pointer" }}>
                      {game.title}
                    </h3>
                  </Link>

                  <div style={{ display: "flex", gap: "12px", fontSize: "12px", color: "#9ca3af", marginBottom: "8px" }}>
                    {game.platform && <span>{game.platform.name}</span>}
                    {game.rating && game.rating > 0 && (
                      <span style={{ color: "#4ade80" }}>{game.rating}</span>
                    )}
                  </div>

                  {game.genres && game.genres.length > 0 && (
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "8px" }}>
                      {game.genres.map((g) => (
                        <span
                          key={g.id}
                          style={{ backgroundColor: "#4b5563", color: "#d1d5db", fontSize: "11px", padding: "2px 8px", borderRadius: "999px" }}
                        >
                          {g.name}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={() => removeFavorite.mutate(game.id)}
                    disabled={removeFavorite.isPending}
                    style={{ marginTop: "auto", paddingTop: "10px", fontSize: "12px", color: "#f87171", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}