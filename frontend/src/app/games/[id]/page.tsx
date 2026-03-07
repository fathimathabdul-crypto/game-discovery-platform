"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import api from "@/lib/api"

type User = {
  id: number
  name: string
  email: string
}

type Platform = {
  id: number
  name: string
}

type Genre = {
  id: number
  name: string
}

type Review = {
  id: number
  comment: string
  rating: number
  user?: User
  user_id: number
  created_at: string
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
  genres?: Genre[]
  created_at: string
  updated_at: string
}

export default function GameDetails() {
  const { id } = useParams()
  const router = useRouter()
  const queryClient = useQueryClient()

  const [reviewBody, setReviewBody] = useState("")
  const [reviewRating, setReviewRating] = useState<number>(5)
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) router.push("/login")
  }, [router])

  const { data: game, isLoading, isError } = useQuery<Game>({
    queryKey: ["game", id],
    queryFn: async () => {
      const res = await api.get(`/games/${id}`)
      return res.data
    }
  })

  const { data: currentUser } = useQuery<User | null>({
    queryKey: ["user"],
    queryFn: async () => {
      const token = localStorage.getItem("token")
      if (!token) return null
      const res = await api.get("/user")
      return res.data
    }
  })

  const { data: reviews = [], refetch: refetchReviews } = useQuery<Review[]>({
    queryKey: ["reviews", id],
    queryFn: async () => {
      const res = await api.get(`/games/${id}/reviews`)
      return res.data
    },
    enabled: !!id
  })

  const deleteGame = useMutation({
    mutationFn: async () => {
      await api.delete(`/games/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["games"] })
      router.push("/")
    }
  })

  const createReview = useMutation({
    mutationFn: async () => {
      await api.post("/reviews", {
        game_id: id,
        comment: reviewBody,
        rating: reviewRating
      })
    },
    onSuccess: () => {
      refetchReviews()
      setReviewBody("")
      setReviewRating(5)
    },
    onError: () => alert("Failed to submit review.")
  })

  const updateReview = useMutation({
    mutationFn: async () => {
      await api.put(`/reviews/${editingReviewId}`, {
        comment: reviewBody,
        rating: reviewRating
      })
    },
    onSuccess: () => {
      refetchReviews()
      setReviewBody("")
      setReviewRating(5)
      setEditingReviewId(null)
    },
    onError: () => alert("Failed to update review.")
  })

  const deleteReview = useMutation({
    mutationFn: async (reviewId: number) => {
      await api.delete(`/reviews/${reviewId}`)
    },
    onSuccess: () => refetchReviews(),
    onError: () => alert("Failed to delete review.")
  })

  const handleEditReview = (review: Review) => {
    setEditingReviewId(review.id)
    setReviewBody(review.comment)
    setReviewRating(review.rating)
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })
  }

  const resetReviewForm = () => {
    setReviewBody("")
    setReviewRating(5)
    setEditingReviewId(null)
  }

  if (isLoading) return (
    <div style={{ minHeight: "100vh", backgroundColor: "#111827", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "#9ca3af" }}>Loading...</p>
    </div>
  )

  if (isError || !game) return (
    <div style={{ minHeight: "100vh", backgroundColor: "#111827", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "#f87171" }}>Game not found.</p>
    </div>
  )

  const isOwner = currentUser?.id === game.user_id

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#111827", color: "white", paddingBottom: "60px" }}>

      {/* COVER IMAGE */}
      {game.cover_image && (
        <div style={{ width: "100%", height: "350px", overflow: "hidden", position: "relative" }}>
          <img
            src={game.cover_image}
            alt={game.title}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.5)" }}
          />
          <div style={{ position: "absolute", bottom: "24px", left: "24px" }}>
            <h1 style={{ fontSize: "36px", fontWeight: "bold", color: "white", textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>
              {game.title}
            </h1>
          </div>
        </div>
      )}

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "32px 24px" }}>

        {/* BACK */}
        <button
          onClick={() => router.back()}
          style={{ fontSize: "14px", color: "#9ca3af", background: "none", border: "none", cursor: "pointer", marginBottom: "24px" }}
        >
          Back
        </button>

        {/* TITLE if no cover */}
        {!game.cover_image && (
          <h1 style={{ fontSize: "32px", fontWeight: "bold", marginBottom: "16px" }}>{game.title}</h1>
        )}

        {/* META */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "20px", alignItems: "center" }}>
          {game.platform && (
            <span style={{ backgroundColor: "#1f2937", color: "#93c5fd", fontSize: "13px", padding: "4px 12px", borderRadius: "999px", border: "1px solid #3b82f6" }}>
              {game.platform.name}
            </span>
          )}
          {game.rating && game.rating > 0 && (
            <span style={{ backgroundColor: "#1f2937", color: "#4ade80", fontSize: "13px", padding: "4px 12px", borderRadius: "999px", border: "1px solid #22c55e" }}>
              Rating: {game.rating}
            </span>
          )}
          {game.release_date && (
            <span style={{ color: "#9ca3af", fontSize: "13px" }}>
              Released: {game.release_date}
            </span>
          )}
        </div>

        {/* GENRES */}
        {game.genres && game.genres.length > 0 && (
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
            {game.genres.map((g) => (
              <span
                key={g.id}
                style={{ backgroundColor: "#374151", color: "#d1d5db", fontSize: "12px", padding: "4px 12px", borderRadius: "999px" }}
              >
                {g.name}
              </span>
            ))}
          </div>
        )}

        {/* DESCRIPTION */}
        <div style={{ backgroundColor: "#1f2937", padding: "24px", borderRadius: "12px", marginBottom: "24px" }}>
          <h2 style={{ fontSize: "16px", fontWeight: "600", marginBottom: "12px", color: "#e5e7eb" }}>About</h2>
          <p style={{ color: "#d1d5db", lineHeight: "1.7", fontSize: "15px" }}>
            {game.description}
          </p>
          <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #374151", fontSize: "13px", color: "#6b7280" }}>
            <p>Added by: <span style={{ color: "#9ca3af" }}>{game.user?.name ?? "Unknown"}</span></p>
            <p style={{ marginTop: "4px" }}>Added on: <span style={{ color: "#9ca3af" }}>{new Date(game.created_at).toLocaleDateString()}</span></p>
          </div>
        </div>

        {/* OWNER ACTIONS */}
        {isOwner && (
          <div style={{ display: "flex", gap: "12px", marginBottom: "32px" }}>
            <button
              onClick={() => router.push(`/?edit=${game.id}`)}
              style={{ backgroundColor: "#2563eb", color: "white", padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "14px" }}
            >
              Edit Game
            </button>
            <button
              onClick={() => { if (confirm("Delete this game?")) deleteGame.mutate() }}
              style={{ backgroundColor: "#dc2626", color: "white", padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "14px" }}
            >
              Delete Game
            </button>
          </div>
        )}

        {/* REVIEWS */}
        <div style={{ backgroundColor: "#1f2937", padding: "24px", borderRadius: "12px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "20px" }}>Reviews</h2>

          {reviews.length === 0 && (
            <p style={{ color: "#6b7280", marginBottom: "24px" }}>No reviews yet. Be the first!</p>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "32px" }}>
            {reviews.map((review) => (
              <div
                key={review.id}
                style={{ backgroundColor: "#374151", padding: "16px", borderRadius: "10px" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontWeight: "600", fontSize: "14px" }}>{review.user?.name ?? "Unknown"}</span>
                  <span style={{ color: "#4ade80", fontSize: "13px" }}>Rating: {review.rating}/10</span>
                </div>
                <p style={{ color: "#d1d5db", fontSize: "14px", lineHeight: "1.6" }}>{review.comment}</p>
                <p style={{ color: "#6b7280", fontSize: "12px", marginTop: "8px" }}>
                  {new Date(review.created_at).toLocaleDateString()}
                </p>

                {currentUser?.id === review.user_id && (
                  <div style={{ display: "flex", gap: "12px", marginTop: "10px" }}>
                    <button
                      onClick={() => handleEditReview(review)}
                      style={{ fontSize: "12px", color: "#60a5fa", background: "none", border: "none", cursor: "pointer" }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => { if (confirm("Delete this review?")) deleteReview.mutate(review.id) }}
                      style={{ fontSize: "12px", color: "#f87171", background: "none", border: "none", cursor: "pointer" }}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* REVIEW FORM */}
          <div style={{ borderTop: "1px solid #374151", paddingTop: "24px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: "600", marginBottom: "16px" }}>
              {editingReviewId ? "Edit Review" : "Write a Review"}
            </h3>
            <textarea
              placeholder="Write your review..."
              value={reviewBody}
              onChange={(e) => setReviewBody(e.target.value)}
              style={{ width: "100%", backgroundColor: "#374151", border: "1px solid #4b5563", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px", minHeight: "100px", resize: "vertical", boxSizing: "border-box" }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginTop: "12px" }}>
              <label style={{ fontSize: "14px", color: "#9ca3af" }}>Rating:</label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                style={{ backgroundColor: "#374151", border: "1px solid #4b5563", borderRadius: "8px", padding: "8px 12px", color: "white", fontSize: "14px" }}
              >
                {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>

              <div style={{ display: "flex", gap: "8px", marginLeft: "auto" }}>
                {editingReviewId && (
                  <button
                    onClick={resetReviewForm}
                    style={{ backgroundColor: "#4b5563", color: "white", padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "14px" }}
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={() => editingReviewId ? updateReview.mutate() : createReview.mutate()}
                  disabled={!reviewBody.trim()}
                  style={{ backgroundColor: "#2563eb", color: "white", padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "14px", opacity: !reviewBody.trim() ? 0.5 : 1 }}
                >
                  {editingReviewId ? "Update Review" : "Submit Review"}
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}