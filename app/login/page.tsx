"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ email: "", password: "", username: "", full_name: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const setField = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async () => {
    setError(""); setLoading(true);
    try {
      const res = mode === "login"
        ? await authApi.login({ email: form.email, password: form.password })
        : await authApi.register(form);
      localStorage.setItem("chat_token", res.access_token);
      localStorage.setItem("chat_user", JSON.stringify(res.user));
      router.push("/chat");
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif" }}>
      <div style={{ width: 380, background: "#111118", borderRadius: 16, border: "1px solid #1e1e2e", padding: 36 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, margin: "0 auto 14px" }}>💬</div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#f1f5f9" }}>Team Chat</h1>
          <p style={{ margin: "6px 0 0", fontSize: 14, color: "#64748b" }}>{mode === "login" ? "Sign in to your workspace" : "Create your account"}</p>
        </div>
        {mode === "register" && <>
          <input placeholder="Full name" value={form.full_name} onChange={setField("full_name")} style={inp} />
          <input placeholder="Username" value={form.username} onChange={setField("username")} style={inp} />
        </>}
        <input placeholder="Email" type="email" value={form.email} onChange={setField("email")} style={inp} />
        <input placeholder="Password" type="password" value={form.password} onChange={setField("password")} onKeyDown={(e) => e.key === "Enter" && handleSubmit()} style={inp} />
        {error && <div style={{ color: "#f87171", fontSize: 13, marginBottom: 14, padding: "8px 12px", background: "#1f1010", borderRadius: 8 }}>⚠️ {error}</div>}
        <button onClick={handleSubmit} disabled={loading} style={{ width: "100%", padding: "12px 0", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
          {loading ? "Please wait..." : mode === "login" ? "Sign In →" : "Create Account →"}
        </button>
        <div style={{ textAlign: "center", marginTop: 18, fontSize: 14, color: "#64748b" }}>
          {mode === "login" ? "No account? " : "Have account? "}
          <button onClick={() => setMode(mode === "login" ? "register" : "login")} style={{ background: "none", border: "none", color: "#818cf8", cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
            {mode === "login" ? "Sign up free" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
const inp: React.CSSProperties = { width: "100%", boxSizing: "border-box", marginBottom: 12, padding: "11px 14px", borderRadius: 10, border: "1px solid #2e2e3e", background: "#0a0a0f", color: "#f1f5f9", fontSize: 14, outline: "none" };
