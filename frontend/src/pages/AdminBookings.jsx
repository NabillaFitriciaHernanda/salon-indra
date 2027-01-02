
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminBookings.css";

function AdminBookings() {
  const navigate = useNavigate();
  const [daftarBooking, setDaftarBooking] = useState([]);
  const [loading, setLoading] = useState(true);
  const handleUbahStatus = async (id, statusBaru) => {
  const token = sessionStorage.getItem("adminToken");

  try {
    const response = await fetch(
      `http://localhost:5000/api/admin/bookings/${id}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status_booking: statusBaru
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Gagal mengubah status booking");
    }

    setDaftarBooking((bookingSebelumnya) =>
      bookingSebelumnya.map((booking) =>
        booking.id_booking === id
          ? { ...booking, status_booking: statusBaru }
          : booking
      )
    );

    alert("Status booking berhasil diperbarui.");
  } catch (error) {
    alert(error.message);
  }
};

  useEffect(() => {
    const token = sessionStorage.getItem("adminToken");

    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }

    fetch("http://localhost:5000/api/admin/bookings", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Gagal mengambil data booking");
        }
        return response.json();
      })
      .then((data) => setDaftarBooking(data))
      .catch((error) => {
        console.error("Gagal mengambil data booking:", error);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  return (
    <div className="admin-bookings-page">
      <header className="bookings-header">
        <div>
          <span className="bookings-eyebrow">INDR’A Hair STUDIO</span>
          <h1>Pengelolaan Booking</h1>
          <p>Kelola dan pantau seluruh jadwal kunjungan pelanggan.</p>
        </div>

        <button
          className="bookings-back-button"
          onClick={() => navigate("/admin/dashboard")}
        >
          ← Kembali ke Dashboard
        </button>
      </header>

      <section className="bookings-summary">
        <div className="bookings-summary-card">
          <span>Total Booking</span>
          <strong>{daftarBooking.length}</strong>
          <small>Seluruh permintaan booking</small>
        </div>

        <div className="bookings-summary-card">
          <span>Menunggu Konfirmasi</span>
          <strong>
            {daftarBooking.filter(
              (booking) =>
                booking.status_booking === "Menunggu Konfirmasi"
            ).length}
          </strong>
          <small>Booking yang perlu diperiksa</small>
        </div>
      </section>

      <section className="bookings-content">
        <div className="bookings-content-heading">
          <div>
            <h2>Daftar Booking Pelanggan</h2>
            <p>Informasi pemesanan layanan Salon INDR’A.</p>
          </div>
          <span className="bookings-count">
            {daftarBooking.length} Data
          </span>
        </div>

        {loading ? (
          <p className="bookings-message">Memuat data booking...</p>
        ) : daftarBooking.length > 0 ? (
          <div className="bookings-table-wrapper">
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Nama Pelanggan</th>
                  <th>WhatsApp</th>
                  <th>Layanan</th>
                  <th>Tanggal</th>
                  <th>Waktu</th>
                  <th>Kode Promo</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {daftarBooking.map((booking, index) => (
                  <tr key={booking.id_booking}>
                    <td>{index + 1}</td>
                    <td className="booking-customer">
                      {booking.nama_pelanggan}
                    </td>
                    <td>{booking.no_whatsapp}</td>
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
                    <td>
                      {String(booking.waktu_booking).slice(0, 5)}
                    </td>
                    <td>
                      {booking.kode_promo || "—"}
                    </td>
                    <td>
                        <select
                            className="booking-status-select"
                            value={booking.status_booking}
                            onChange={(e) =>
                            handleUbahStatus(booking.id_booking, e.target.value)
                            }
                        >
                            <option value="Menunggu Konfirmasi">
                                Menunggu Konfirmasi
                            </option>
                            <option value="Dikonfirmasi">
                                Dikonfirmasi
                            </option>
                            <option value="Ditolak">
                                Ditolak
                            </option>
                            <option value="Selesai">
                                Selesai
                            </option>
                            </select>
                        </td>
                        <td>
                        {booking.status_booking === "Selesai" && booking.token_ulasan && (
                          <button
                            className="booking-review-button"
                            onClick={() => {
                              const nomorWA = booking.no_whatsapp
                                .replace(/\D/g, "")
                                .replace(/^0/, "62");

                              const linkUlasan = `${window.location.origin}/ulasan/${booking.token_ulasan}`;

                              const pesan = `Halo, Kak ${booking.nama_pelanggan}! Terima kasih telah menggunakan layanan INDR’A Hair Studio. Kami ingin mendengar pengalaman Kakak. Silakan berikan ulasan melalui tautan berikut: ${linkUlasan}`;

                              window.open(
                                `https://wa.me/${nomorWA}?text=${encodeURIComponent(pesan)}`,
                                "_blank"
                              );
                            }}
                          >
                            Kirim Link Ulasan
                          </button>
                        )}
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="bookings-message">
            Belum ada data booking pelanggan.
          </p>
        )}
      </section>
    </div>
  );
}

export default AdminBookings;
