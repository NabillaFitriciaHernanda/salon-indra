import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setPesan("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username, password }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      sessionStorage.setItem("adminToken", result.token);
      sessionStorage.setItem(
        "adminData",
        JSON.stringify(result.admin)
      );

      navigate("/admin/dashboard");
    } catch (error) {
      setPesan(error.message || "Terjadi kesalahan saat login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <h1>INDR’A</h1>
        <p className="admin-login-subtitle">BEAUTY STUDIO</p>

        <h2>Admin Login</h2>
        <p className="admin-login-description">
          Silakan masuk untuk mengelola Salon INDR’A.
        </p>

        {pesan && (
          <div className={`admin-login-message ${
            pesan.includes("berhasil") ? "success" : "error"
          }`}>
            {pesan}
          </div>
        )}

        <form onSubmit={handleLogin} autoComplete="off">
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Masukkan username"
            autoComplete="off"
            required
          />

          <label>Password</label>
          <div className="admin-password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              autoComplete="new-password"
              required
            />

           <button
              type="button"
              className="admin-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            >
  {showPassword ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9 7-.2 1.1-1 2.4-2.2 3.5" />
      <path d="M6.6 6.6C4.1 8 2.5 10.5 3 12c.5 2.5 4 7 9 7 1.1 0 2.1-.2 3-.6" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )}
</button>
        </div>

          <button type="submit" disabled={loading}>
            {loading ? "MEMPROSES..." : "LOGIN"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;
