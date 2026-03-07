"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import api from "@/lib/api"

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [passwordConfirmation, setPasswordConfirmation] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    try {
      setLoading(true)
      setError("")
      const res = await api.post("/register", {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      })
      localStorage.setItem("token", res.data.token)
      router.push("/")
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Registration failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#111827", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ backgroundColor: "#1f2937", padding: "40px", borderRadius: "16px", width: "100%", maxWidth: "400px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "white", marginBottom: "8px" }}>Create account</h1>
        <p style={{ color: "#9ca3af", fontSize: "14px", marginBottom: "32px" }}>Join the Game Discovery Platform</p>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={{ fontSize: "13px", color: "#9ca3af", display: "block", marginBottom: "6px" }}>Name</label>
            <input
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ width: "100%", backgroundColor: "#374151", border: "1px solid #4b5563", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label style={{ fontSize: "13px", color: "#9ca3af", display: "block", marginBottom: "6px" }}>Email</label>
            <input
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: "100%", backgroundColor: "#374151", border: "1px solid #4b5563", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label style={{ fontSize: "13px", color: "#9ca3af", display: "block", marginBottom: "6px" }}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: "100%", backgroundColor: "#374151", border: "1px solid #4b5563", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label style={{ fontSize: "13px", color: "#9ca3af", display: "block", marginBottom: "6px" }}>Confirm Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              style={{ width: "100%", backgroundColor: "#374151", border: "1px solid #4b5563", borderRadius: "8px", padding: "12px", color: "white", fontSize: "14px", boxSizing: "border-box" }}
            />
          </div>

          {error && (
            <p style={{ color: "#f87171", fontSize: "13px" }}>{error}</p>
          )}

          <button
            onClick={handleRegister}
            disabled={loading}
            style={{ backgroundColor: "#16a34a", color: "white", padding: "12px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "15px", fontWeight: "600", opacity: loading ? 0.5 : 1 }}
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p style={{ textAlign: "center", fontSize: "13px", color: "#9ca3af" }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "#60a5fa", textDecoration: "none" }}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}