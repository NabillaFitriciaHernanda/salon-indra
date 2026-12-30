
import { useState, useEffect, useRef } from "react";
import "./Booking.css";

function Booking() {
  const [booking, setBooking] = useState({
    nama: "",
    whatsapp: "",
    layanan: "",
    tanggal: "",
    waktu: "",
    kodePromo: "",
  });

  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);
  const pesanRef = useRef(null);

  useEffect(() => {
    if (pesan) {
      pesanRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [pesan]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setPesan("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(booking),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setPesan(result.message);

      setBooking({
        nama: "",
        whatsapp: "",
        layanan: "",
        tanggal: "",
        waktu: "",
        kodePromo: "",
      });
    } catch (error) {
      setPesan(error.message || "Terjadi kesalahan saat mengajukan booking.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="booking-page">
      <a href="/" className="booking-back">
        ← KEMBALI KE BERANDA
      </a>

      <div className="booking-layout">
        
<section className="booking-info">
  <div className="booking-info-content">
    <div className="booking-brand">
      <img src="/iconsalon.png" alt="Logo INDR’A" />
      <span>INDR’A BEAUTY STUDIO</span>
    </div>

    <span className="section-label">WELCOME TO INDR’A</span>

    <h1>
      Your Beauty,
      <br />
      <span>Your Moment.</span>
    </h1>

    <p className="booking-description">
      Luangkan waktu untuk merawat dan memanjakan rambutmu.
      Nikmati pengalaman perawatan rambut profesional
      bersama INDR’A Beauty Studio.
    </p>

    <div className="booking-info-divider"></div>

    <div className="booking-detail">
      <span className="booking-detail-icon">◷</span>
      <div>
        <h3>Jam Operasional</h3>
        <p>Senin–Minggu, 10.00–20.00 WIB</p>
        <p>Selasa: Tutup</p>
      </div>
    </div>

    <div className="booking-detail">
      <span className="booking-detail-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      </span>
      <div>
        <h3>Alamat Salon</h3>
        <p>Jl. Kpg Nias V no 62, Padang</p>
        <p>Sumatera Barat</p>
      </div>
    </div>

    <div className="booking-detail">
      <span className="booking-detail-icon">☎</span>
      <div>
        <h3>Hubungi Kami</h3>
        <p>+62 812-2217-7509</p>
      </div>
    </div>

    <p className="booking-info-note">
      Your Hair, Our Care.
    </p>
  </div>
</section>


        <section className="booking-form-section">
          <div className="booking-form-heading">
            <span className="section-label">RESERVASI ONLINE</span>
            <h2>Formulir Booking</h2>
            <p>Lengkapi informasi berikut untuk mengajukan jadwal perawatan.</p>
          </div>

          <form className="booking-form" onSubmit={handleSubmit}>
            {pesan && (
              <div
                ref={pesanRef}
                className={`booking-message ${
                  pesan.toLowerCase().includes("berhasil") ? "success" : "error"
                }`}
              >
                {pesan}
              </div>
            )}

            <div className="form-group">
              <label>Nama Lengkap</label>
              <input
                type="text"
                placeholder="Masukkan nama lengkap"
                value={booking.nama}
                onChange={(e) =>
                  setBooking({ ...booking, nama: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Nomor WhatsApp</label>
              <input
                type="tel"
                placeholder="Contoh: 081222177509"
                pattern="08[0-9]{8,11}"
                title="Masukkan nomor WhatsApp yang diawali 08 dan terdiri dari 10–13 digit."
                value={booking.whatsapp}
                onChange={(e) =>
                  setBooking({ ...booking, whatsapp: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Pilih Layanan</label>
              <select
                value={booking.layanan}
                onChange={(e) =>
                  setBooking({ ...booking, layanan: e.target.value })
                }
                required
              >
                <option value="" disabled>
                  Pilih layanan perawatan
                </option>
                <option>Gunting Pria</option>
                <option>Gunting Wanita</option>
                <option>Cuci Blow</option>
                <option>Creambath</option>
                <option>Masker Rambut</option>
                <option>Keratin Treatment</option>
                <option>Smoothing</option>
                <option>Cat Rambut Pria</option>
                <option>Cat Rambut Wanita</option>
                <option>Highlight</option>
                <option>Balayage</option>
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Tanggal Booking</label>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={booking.tanggal}
                  required
                  onChange={(e) => {
                    const selectedDate = new Date(e.target.value + "T00:00:00");

                    if (selectedDate.getDay() === 2) {
                      e.target.setCustomValidity(
                        "Maaf, salon tutup setiap hari Selasa. Silakan pilih tanggal lain."
                      );
                    } else {
                      e.target.setCustomValidity("");
                    }

                    setBooking({ ...booking, tanggal: e.target.value });
                    e.target.reportValidity();
                  }}
                />
              </div>

              <div className="form-group">
                <label>Waktu Booking</label>
                <input
                  type="time"
                  value={booking.waktu}
                  required
                  onChange={(e) => {
                    setBooking({ ...booking, waktu: e.target.value });
                  }}
                  onBlur={(e) => {
                    const selectedTime = e.target.value;

                    if (!selectedTime) return;

                    if (selectedTime < "10:00" || selectedTime > "20:00") {
                      e.target.setCustomValidity(
                        "Maaf, jam booking hanya tersedia pukul 10.00–20.00. Silakan pilih waktu lain."
                      );
                      e.target.reportValidity();
                    } else {
                      e.target.setCustomValidity("");
                    }
                  }}
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                Kode Promo <span>(Opsional)</span>
              </label>
              <input
                type="text"
                placeholder="Masukkan kode promo jika ada"
                value={booking.kodePromo}
                onChange={(e) =>
                  setBooking({ ...booking, kodePromo: e.target.value })
                }
              />
            </div>

            <button
              type="submit"
              className="booking-submit"
              disabled={loading}
            >
              {loading ? "MENGIRIM..." : "AJUKAN BOOKING ↗"}
            </button>

            <p className="booking-note">
              Jadwal booking akan diperiksa dan dikonfirmasi oleh admin.
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}

export default Booking;
