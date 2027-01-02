import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const [statistik, setStatistik] = useState({
    totalBooking: 0,
    bookingPending: 0,
    totalLayanan: 0,
    promoAktif: 0
  });
  const [bookingTerbaru, setBookingTerbaru] = useState([]);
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

useEffect(() => {
  const token = sessionStorage.getItem("adminToken");

  if (!token) return;

  fetch("http://localhost:5000/api/admin/bookings", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Gagal mengambil booking terbaru");
      }

      return response.json();
    })
    .then((data) => {
      setBookingTerbaru(data);
    })
    .catch((error) => {
      console.error("Gagal mengambil booking terbaru:", error);
    });
}, []);

useEffect(() => {
  const token = sessionStorage.getItem("adminToken");

  if (!token) return;

  fetch("http://localhost:5000/api/admin/dashboard-stats", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Gagal mengambil statistik dashboard");
      }

      return response.json();
    })
    .then((data) => {
      setStatistik(data);
    })
    .catch((error) => {
      console.error("Gagal mengambil statistik:", error);
    });
}, []);

  return (
    <div className="admin-dashboard">

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <h2>INDR’A</h2>
          <p>Hair STUDIO</p>
        </div>

        <div className="admin-menu">
          <p className="admin-menu-label">MENU UTAMA</p>

          <a href="#dashboard" className="active">Dashboard</a>
          <Link to="/admin/bookings">Booking</Link>
          <Link to="/admin/layanan">Layanan</Link>
          <Link to="/admin/promosi">Promosi</Link>

          <p className="admin-menu-label">KONTEN WEBSITE</p>

          <Link to="/admin/galeri">Galeri</Link>
          <Link to="/admin/artikel">Artikel</Link>
          <Link to="/admin/faq">FAQ</Link>
          <Link to="/admin/ulasan">Ulasan</Link>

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
            <h3>{statistik.totalBooking}</h3>
          </div>

          <div className="admin-stat-card">
            <p>Menunggu Konfirmasi</p>
            <h3>{statistik.bookingPending}</h3>
          </div>

          <div className="admin-stat-card">
            <p>Total Layanan</p>
            <h3>{statistik.totalLayanan}</h3>
          </div>

          <div className="admin-stat-card">
            <p>Promo Aktif</p>
            <h3>{statistik.promoAktif}</h3>
          </div>
        </section>

        <section className="admin-recent">
        <h2>Aktivitas Booking Terbaru</h2>

        {bookingTerbaru.length > 0 ? (
          <div className="admin-recent-table-wrapper">
            <table className="admin-recent-table">
              <thead>
                <tr>
                  <th>Nama Pelanggan</th>
                  <th>Layanan</th>
                  <th>Tanggal</th>
                  <th>Waktu</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {bookingTerbaru.map((booking) => (
                  <tr key={booking.id_booking}>
                    <td>{booking.nama_pelanggan}</td>
                    <td>{booking.nama_layanan}</td>
                    <td>
                      {new Date(booking.tanggal_booking).toLocaleDateString(
                        "id-ID",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          timeZone: "UTC"
                        }
                      )}
                    </td>
                    <td>{String(booking.waktu_booking).slice(0, 5)}</td>
                    <td>
                      <span className="admin-status">
                        {booking.status_booking}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>Belum ada data booking.</p>
        )}
      </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
