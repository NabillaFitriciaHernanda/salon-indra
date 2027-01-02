import { useState, useEffect } from "react";
import "./App.css";

const slides = [
  {
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1800",
    slogan: "BEAUTY STARTS WITH YOU.",
    meaning: "Nikmati perawatan rambut profesional bersama hairstylist berpengalaman."
  },
  {
    image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1800",
    slogan: "YOUR STYLE, YOUR STORY.",
    meaning: "Temukan gaya rambut yang mencerminkan kepribadianmu."
  },
  {
    image: "https://images.unsplash.com/photo-1761839256791-6a93f89fb8b0?w=1800",
    slogan: "A MOMENT FOR YOURSELF.",
    meaning: "Luangkan waktu untuk merawat dan memanjakan dirimu."
  }
];

const serviceCategories = [
  {
    name: "Potong Rambut",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800",
    description: "Layanan potong rambut untuk pria dan wanita sesuai gaya yang diinginkan.",
    items: [
      { name: "Gunting Rambut Pria", price: "Rp60.000" },
      { name: "Gunting Rambut Wanita", price: "Rp85.000" }
    ]
  },
  {
    name: "Pewarnaan Rambut",
    image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800",
    description: "Pilihan pewarnaan rambut untuk memperbarui penampilan.",
    items: [
      { name: "Cat Rambut Pria", price: "Mulai Rp200.000" },
      { name: "Cat Rambut Wanita", price: "Mulai Rp400.000" },
      { name: "Highlight", price: "Hubungi salon" },
      { name: "Balayage", price: "Hubungi salon" }
    ]
  },
  {
    name: "Perawatan Rambut",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800",
    description: "Perawatan untuk membantu menjaga dan merawat kesehatan rambut.",
    items: [
      { name: "Cuci Blow", price: "Rp70.000" },
      { name: "Creambath", price: "Rp130.000" },
      { name: "Hairmask", price: "Rp150.000" },
      { name: "Keratin Treatment", price: "Mulai Rp300.000" },
      { name: "Smoothing", price: "Mulai Rp300.000" }
    ]
  }
]

function App() {

 // Kembali ke Beranda setiap kali halaman di-refresh
  useEffect(() => {
    window.history.scrollRestoration = "manual";
    window.history.replaceState(null, "", window.location.pathname);
    window.scrollTo(0, 0);
  }, []);

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [showAllGallery, setShowAllGallery] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [services, setServices] = useState([]);
  const [artikel, setArtikel] = useState([]);
  const [promosi, setPromosi] = useState([]);
  const [ulasan, setUlasan] = useState([]);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [activeMenu, setActiveMenu] = useState("beranda");
  const [faq, setFaq] = useState([]);
  const [showAllArtikel, setShowAllArtikel] = useState(false);
  const [selectedArtikel, setSelectedArtikel] = useState(null);

  useEffect(() => {
  const fetchServices = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/layanan");

      if (!response.ok) {
        throw new Error("Gagal mengambil data layanan");
      }

      const data = await response.json();
      setServices(data);
    } catch (error) {
      console.error("Gagal mengambil layanan:", error);
    }
  };

  fetchServices();
}, []);

useEffect(() => {
  const fetchPromosi = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/promosi");

      if (!response.ok) {
        throw new Error("Gagal mengambil data promosi");
      }

      const data = await response.json();
      setPromosi(data);
    } catch (error) {
      console.error("Gagal mengambil promosi:", error);
    }
  };

  fetchPromosi();
}, []);

useEffect(() => {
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
    }
  };

  fetchUlasan();
}, []);

useEffect(() => {
  const fetchGaleri = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/galeri");

      if (!response.ok) {
        throw new Error("Gagal mengambil data galeri");
      }

      const data = await response.json();

      setGalleryPhotos(
        data.map((item) => ({
          image: `http://localhost:5000${item.url_gambar}`,
          title: item.judul,
          category: "GALERI INDR’A",
          description: item.deskripsi
        }))
      );
    } catch (error) {
      console.error("Gagal mengambil galeri:", error);
    }
  };

  fetchGaleri();
}, []);

