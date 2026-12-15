import { useState, useEffect } from "react";
import "./App.css";

const slides = [
  {
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1800",
    slogan: "BEAUTY STARTS WITH YOU.",
    meaning: "Keindahan dimulai dari dirimu."
  },
  {
    image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1800",
    slogan: "YOUR STYLE, YOUR STORY.",
    meaning: "Gayamu adalah ceritamu."
  },
  {
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1800",
    slogan: "A MOMENT FOR YOURSELF.",
    meaning: "Waktu istimewa untuk dirimu."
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

const galleryPhotos = [
  {
    image: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=800",
    category: "HAIRCUT",
    title: "Haircut Style"
  },
  {
    image: "https://images.unsplash.com/photo-1560869713-da86a9ec6d7b?w=800",
    category: "HAIR COLORING",
    title: "Color Transformation"
  },
  {
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800",
    category: "HAIR TREATMENT",
    title: "Hair Care"
  },
  {
    image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800",
    category: "HAIRCUT",
    title: "Modern Hair Style"
  },
  {
    image: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=800",
    category: "HAIR COLORING",
    title: "Beautiful Hair Color"
  },
  {
    image: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800",
    category: "HAIR TREATMENT",
    title: "Hair Beauty"
  }
];

function App() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [services, setServices] = useState([]);
  const [promosi, setPromosi] = useState([]);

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
          INDR’A
          <span>BEAUTY STUDIO</span>
        </a>

        <nav className="nav-menu">
          <a href="#beranda">Beranda</a>
          <a href="#tentang">Tentang</a>
          <a href="#layanan">Layanan</a>
          <a href="#layanan">Galeri</a>
          <a href="#promo">Promo</a>
        </nav>

        <a href="/booking" className="nav-button">
          BUAT JANJI ↗
        </a>
      </header>

      <section className="hero" id="beranda">
        <img
          key={slide.image}
          src={slide.image}
          alt="Suasana salon"
          className="hero-background"
        />

        <div className="hero-overlay"></div>

        <div className="hero-content">
          <span className="hero-label">SALON INDR’A · PADANG</span>

          <h1>{slide.slogan}</h1>

          <p>{slide.meaning}</p>

          <a href="#layanan" className="hero-button">
            JELAJAHI LAYANAN <span>↗</span>
          </a>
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

      <section className="about" id="tentang">
        <div className="about-image">
          <img
            src="https://images.unsplash.com/photo-1600948836101-f9ffda59d250?w=1000"
            alt="Interior salon"
          />
        </div>

        <div className="about-text">
          <span className="section-label">TENTANG KAMI</span>
          <h2>Ruang untuk tampil lebih percaya diri.</h2>
          <p>
            Tempat merawat rambut dan menemukan gaya terbaikmu.
          </p>
          <a href="#layanan">KENALI LAYANAN KAMI ↗</a>
        </div>
      </section>

      <section className="services" id="layanan">
        <div className="section-title">
          <div>
            <span className="section-label">PILIHAN PERAWATAN</span>
            <h2>Layanan Kami</h2>
          </div>
          <a href="/booking">BUAT JANJI ↗</a>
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
      
<section className="pricelist" id="pricelist">
  <div className="section-title">
    <div>
      <span className="section-label">DAFTAR HARGA</span>
      <h2>Pricelist</h2>
      <p>Pilihan perawatan untuk rambutmu.</p>
    </div>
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

    return (
      <div className="price-item" key={service.id_layanan}>
        <span>{service.nama_layanan}</span>
        <strong>
          {harga
            ? `${hargaMulai.includes(service.nama_layanan) ? "Mulai " : ""}Rp${harga}`
            : "Hubungi salon"}
        </strong>
      </div>
    );
  })}
</div>

  <p className="price-note">
    *Harga sementara dan dapat berubah sesuai kondisi serta panjang rambut.
  </p>
</section>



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

<section className="gallery" id="galeri">
  <div className="section-title">
    <div>
      <span className="section-label">OUR WORKS</span>
      <h2>Galeri Kami</h2>
      <p>Inspirasi gaya dan hasil perawatan rambut di INDR’A.</p>
    </div>
  </div>

  <div className="gallery-grid">
    {galleryPhotos.map((photo, index) => (
      <div
        className="gallery-card"
        key={index}
        onClick={() => setSelectedPhoto(photo)}
      >
        <img src={photo.image} alt={photo.title} />

        <div className="gallery-overlay">
          <span>{photo.category}</span>
          <h3>{photo.title}</h3>
          <small>LIHAT FOTO ↗</small>
        </div>
      </div>
    ))}
  </div>
</section>


{selectedPhoto && (
  <div
    className="gallery-lightbox"
    onClick={() => setSelectedPhoto(null)}
  >
    <button
      className="gallery-lightbox-close"
      onClick={() => setSelectedPhoto(null)}
      aria-label="Tutup foto"
    >
      ×
    </button>

    <div
      className="gallery-lightbox-content"
      onClick={(e) => e.stopPropagation()}
    >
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
      SPECIAL OFFER · INDR’A BEAUTY STUDIO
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
        Nantikan promo menarik dari INDR’A Beauty Studio.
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
      INDR’A · BEAUTY & CARE
    </div>
  </div>
</section>


      <section className="booking" id="booking">
  <span className="section-label">
    WAKTUNYA MEMANJAKAN DIRI
  </span>

  <h2>Siap tampil berbeda?</h2>

  <a href="/booking">
    PESAN JADWALMU ↗
  </a>
</section>

      <footer id="kontak">
        <div className="footer-brand">
          <h2>INDR’A</h2>
          <span>BEAUTY STUDIO</span>
        </div>

        <div className="footer-bottom">
          <span>© 2026 SALON INDR’A</span>
          <span>PADANG, SUMATERA BARAT</span>
          <a href="#beranda">KEMBALI KE ATAS ↑</a>
        </div>
      </footer>

    </div>
  );
}

export default App;
