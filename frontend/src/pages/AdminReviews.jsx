
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminReviews.css";

function AdminReviews() {
  const navigate = useNavigate();

  const [ulasan, setUlasan] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem("adminToken");

    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }

    const fetchUlasan = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/ulasan");

        if (!response.ok) {
          throw new Error("Gagal mengambil data ulasan");
        }

        const data = await response.json();
        setUlasan(data);
      } catch (error) {
        console.error("Gagal mengambil ulasan:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUlasan();
  }, [navigate]);

  const totalUlasan = ulasan.length;

  const rataRata =
    totalUlasan > 0
      ? (
          ulasan.reduce(
            (total, item) => total + Number(item.rating || 0),
            0
          ) / totalUlasan
        ).toFixed(1)
      : "0.0";

  const totalBintang = ulasan.reduce(
    (total, item) => total + Number(item.rating || 0),
    0
  );

  return (
    <div className="admin-reviews-page">

      <header className="reviews-header">
        <div>
          <span className="reviews-eyebrow">
            INDR’A Hair STUDIO
          </span>
          <h1>Pengelolaan Ulasan</h1>
          <p>Kelola dan pantau ulasan pelanggan INDR’A Hair Studio.</p>
        </div>

        <button
          className="reviews-back-button"
          onClick={() => navigate("/admin/dashboard")}
        >
          ← Kembali ke Dashboard
        </button>
      </header>

      <section className="reviews-summary">

        <div className="reviews-summary-card">
          <span>Total Ulasan</span>
          <strong>{totalUlasan}</strong>
          <small>Seluruh ulasan pelanggan</small>
        </div>

        <div className="reviews-summary-card">
          <span>Rata-rata Rating</span>
          <strong>{rataRata} / 5</strong>
          <small>Penilaian pelanggan</small>
        </div>

        <div className="reviews-summary-card">
          <span>Total Rating Bintang</span>
          <strong>{totalBintang}</strong>
          <small>Bintang dari seluruh ulasan</small>
        </div>

      </section>

      <section className="reviews-content">

        <div className="reviews-content-heading">
          <div>
            <h2>Daftar Ulasan Pelanggan</h2>
            <p>Informasi ulasan yang dikirim oleh pelanggan.</p>
          </div>

          <span className="reviews-count">
            {totalUlasan} Data
          </span>
        </div>

        {loading ? (
          <p className="reviews-message">
            Memuat data ulasan...
          </p>
        ) : ulasan.length > 0 ? (
          <div className="reviews-table-wrapper">
            <table className="reviews-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Nama Pelanggan</th>
                  <th>Rating</th>
                  <th>Komentar</th>
                  <th>Tanggal</th>
                </tr>
              </thead>

              <tbody>
                {ulasan.map((item, index) => (
                  <tr key={item.id_ulasan}>
                    <td>{index + 1}</td>

                    <td className="review-customer">
                      {item.nama_pengulas}
                    </td>

                    <td className="review-rating">
                      {"★".repeat(Number(item.rating) || 0)}
                      {"☆".repeat(5 - (Number(item.rating) || 0))}
                    </td>

                    <td className="review-comment">
                      {item.komentar}
                    </td>

                    <td className="review-date">
                      {item.tanggal_ulasan
                        ? new Date(item.tanggal_ulasan).toLocaleDateString(
                            "id-ID",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              timeZone: "UTC"
                            }
                          )
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="reviews-message">
            Belum ada data ulasan pelanggan.
          </p>
        )}

      </section>

    </div>
  );
}

export default AdminReviews;