useEffect(() => {
  const fetchFAQ = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/faq");

      if (!response.ok) {
        throw new Error("Gagal mengambil data FAQ");
      }

      const data = await response.json();
      setFaq(data);
    } catch (error) {
      console.error("Gagal mengambil FAQ:", error);
    }
  };

  fetchFAQ();
}, []);

useEffect(() => {
  const fetchArtikel = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/artikel");

      if (!response.ok) {
        throw new Error("Gagal mengambil data artikel");
      }

      const data = await response.json();
      setArtikel(data.filter((item) => item.status === "Terbit"));
    } catch (error) {
      console.error("Gagal mengambil artikel:", error);
    }
  };

  fetchArtikel();
}, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const slide = slides[activeSlide];

  const getServiceItems = (categoryName) => {
  const serviceNames = {
    "Potong Rambut": [
      "Gunting Pria",
      "Gunting Wanita"
    ],
    "Pewarnaan Rambut": [
      "Cat Rambut Pria",
      "Cat Rambut Wanita",
      "Highlight",
      "Balayage"
    ],
    "Perawatan Rambut": [
      "Cuci Blow",
      "Creambath",
      "Masker Rambut",
      "Keratin Treatment",
      "Smoothing"
    ]
  };

  return services.filter((service) =>
    serviceNames[categoryName]?.includes(service.nama_layanan)
  );
};

