import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { login: setAuth } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const [loading, setLoading] = useState(false)

  const set = (field) => (e) =>
    setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data } = await authApi.login(form)

      // ✅ tokens store करो
      localStorage.setItem("access_token", data.access)
      localStorage.setItem("refresh_token", data.refresh)

      // ✅ auth context update करो
      await setAuth(form.email, form.password)

      toast.success("Login successful")
      navigate("/")
    } catch (err) {
      const error = err.response?.data

      if (error) {
        if (error.detail) {
          toast.error(error.detail)
        } else {
          Object.entries(error).forEach(([k, v]) => {
            toast.error(`${k}: ${Array.isArray(v) ? v[0] : v}`)
          })
        }
      } else {
        toast.error("Invalid credentials")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <span className="text-ink-950 font-display font-bold text-sm">T</span>
          </div>
          <span className="font-display text-xl text-ink-100">TaskFlow</span>
        </div>

        <div className="mb-8">
          <h1 className="font-display text-3xl text-ink-100 mb-2">
            Welcome back
          </h1>
          <p className="text-ink-400 text-sm">
            Sign in to your workspace
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-ink-400 mb-1.5">
              Email
            </label>
            <input
              type="email"
              className="input"
              placeholder="you@example.com"
              value={form.email}
              onChange={set("email")}
              required
            />
          </div>

          <div>
            <label className="block text-sm text-ink-400 mb-1.5">
              Password
            </label>
            <input
              type="password"
              className="input"
              placeholder="Enter password"
              value={form.password}
              onChange={set("password")}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full justify-center py-2.5 mt-2"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-500">
          No account?{" "}
          <Link
            to="/signup"
            className="text-amber-400 hover:text-amber-300 transition-colors"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}