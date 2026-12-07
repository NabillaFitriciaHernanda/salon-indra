import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const handleLogout = () => {
  sessionStorage.removeItem("adminToken");
  sessionStorage.removeItem("adminData");

    navigate("/admin/login", { replace: true });
  };

  useEffect(() => {
  const token = sessionStorage.getItem("adminToken");

  if (!token) {
    navigate("/admin/login", { replace: true });
    return;
  }

  fetch("http://localhost:5000/api/admin/protected", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Token tidak valid");
      }
    })
    .catch(() => {
      sessionStorage.removeItem("adminToken");
      sessionStorage.removeItem("adminData");
      navigate("/admin/login", { replace: true });
    });
}, [navigate]);

  return (
    <div className="admin-dashboard">

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <h2>INDR’A</h2>
          <p>BEAUTY STUDIO</p>
        </div>

        <div className="admin-menu">
          <p className="admin-menu-label">MENU UTAMA</p>

          <a href="#dashboard" className="active">Dashboard</a>
          <a href="#booking">Booking</a>
          <a href="#layanan">Layanan</a>
          <a href="#promosi">Promosi</a>

          <p className="admin-menu-label">KONTEN WEBSITE</p>

          <a href="#galeri">Galeri</a>
          <a href="#artikel">Artikel</a>
          <a href="#faq">FAQ</a>
          <a href="#ulasan">Ulasan</a>

          <p className="admin-menu-label">LAINNYA</p>

          <a href="#laporan">Laporan</a>
        </div>
      </aside>

      {/* Konten utama */}
      <main className="admin-main">

        <header className="admin-topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Selamat datang di panel Admin Salon INDR’A.</p>
          </div>

          <div className="admin-profile">
            <span>Admin INDR’A</span>

            <button onClick={handleLogout} className="admin-logout">
              Logout
            </button>
          </div>
        </header>

        <section className="admin-welcome">
          <h2>Selamat Datang, Admin!</h2>
          <p>
            Kelola aktivitas dan informasi Salon INDR’A
            melalui halaman dashboard ini.
          </p>
        </section>

        <section className="admin-statistics">
          <div className="admin-stat-card">
            <p>Total Booking</p>
            <h3>0</h3>
          </div>

          <div className="admin-stat-card">
            <p>Menunggu Konfirmasi</p>
            <h3>0</h3>
          </div>

          <div className="admin-stat-card">
            <p>Total Layanan</p>
            <h3>0</h3>
          </div>

          <div className="admin-stat-card">
            <p>Promo Aktif</p>
            <h3>0</h3>
          </div>
        </section>

        <section className="admin-recent">
          <h2>Aktivitas Booking Terbaru</h2>
          <p>Data booking terbaru akan ditampilkan di sini.</p>
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