return (
  <div className="website">
 
<header className="navbar">
  <a href="#beranda" className="logo">
    <img
      src="/iconsalon.png"
      alt="Logo INDR’A Hair Studio"
      className="logo-icon"
    />

    <span className="logo-text">
      <strong>INDR’A</strong>
      <small>HAIR STUDIO</small>
    </span>
  </a>

<nav className="nav-menu">
  <a href="#beranda" className={activeMenu === "beranda" ? "active" : ""} onClick={() => setActiveMenu("beranda")}>Beranda</a>
  <a href="#tentang" className={activeMenu === "tentang" ? "active" : ""} onClick={() => setActiveMenu("tentang")}>Tentang</a>
  <a href="#layanan" className={activeMenu === "layanan" ? "active" : ""} onClick={() => setActiveMenu("layanan")}>Layanan</a>
  <a href="#harga" className={activeMenu === "harga" ? "active" : ""} onClick={() => setActiveMenu("harga")}>Harga</a>
  <a href="#promo" className={activeMenu === "promo" ? "active" : ""} onClick={() => setActiveMenu("promo")}>Promo</a>
  <a href="#galeri" className={activeMenu === "galeri" ? "active" : ""} onClick={() => setActiveMenu("galeri")}>Galeri</a>
  <a href="#testimoni" className={activeMenu === "testimoni" ? "active" : ""} onClick={() => setActiveMenu("testimoni")}>Testimoni</a>
  <a href="#faq" className={activeMenu === "faq" ? "active" : ""} onClick={() => setActiveMenu("faq")}>FAQ</a>
  <a href="#artikel" className={activeMenu === "artikel" ? "active" : ""} onClick={() => setActiveMenu("artikel")}>Artikel</a>
</nav>

  <a href="/booking" className="nav-button">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2"
        stroke="currentColor" strokeWidth="1.8"/>
      <path d="M7 3V7M17 3V7M3 10H21"
        stroke="currentColor" strokeWidth="1.8"/>
    </svg>
    Booking Sekarang
    <span>↗</span>
  </a>
</header>
     
<section className="hero" id="beranda">
  <img
    key={slide.image}
    src={slide.image}
    alt="Model dan gaya rambut"
    className="hero-background"
  />

  <div className="hero-overlay"></div>

  <div className="hero-content">
  <span className="hero-label">SALON INDR’A · PADANG</span>

  <h1>BEAUTY STARTS<br />WITH YOU.</h1>

  <h2 className="hero-subtitle">
    Keindahan dimulai dari dirimu.
  </h2>

  <p>
    Perawatan rambut profesional dengan hasil maksimal,
    ditangani oleh hair stylist berpengalaman.
  </p>

  <div className="hero-actions">
    <a href="/booking" className="hero-button">
      Booking Sekarang ↗
    </a>

    <a href="#layanan" className="hero-secondary">
      Lihat Layanan
    </a>
  </div>
</div>

<div className="hero-info">
  <div className="hero-info-item">
    <span>◷</span>
    <div>
      <strong>10.00 – 20.00</strong>
      <small>Jam Operasional</small>
    </div>
  </div>

  <div className="hero-info-item">
    <span>▢</span>
    <div>
      <strong>Tutup Setiap</strong>
      <small>Selasa</small>
    </div>
  </div>

  <div className="hero-info-item">
    <span>⌖</span>
    <div>
      <strong>Padang</strong>
      <small>Sumatera Barat</small>
    </div>
  </div>
</div>

  <div className="slider-controls">
    <button
      onClick={() =>
        setActiveSlide((activeSlide - 1 + slides.length) % slides.length)
      }
      aria-label="Foto sebelumnya"
    >
      ←
    </button>

    <div className="slider-dots">
      {slides.map((item, index) => (
        <button
          key={index}
          className={activeSlide === index ? "active" : ""}
          onClick={() => setActiveSlide(index)}
          aria-label={`Foto ${index + 1}`}
        />
      ))}
    </div>

    <button
      onClick={() =>
        setActiveSlide((activeSlide + 1) % slides.length)
      }
      aria-label="Foto berikutnya"
    >
      →
    </button>
  </div>

  <span className="hero-count">
    0{activeSlide + 1} / 0{slides.length}
  </span>
</section>


      
{/* ===== KEUNGGULAN SALON ===== */}
<section className="salon-benefits">
  <div className="benefit-item">
    <span>01</span>
    <h3>Hair Care</h3>
    <p>Perawatan rambut untuk menjaga keindahan dan kesehatannya.</p>
  </div>

  <div className="benefit-item">
    <span>02</span>
    <h3>Style & Hair</h3>
    <p>Pilihan gaya rambut yang mendukung penampilanmu.</p>
  </div>

  <div className="benefit-item">
    <span>03</span>
    <h3>Comfortable Space</h3>
    <p>Ruang untuk menikmati waktu perawatan dengan nyaman.</p>
  </div>

  <div className="benefit-item">
    <span>04</span>
    <h3>Easy Booking</h3>
    <p>Pesan jadwal perawatan dengan mudah melalui website.</p>
  </div>
</section>



<section className="about" id="tentang">
  <div className="about-image">
    <img
      src="https://images.unsplash.com/photo-1600948836101-f9ffda59d250?w=1000"
      alt="Interior INDR’A Hair Studio"
    />
  </div>

  <div className="about-text">
    <span className="section-label">TENTANG KAMI</span>
    <h2>INDR’A Hair Studio</h2>
    <p>
      Salon profesional di Padang yang menghadirkan berbagai
      layanan perawatan rambut dengan kualitas terbaik,
      didukung oleh stylist berpengalaman untuk membantu kamu
      tampil lebih percaya diri.
    </p>
    <a href="#layanan">Selengkapnya ↗</a>
  </div>
</section>


<section className="services-pricelist">
      <section className="services" id="layanan">

<div className="pricelist-intro">
  <span className="section-label">LAYANAN INDR’A</span>
  <h2>Layanan<br />Kami</h2>
  <p>
    Temukan berbagai pilihan layanan perawatan
    rambut di INDR’A Hair Studio.
  </p>
</div>

<div className="service-grid">
  {serviceCategories.map((service, index) => (
    <button
      type="button"
      className="service-card"
      key={service.name}
      onClick={() => setSelectedService(service)}
    >
      <div className="service-image">
        <img src={service.image} alt={service.name} />
        <span>0{index + 1}</span>
      </div>

      <h3>{service.name}</h3>
      <span className="service-card-hint">
        LIHAT DETAIL ↗
      </span>
    </button>
  ))}
</div>
</section>
      
<section className="pricelist" id="harga">
  <div className="pricelist-intro">
    <span className="section-label">DAFTAR HARGA</span>
    <h2>Daftar Harga<br />Layanan</h2>
    <p>
      Cek berbagai pilihan layanan perawatan
      rambut di INDR’A Hair Studio.
    </p>
    <a href="/booking" className="pricelist-button">
      Booking Sekarang ↗
    </a>
  </div>

  
<div className="price-list">
  {services.map((service) => {
    const harga = service.harga
      ? Number(service.harga).toLocaleString("id-ID")
      : null;

    const hargaMulai = [
      "Keratin Treatment",
      "Smoothing",
      "Cat Rambut Pria",
      "Cat Rambut Wanita"
    ];

    const ikonLayanan = {
      "Gunting Pria": "✂",
      "Gunting Wanita": "✂",
      "Cuci Blow": "♨",
      "Masker Rambut": "✧",
      "Keratin Treatment": "❋",
      "Smoothing": "〰",
      "Cat Rambut Pria": "◈",
      "Cat Rambut Wanita": "◈",
      "Highlight": "✦",
      "Balayage": "✧"
    };

    return (
      <div className="price-item" key={service.id_layanan}>
        <span className="price-service">
          <span className="price-icon">
            {ikonLayanan[service.nama_layanan] || "✧"}
          </span>
          {service.nama_layanan}
        </span>

        <strong>
          {harga
            ? `${hargaMulai.includes(service.nama_layanan) ? "Mulai " : ""}Rp${harga}`
            : "Hubungi salon"}
        </strong>
      </div>
    );
  })}
</div>  
</section>
</section>

{/* ===== POPUP DETAIL LAYANAN ===== */}
{selectedService && (
  <div
    className="service-modal-overlay"
    onClick={() => setSelectedService(null)}
  >
    <div
      className="service-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="modal-close"
        onClick={() => setSelectedService(null)}
        aria-label="Tutup detail layanan"
      >
        ×
      </button>

      <img
        src={selectedService.image}
        alt={selectedService.name}
        className="modal-image"
      />

      <div className="modal-content">
        <span className="section-label">DETAIL LAYANAN</span>

        <h2>{selectedService.name}</h2>

        <p>{selectedService.description}</p>

        <h3>Pilihan Layanan & Harga</h3>

        <div className="modal-price-list">
          {getServiceItems(selectedService.name).map((item) => {
            const harga = item.harga
              ? Number(item.harga).toLocaleString("id-ID")
              : null;

            const hargaMulai = [
              "Keratin Treatment",
              "Smoothing",
              "Cat Rambut Pria",
              "Cat Rambut Wanita"
            ];

            return (
              <div className="modal-price-item" key={item.id_layanan}>
                <span>{item.nama_layanan}</span>
                <strong>
                  {harga
                    ? `${hargaMulai.includes(item.nama_layanan) ? "Mulai " : ""}Rp${harga}`
                    : "Hubungi salon"}
                </strong>
              </div>
            );
          })}
        </div>

        <a
          href="/booking"
          className="modal-booking-button"
          onClick={() => setSelectedService(null)}
        >
          BOOKING SEKARANG ↗
        </a>
      </div>
    </div>
  </div>
)}


{/* ===== PROMO ===== */}
<section className="promo-section" id="promo">
  <div className="promo-content">
    <span className="promo-label">
      SPECIAL OFFER · INDR’A HAIR STUDIO
    </span>

    <h2>
      Special Offers
      <br />
      <span>Just For You.</span>
    </h2>

    {promosi.length > 0 ? (
      promosi.map((item) => (
        <div className="promo-item" key={item.id_promosi}>
          <h3>{item.judul}</h3>
          <p>{item.deskripsi}</p>
          <p>
            Kode Promo: <strong>{item.kode_promo}</strong>
          </p>
          <p>
            Periode:{" "}
            {new Date(item.tanggal_mulai).toLocaleDateString("id-ID", {
              timeZone: "Asia/Jakarta",
            })}
            {" – "}
            {new Date(item.tanggal_selesai).toLocaleDateString("id-ID", {
              timeZone: "Asia/Jakarta",
            })}
          </p>
        </div>
      ))
    ) : (
      <p>
        Saat ini belum ada penawaran spesial.
        Nantikan promo menarik dari INDR’A Hair Studio.
      </p>
    )}

    <a
      href="https://wa.me/6281222177509"
      target="_blank"
      rel="noreferrer"
      className="promo-button"
    >
      TANYAKAN PROMO ↗
    </a>

    <div className="promo-footer">
      INDR’A · Hair & CARE
    </div>
  </div>
</section>


{/* ===== GALERI & TESTIMONI ===== */}
<section className="gallery-testimonial">
  {/* GALERI */}
  <div className="gallery-panel" id="galeri">
    <div className="mini-section-heading">
      <div>
        <h2>Galeri INDR’A</h2>
        <p>Lihat hasil perawatan rambut dari pelanggan kami.</p>
      </div>
      <button
        type="button"
        className="gallery-more"
        onClick={() => setShowAllGallery(!showAllGallery)}
      >
        <span>{showAllGallery ? "Tutup Galeri" : "Lihat Galeri"}</span>
        <span>↗</span>
      </button>
    </div>

   <div className="gallery-mini-grid">
      {galleryPhotos.length > 0 ? (
        galleryPhotos.slice(0, 4).map((photo, index) => (
          <button
            type="button"
            className="gallery-mini-card"
            key={index}
            onClick={() => setSelectedPhoto(photo)}
          >
            <img src={photo.image} alt={photo.title} />
          </button>
        ))
      ) : (
        <p>Belum ada foto galeri.</p>
      )}
    </div>
  </div>

 {/* GALERI LENGKAP MODAL */}
{showAllGallery && (
  <div
    className="gallery-full-overlay"
    onClick={() => setShowAllGallery(false)}
  >
    <div
      className="gallery-full-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="gallery-full-header">
        <div>
          <h2>Galeri INDR’A</h2>
          <p>Lihat hasil perawatan rambut dari pelanggan kami.</p>
        </div>

        <button
          type="button"
          className="gallery-full-close"
          onClick={() => setShowAllGallery(false)}
          aria-label="Tutup galeri"
        >
          ×
        </button>
      </div>

      {galleryPhotos.length > 0 ? (
        <div className="gallery-category">
          <h3>Koleksi Foto INDR’A</h3>

          <div className="gallery-full-grid">
            {galleryPhotos.map((photo, index) => (
              <button
                type="button"
                className="gallery-full-card"
                key={index}
                onClick={() => setSelectedPhoto(photo)}
              >
                <img src={photo.image} alt={photo.title} />
                <span>{photo.title}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p>Belum ada foto galeri.</p>
      )}
    </div>
  </div>
)}

{/* POPUP SEMUA ULASAN */}
{showAllReviews && (
  <div
    className="reviews-full-overlay"
    onClick={() => setShowAllReviews(false)}
  >
    <div
      className="reviews-full-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="reviews-full-header">
        <div>
          <h2>Semua Ulasan Pelanggan</h2>
          <p>Terima kasih telah mempercayai INDR’A Hair Studio.</p>
        </div>

        <button
          type="button"
          onClick={() => setShowAllReviews(false)}
        >
          ×
        </button>
      </div>

      <div className="reviews-full-list">
        {ulasan.map((item) => (
          <div className="reviews-full-card" key={item.id_ulasan}>
            <div className="testimonial-rating">
              {"★".repeat(Number(item.rating) || 0)}
              {"☆".repeat(5 - (Number(item.rating) || 0))}
            </div>

            <p className="testimonial-comment">
              "{item.komentar}"
            </p>

            <h4>{item.nama_pengulas}</h4>

            <span>
              {item.tanggal_ulasan
                ? new Date(item.tanggal_ulasan).toLocaleDateString(
                    "id-ID",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC"
                    }
                  )
                : "-"}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
)}

  {/* TESTIMONI */}
<div className="testimonial-panel" id="testimoni">
  <div className="mini-section-heading">
    <div>
      <h2>Testimoni Pelanggan</h2>
      <p>Apa kata mereka tentang layanan kami?</p>
    </div>
  </div>

  <div className="testimonial-content">
    {ulasan.length === 0 ? (
      <p className="testimonial-empty">
        Belum ada ulasan pelanggan.
      </p>
    ) : (
      <>
        <div className="testimonial-list">
          {ulasan.slice(0, 1).map((item) => (
            <div className="testimonial-card" key={item.id_ulasan}>
              <div className="testimonial-rating">
                {"★".repeat(Number(item.rating) || 0)}
                {"☆".repeat(5 - (Number(item.rating) || 0))}
              </div>

              <p className="testimonial-comment">
                "{item.komentar}"
              </p>

              <h4>{item.nama_pengulas}</h4>

              <span>
                {item.tanggal_ulasan
                  ? new Date(item.tanggal_ulasan).toLocaleDateString(
                      "id-ID",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        timeZone: "UTC"
                      }
                    )
                  : "-"}
              </span>
            </div>
          ))}
        </div>

        {ulasan.length > 1 && (
          <button
            type="button"
            className="reviews-more-button"
            onClick={() => setShowAllReviews(true)}
          >
            Lihat Semua Ulasan ↗
          </button>
        )}
      </>
    )}
  </div>
</div>
</section>

{/* ===== FAQ ===== */}
<section className="faq-section" id="faq">
  <div className="faq-heading">
    <span className="section-label">INFORMASI PELANGGAN</span>
    <h2>Pertanyaan yang Sering Diajukan</h2>
    <p>Temukan jawaban seputar layanan INDR’A Hair Studio.</p>
  </div>

  <div className="faq-list">
    {faq.map((item) => (
      <div className="faq-item" key={item.id_faq}>
        <h3>{item.pertanyaan}</h3>
        <p>{item.jawaban}</p>
      </div>
    ))}
  </div>
</section>

{/* ===== ARTIKEL ===== */}
<section className="artikel-section" id="artikel">
  <div className="artikel-heading">
    <span className="section-label">INFORMASI & INSPIRASI</span>
    <h2>Artikel INDR’A Hair Studio</h2>
    <p>
      Temukan berbagai informasi, tips, dan inspirasi
      untuk menjaga kecantikan serta kesehatan rambut Anda.
    </p>
  </div>

  <div className="artikel-list">
    {artikel.length > 0 ? (
      artikel.slice(0, 3).map((item) => (
       <article
        className="artikel-card"
        key={item.id_artikel}
        onClick={() => setSelectedArtikel(item)}
        style={{ cursor: "pointer" }}
      >
          <span className="artikel-date">
            {new Date(item.tanggal_publikasi).toLocaleDateString(
              "id-ID",
              {
                day: "numeric",
                month: "long",
                year: "numeric",
              }
            )}
          </span>

          <h3>{item.judul}</h3>

          <p>
            {item.isi_artikel.length > 180
              ? `${item.isi_artikel.slice(0, 180)}...`
              : item.isi_artikel}
          </p>
        </article>
      ))
    ) : (
      <p className="artikel-empty">Belum ada artikel yang diterbitkan.</p>
    )}
  </div>

  {artikel.length > 0 && (
  <div className="artikel-button-wrapper">
    <button
      className="artikel-button"
      onClick={() => setShowAllArtikel(true)}
    >
      Lihat Semua Artikel <span>→</span>
    </button>
  </div>
)}
</section>


{/* ===== POPUP SEMUA ARTIKEL ===== */}
{showAllArtikel && (
  <div
    className="artikel-modal-overlay"
    onClick={() => setShowAllArtikel(false)}
  >
    <div
      className="artikel-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="artikel-modal-header">
        <div>
          <span className="section-label">
            INFORMASI & INSPIRASI
          </span>
          <h2>Semua Artikel</h2>
          <p>Informasi dan inspirasi dari INDR’A Hair Studio.</p>
        </div>

        <button
          type="button"
          className="artikel-modal-close"
          onClick={() => setShowAllArtikel(false)}
        >
          ×
        </button>
      </div>

      <div className="artikel-modal-list">
        {artikel.map((item) => (
          <article
            className="artikel-card"
            key={item.id_artikel}
            onClick={() => {
              setShowAllArtikel(false);
              setSelectedArtikel(item);
            }}
            style={{ cursor: "pointer" }}
          >
            <span className="artikel-date">
              {new Date(item.tanggal_publikasi).toLocaleDateString(
                "id-ID",
                {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }
              )}
            </span>

            <h3>{item.judul}</h3>
            <p>{item.isi_artikel}</p>
          </article>
        ))}
      </div>
    </div>
  </div>
)}

{/* ===== POPUP DETAIL ARTIKEL ===== */}
{selectedArtikel && (
  <div
    className="artikel-modal-overlay"
    onClick={() => setSelectedArtikel(null)}
  >
    <div
      className="artikel-modal artikel-detail-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="artikel-modal-header">
        <div>
          <span className="section-label">
            INFORMASI & INSPIRASI
          </span>

          <h2>{selectedArtikel.judul}</h2>

          <p>
            {selectedArtikel.tanggal_publikasi
              ? new Date(
                  selectedArtikel.tanggal_publikasi
                ).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : ""}
          </p>
        </div>

        <button
          type="button"
          className="artikel-modal-close"
          onClick={() => setSelectedArtikel(null)}
          aria-label="Tutup artikel"
        >
          ×
        </button>
      </div>

      <div
        className="artikel-detail-content"
        dangerouslySetInnerHTML={{
          __html: selectedArtikel.isi_artikel
        }}
      />
    </div>
  </div>
)}

{/* ===== GALLERY LIGHTBOX ===== */}
{selectedPhoto && (
  <div
    className="gallery-lightbox"
    onClick={() => setSelectedPhoto(null)}
  >
    <div
      className="gallery-lightbox-content"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="gallery-lightbox-close"
        onClick={() => setSelectedPhoto(null)}
        aria-label="Tutup foto"
      >
        ×
      </button>

      <img
        src={selectedPhoto.image}
        alt={selectedPhoto.title}
      />

      <div className="gallery-lightbox-caption">
        <span>{selectedPhoto.category}</span>
        <h3>{selectedPhoto.title}</h3>
      </div>
    </div>
  </div>
)}

<footer className="footer" id="kontak">
  <div className="footer-main">

    {/* LOGO */}
    <div className="footer-brand">
      <img src="/iconsalon.png" alt="Logo INDR’A Hair Studio" />
      <span>INDR’A HAIR STUDIO</span>
    </div>

    {/* ALAMAT */}
    <div className="footer-info">
      <div className="footer-heading">
        <span className="footer-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
        </span>
        <strong>Alamat</strong>
      </div>
      <p>
        Jl. Kpg Nias V no 62, Padang<br />
        Sumatera Barat
      </p>
    </div>

    {/* KONTAK */}
    <div className="footer-info">
      <div className="footer-heading">
        <span className="footer-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92Z" />
          </svg>
        </span>
        <strong>Hubungi Kami</strong>
      </div>
      <a href="https://wa.me/6281222177509" target="_blank" rel="noreferrer">
        +62 812-2217-7509
      </a>
    </div>

    {/* JAM OPERASIONAL */}
    <div className="footer-info">
      <div className="footer-heading">
        <span className="footer-icon">◷</span>
        <strong>Jam Operasional</strong>
      </div>
      <p>
        Senin–Minggu<br />
        10.00–20.00 WIB<br />
        <span>Selasa: Tutup</span>
      </p>
    </div>

    {/* SOSIAL MEDIA */}
   <div className="footer-social">
      <strong>
        <svg className="footer-heart" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
        Ikuti Kami
      </strong>

      <div>
        <a href="https://www.instagram.com/salon.indra/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="0.8" className="icon-fill" />
          </svg>
        </a>

        <a href="https://www.tiktok.com/@indra.salon.hairstudio" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M16 3c.3 2.4 1.7 3.8 4 4v3.2a8.5 8.5 0 0 1-4-1.2v6.5a5.5 5.5 0 1 1-5.5-5.5c.5 0 1 .1 1.5.2v3.4a2.2 2.2 0 1 0 .8 1.7V3H16Z" />
          </svg>
        </a>
      </div>
    </div>
  </div>

  {/* FOOTER BOTTOM */}
  <div className="footer-bottom">
    <span>© 2026 INDR’A Hair Studio. All Rights Reserved.</span>
    <a href="#beranda">Kembali ke Atas <span>↑</span></a>
  </div>
</footer>

    </div>
  );
}

export default App;
