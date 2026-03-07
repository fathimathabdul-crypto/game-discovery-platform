"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import api from "@/lib/api"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    try {
      setLoading(true)
      setError("")
      const res = await api.post("/login", { email, password })
      localStorage.setItem("token", res.data.token)
      router.push("/")
    } catch {
      setError("Invalid credentials")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#111827", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ backgroundColor: "#1f2937", padding: "40px", borderRadius: "16px", width: "100%", maxWidth: "400px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "white", marginBottom: "8px" }}>Welcome back</h1>
        <p style={{ color: "#9ca3af", fontSize: "14px", marginBottom: "32px" }}>Sign in to your account</p>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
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

          {error && (
            <p style={{ color: "#f87171", fontSize: "13px" }}>{error}</p>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            style={{ backgroundColor: "#2563eb", color: "white", padding: "12px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "15px", fontWeight: "600", opacity: loading ? 0.5 : 1 }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <p style={{ textAlign: "center", fontSize: "13px", color: "#9ca3af" }}>
            Don't have an account?{" "}
            <Link href="/register" style={{ color: "#60a5fa", textDecoration: "none" }}>
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}