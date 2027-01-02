
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./ReviewForm.css";

function ReviewForm() {
  const { token } = useParams();

  const [booking, setBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState("");
  const [loading, setLoading] = useState(true);
  const [pesan, setPesan] = useState("");
  const [berhasil, setBerhasil] = useState(false);

  useEffect(() => {
    const cekBooking = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/ulasan/${token}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Tautan ulasan tidak valid.");
        }

        setBooking(data);
      } catch (error) {
        setPesan(error.message);
      } finally {
        setLoading(false);
      }
    };

    cekBooking();
  }, [token]);

  const handleKirimUlasan = async (e) => {
    e.preventDefault();
    setPesan("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/ulasan/${token}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            rating,
            komentar
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengirim ulasan.");
      }

      setBerhasil(true);
      setPesan(data.message);
    } catch (error) {
      setPesan(error.message);
    }
  };

  if (loading) {
    return <p>Memuat formulir ulasan...</p>;
  }

  if (!booking) {
    return <p>{pesan}</p>;
  }

  if (berhasil) {
    return (
      <div className="review-form-page">
        <h1>Terima Kasih!</h1>
        <p>{pesan}</p>
      </div>
    );
  }

  return (
    <div className="review-form-page">
      <h1>Bagikan Pengalaman Anda</h1>
      <p>Halo, {booking.nama_pelanggan}!</p>
      <p>Terima kasih telah menggunakan layanan INDR’A Hair Studio.</p>

      <form onSubmit={handleKirimUlasan}>
        <label>Rating Pelayanan</label>

        <div>
          {[1, 2, 3, 4, 5].map((bintang) => (
            <button
              key={bintang}
              type="button"
              onClick={() => setRating(bintang)}
              style={{
                border: "none",
                background: "none",
                color: bintang <= rating ? "#B89559" : "#CCC",
                fontSize: "30px",
                cursor: "pointer"
              }}
            >
              ★
            </button>
          ))}
        </div>

        <label htmlFor="komentar">Komentar Anda</label>

        <textarea
          id="komentar"
          value={komentar}
          onChange={(e) => setKomentar(e.target.value)}
          placeholder="Ceritakan pengalaman Anda..."
          required
          rows="5"
        />

        <button type="submit">
          Kirim Ulasan
        </button>
      </form>

      {pesan && <p>{pesan}</p>}
    </div>
  );
}

export default ReviewForm;
