const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const cors = require("cors");
const pool = require("./db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 5000;

// Middleware untuk memverifikasi token admin
const verifikasiAdmin = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Memeriksa apakah token tersedia
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Akses ditolak. Silakan login terlebih dahulu."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.admin = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Token tidak valid atau sudah kedaluwarsa."
        });
    }
};

app.use(cors());
app.use(express.json());

// Konfigurasi penyimpanan gambar galeri
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "uploads"));
    },
    filename: (req, file, cb) => {
        const namaFile = Date.now() + path.extname(file.originalname);
        cb(null, namaFile);
    }
});

// Validasi jenis file gambar
const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const tipeGambar = /jpeg|jpg|png|webp/;
        const ekstensi = tipeGambar.test(
            path.extname(file.originalname).toLowerCase()
        );
        const mimeType = tipeGambar.test(file.mimetype);

        if (ekstensi && mimeType) {
            cb(null, true);
        } else {
            cb(new Error("Format gambar harus JPG, JPEG, PNG, atau WEBP."));
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Menampilkan gambar dari folder uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Halaman utama backend
app.get("/", (req, res) => {
    res.send("Backend Salon INDR'A berhasil berjalan!");
});

// Tes koneksi PostgreSQL
app.get("/api/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "Koneksi PostgreSQL berhasil!",
            waktu: result.rows[0].now
        });
    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            message: "Koneksi PostgreSQL gagal!"
        });
    }
});

// Mengambil data layanan dari database
app.get("/api/layanan", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM layanan WHERE status = 'Aktif' ORDER BY id_layanan"
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Gagal mengambil data layanan:", error.message);

        res.status(500).json({
            message: "Gagal mengambil data layanan."
        });
    }
});

// Mengambil data promosi aktif untuk halaman utama
app.get("/api/promosi", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                id_promosi,
                judul,
                deskripsi,
                kode_promo,
                tanggal_mulai,
                tanggal_selesai
             FROM promosi
             WHERE status = 'Aktif'
             AND CURRENT_DATE BETWEEN tanggal_mulai AND tanggal_selesai
             ORDER BY id_promosi DESC`
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Gagal mengambil data promosi:", error.message);

        res.status(500).json({
            message: "Gagal mengambil data promosi."
        });
    }
});

// Mengambil data ulasan pelanggan
app.get("/api/ulasan", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id_ulasan, nama_pengulas, rating, komentar, tanggal_ulasan
            FROM ulasan
            ORDER BY tanggal_ulasan DESC
        `);

        res.json(result.rows);
    } catch (error) {
        console.error("Gagal mengambil data ulasan:", error);
        res.status(500).json({
            message: "Gagal mengambil data ulasan"
        });
    }
});

// Mengambil data booking berdasarkan token ulasan
app.get("/api/ulasan/:token", async (req, res) => {
    try {
        const { token } = req.params;

        const result = await pool.query(
            `SELECT id_booking, nama_pelanggan, status_booking
             FROM booking
             WHERE token_ulasan = $1`,
            [token]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Tautan ulasan tidak valid."
            });
        }

        const booking = result.rows[0];

        if (booking.status_booking !== "Selesai") {
            return res.status(403).json({
                message: "Ulasan hanya dapat diberikan setelah layanan selesai."
            });
        }

        res.json(booking);
    } catch (error) {
        console.error("Gagal mengambil booking untuk ulasan:", error);
        res.status(500).json({
            message: "Gagal mengambil data booking."
        });
    }
});

// Menyimpan ulasan pelanggan berdasarkan token booking
app.post("/api/ulasan/:token", async (req, res) => {
    try {
        const { token } = req.params;
        const { rating, komentar } = req.body;

        if (
            !Number.isInteger(Number(rating)) ||
            Number(rating) < 1 ||
            Number(rating) > 5 ||
            !komentar ||
            !komentar.trim()
        ) {
            return res.status(400).json({
                message: "Rating 1–5 dan komentar wajib diisi."
            });
        }

        const bookingResult = await pool.query(
            `SELECT id_booking, nama_pelanggan, status_booking
             FROM booking
             WHERE token_ulasan = $1`,
            [token]
        );

        if (bookingResult.rowCount === 0) {
            return res.status(404).json({
                message: "Tautan ulasan tidak valid."
            });
        }

        const booking = bookingResult.rows[0];

        if (booking.status_booking !== "Selesai") {
            return res.status(403).json({
                message: "Ulasan hanya dapat diberikan setelah layanan selesai."
            });
        }

        const ulasanLama = await pool.query(
            "SELECT id_ulasan FROM ulasan WHERE id_booking = $1",
            [booking.id_booking]
        );

        if (ulasanLama.rowCount > 0) {
            return res.status(409).json({
                message: "Booking ini sudah memiliki ulasan."
            });
        }

        const result = await pool.query(
            `INSERT INTO ulasan
             (id_booking, nama_pengulas, rating, komentar, tanggal_ulasan)
             VALUES ($1, $2, $3, $4, CURRENT_DATE)
             RETURNING *`,
            [
                booking.id_booking,
                booking.nama_pelanggan,
                Number(rating),
                komentar.trim()
            ]
        );

        res.status(201).json({
            message: "Terima kasih! Ulasan berhasil dikirim.",
            data: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Booking ini sudah memiliki ulasan."
            });
        }

        console.error("Gagal menyimpan ulasan:", error.message);

        res.status(500).json({
            message: "Gagal menyimpan ulasan."
        });
    }
});

// Mengambil seluruh data layanan untuk admin
app.get("/api/admin/layanan", verifikasiAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM layanan ORDER BY id_layanan"
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Gagal mengambil data layanan admin:", error.message);

        res.status(500).json({
            message: "Gagal mengambil data layanan."
        });
    }
});


// Mengubah data layanan oleh admin
app.put("/api/admin/layanan/:id", verifikasiAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { nama_layanan, deskripsi, harga, durasi, status } = req.body;

        if (!nama_layanan || !status) {
            return res.status(400).json({
                message: "Nama layanan dan status wajib diisi."
            });
        }

        const result = await pool.query(
            `UPDATE layanan
             SET nama_layanan = $1,
                 deskripsi = $2,
                 harga = $3,
                 durasi = $4,
                 status = $5
             WHERE id_layanan = $6
             RETURNING *`,
            [
                nama_layanan,
                deskripsi || null,
                harga === "" || harga == null ? null : harga,
                durasi === "" || durasi == null ? null : durasi,
                status,
                id
            ]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Layanan tidak ditemukan."
            });
        }

        res.json({
            message: "Layanan berhasil diperbarui.",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Gagal mengubah layanan:", error.message);

        res.status(500).json({
            message: "Gagal mengubah layanan."
        });
    }
});


 // Menghapus atau menonaktifkan layanan oleh admin
app.delete("/api/admin/layanan/:id", verifikasiAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        // Memeriksa apakah layanan sudah digunakan dalam booking
        const booking = await pool.query(
            `SELECT 1
             FROM booking
             WHERE id_layanan = $1
             LIMIT 1`,
            [id]
        );

        // Jika sudah digunakan, ubah status menjadi Nonaktif
        if (booking.rowCount > 0) {
            const result = await pool.query(
                `UPDATE layanan
                 SET status = 'Nonaktif'
                 WHERE id_layanan = $1
                 RETURNING id_layanan`,
                [id]
            );

            if (result.rowCount === 0) {
                return res.status(404).json({
                    message: "Layanan tidak ditemukan."
                });
            }

            return res.json({
                message: "Layanan sudah digunakan dalam booking. Status berhasil diubah menjadi Nonaktif."
            });
        }

        // Jika belum pernah digunakan, hapus permanen
        const result = await pool.query(
            `DELETE FROM layanan
             WHERE id_layanan = $1
             RETURNING id_layanan`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Layanan tidak ditemukan."
            });
        }

        res.json({
            message: "Layanan berhasil dihapus."
        });

    } catch (error) {
        console.error("Gagal menghapus layanan:", error.message);

        res.status(500).json({
            message: "Terjadi kesalahan saat menghapus layanan."
        });
    }
});


// Mengambil seluruh data promosi untuk admin
app.get("/api/admin/promosi", verifikasiAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                id_promosi,
                judul,
                deskripsi,
                kode_promo,
                TO_CHAR(tanggal_mulai, 'YYYY-MM-DD') AS tanggal_mulai,
                TO_CHAR(tanggal_selesai, 'YYYY-MM-DD') AS tanggal_selesai,
                status
             FROM promosi
             ORDER BY id_promosi`
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Gagal mengambil data promosi:", error.message);

        res.status(500).json({
            message: "Gagal mengambil data promosi."
        });
    }
});

// Menambahkan promosi baru oleh admin
app.post("/api/admin/promosi", verifikasiAdmin, async (req, res) => {
    try {
        const {
            judul,
            deskripsi,
            kode_promo,
            tanggal_mulai,
            tanggal_selesai,
            status
        } = req.body;

        if (
            !judul ||
            !kode_promo ||
            !tanggal_mulai ||
            !tanggal_selesai ||
            !status
        ) {
            return res.status(400).json({
                message: "Judul, kode promo, tanggal mulai, tanggal selesai, dan status wajib diisi."
            });
        }

        if (new Date(tanggal_selesai) < new Date(tanggal_mulai)) {
            return res.status(400).json({
                message: "Tanggal selesai tidak boleh sebelum tanggal mulai."
            });
        }

        const result = await pool.query(
            `INSERT INTO promosi
             (judul, deskripsi, kode_promo, tanggal_mulai, tanggal_selesai, status)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
                judul,
                deskripsi || null,
                kode_promo.trim().toUpperCase(),
                tanggal_mulai,
                tanggal_selesai,
                status
            ]
        );

        res.status(201).json({
            message: "Promosi berhasil ditambahkan.",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Gagal menambahkan promosi:", error.message);

        res.status(500).json({
            message: "Gagal menambahkan promosi."
        });
    }
});


// Mengubah data promosi oleh admin
app.put("/api/admin/promosi/:id", verifikasiAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            judul,
            deskripsi,
            kode_promo,
            tanggal_mulai,
            tanggal_selesai,
            status
        } = req.body;

        if (
            !judul ||
            !kode_promo ||
            !tanggal_mulai ||
            !tanggal_selesai ||
            !status
        ) {
            return res.status(400).json({
                message: "Judul, kode promo, tanggal mulai, tanggal selesai, dan status wajib diisi."
            });
        }

        if (new Date(tanggal_selesai) < new Date(tanggal_mulai)) {
            return res.status(400).json({
                message: "Tanggal selesai tidak boleh sebelum tanggal mulai."
            });
        }

        const result = await pool.query(
            `UPDATE promosi
             SET judul = $1,
                 deskripsi = $2,
                 kode_promo = $3,
                 tanggal_mulai = $4,
                 tanggal_selesai = $5,
                 status = $6
             WHERE id_promosi = $7
             RETURNING *`,
            [
                judul,
                deskripsi || null,
                kode_promo.trim().toUpperCase(),
                tanggal_mulai,
                tanggal_selesai,
                status,
                id
            ]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Promosi tidak ditemukan."
            });
        }

        res.json({
            message: "Promosi berhasil diperbarui.",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Gagal mengubah promosi:", error.message);

        res.status(500).json({
            message: "Gagal mengubah promosi."
        });
    }
});


// Menghapus promosi oleh admin
app.delete("/api/admin/promosi/:id", verifikasiAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM promosi
             WHERE id_promosi = $1
             RETURNING id_promosi`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Promosi tidak ditemukan."
            });
        }

        res.json({
            message: "Promosi berhasil dihapus."
        });

    } catch (error) {
        console.error("Gagal menghapus promosi:", error.message);

        res.status(500).json({
            message: "Promosi gagal dihapus."
        });
    }
});

// Menambahkan layanan baru oleh admin
app.post("/api/admin/layanan", verifikasiAdmin, async (req, res) => {
    try {
        const { nama_layanan, deskripsi, harga, durasi, status } = req.body;

        if (!nama_layanan || !status) {
            return res.status(400).json({
                message: "Nama layanan dan status wajib diisi."
            });
        }

        const result = await pool.query(
            `INSERT INTO layanan
             (nama_layanan, deskripsi, harga, durasi, status)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                nama_layanan,
                deskripsi || null,
                harga === "" || harga == null ? null : harga,
                durasi === "" || durasi == null ? null : durasi,
                status
            ]
        );

        res.status(201).json({
            message: "Layanan berhasil ditambahkan.",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Gagal menambahkan layanan:", error.message);

        res.status(500).json({
            message: "Gagal menambahkan layanan."
        });
    }
});

// Menyimpan booking pelanggan
app.post("/api/booking", async (req, res) => {
    try {
        const {
            nama,
            whatsapp,
            layanan,
            tanggal,
            waktu,
            kodePromo
        } = req.body;

        // Memeriksa kelengkapan data
        if (!nama || !whatsapp || !layanan || !tanggal || !waktu) {
            return res.status(400).json({
                message: "Mohon lengkapi seluruh data booking."
            });
        }

        // Memeriksa hari Selasa
        const cekTanggal = await pool.query(
            "SELECT EXTRACT(DOW FROM $1::date) AS hari",
            [tanggal]
        );

        if (Number(cekTanggal.rows[0].hari) === 2) {
            return res.status(400).json({
                message: "Salon tutup setiap hari Selasa."
            });
        }

        // Memeriksa jam operasional
        if (waktu < "10:00" || waktu > "20:00") {
            return res.status(400).json({
                message: "Booking hanya tersedia pukul 10.00–20.00."
            });
        }

        // Mencari layanan berdasarkan nama
        const layananResult = await pool.query(
            "SELECT id_layanan FROM layanan WHERE nama_layanan = $1 AND status = 'Aktif'",
            [layanan]
        );

        if (layananResult.rows.length === 0) {
            return res.status(400).json({
                message: "Layanan tidak ditemukan."
            });
        }

        const idLayanan = layananResult.rows[0].id_layanan;
        let idPromosi = null;
        let kode = null;

        // Memeriksa kode promo jika diisi
        if (kodePromo && kodePromo.trim() !== "") {
            const promoResult = await pool.query(
                `SELECT id_promosi
                 FROM promosi
                 WHERE kode_promo = $1
                 AND status = 'Aktif'
                 AND CURRENT_DATE BETWEEN tanggal_mulai AND tanggal_selesai`,
                [kodePromo.trim()]
            );

            if (promoResult.rows.length === 0) {
                return res.status(400).json({
                    message: "Kode promo tidak valid atau sudah tidak berlaku."
                });
            }

            idPromosi = promoResult.rows[0].id_promosi;
            kode = kodePromo.trim();
        }

        // Menyimpan booking ke database
        const result = await pool.query(
            `INSERT INTO booking
            (id_layanan, id_promosi, nama_pelanggan, no_whatsapp,
             tanggal_booking, waktu_booking, status_booking, kode_promo)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [
                idLayanan,
                idPromosi,
                nama.trim(),
                whatsapp.trim(),
                tanggal,
                waktu,
                "Menunggu Konfirmasi",
                kode
            ]
        );

        res.status(201).json({
            message: "Booking berhasil diajukan!",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Gagal menyimpan booking:", error.message);

        res.status(500).json({
            message: "Terjadi kesalahan saat menyimpan booking."
        });
    }
});

// Login Admin
app.post("/api/admin/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        // Memeriksa kelengkapan input
        if (!username || !password) {
            return res.status(400).json({
                message: "Username dan password wajib diisi."
            });
        }

        // Mencari admin berdasarkan username
        const result = await pool.query(
            `SELECT id_admin, nama_admin, username, password
             FROM admin
             WHERE username = $1`,
            [username.trim()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Username atau password salah."
            });
        }

        const admin = result.rows[0];

        // Memeriksa password dengan hash di database
        const passwordCocok = await bcrypt.compare(
            password,
            admin.password
        );

        if (!passwordCocok) {
            return res.status(401).json({
                message: "Username atau password salah."
            });
        }

        // Membuat token autentikasi
        const token = jwt.sign(
            {
                id_admin: admin.id_admin,
                username: admin.username
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            message: "Login berhasil!",
            token,
            admin: {
                id_admin: admin.id_admin,
                nama_admin: admin.nama_admin,
                username: admin.username
            }
        });

    } catch (error) {
        console.error("Gagal login admin:", error.message);

        res.status(500).json({
            message: "Terjadi kesalahan saat login."
        });
    }
});

// Tes autentikasi admin
app.get("/api/admin/protected", verifikasiAdmin, (req, res) => {
    res.json({
        message: "Akses berhasil! Token admin valid.",
        admin: req.admin
    });
});


// Mengambil statistik dashboard admin
app.get("/api/admin/dashboard-stats", verifikasiAdmin, async (req, res) => {
    try {
        const [
            totalBooking,
            bookingPending,
            totalLayanan,
            promoAktif
        ] = await Promise.all([
            // Menghitung seluruh booking
            pool.query(
                "SELECT COUNT(*)::int AS total FROM booking"
            ),

            // Menghitung booking yang menunggu konfirmasi
            pool.query(
                `SELECT COUNT(*)::int AS total
                 FROM booking
                 WHERE status_booking = 'Menunggu Konfirmasi'`
            ),

            // Menghitung layanan yang aktif
            pool.query(
                `SELECT COUNT(*)::int AS total
                 FROM layanan
                 WHERE status = 'Aktif'`
            ),

            // Menghitung promo yang masih aktif dan berlaku
            pool.query(
                `SELECT COUNT(*)::int AS total
                 FROM promosi
                 WHERE status = 'Aktif'
                 AND CURRENT_DATE BETWEEN tanggal_mulai AND tanggal_selesai`
            )
        ]);

        res.json({
            totalBooking: totalBooking.rows[0].total,
            bookingPending: bookingPending.rows[0].total,
            totalLayanan: totalLayanan.rows[0].total,
            promoAktif: promoAktif.rows[0].total
        });

    } catch (error) {
        console.error("Gagal mengambil statistik dashboard:", error.message);

        res.status(500).json({
            message: "Gagal mengambil statistik dashboard."
        });
    }
});


// Mengambil seluruh data booking untuk admin
app.get("/api/admin/bookings", verifikasiAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                b.id_booking,
                b.nama_pelanggan,
                b.no_whatsapp,
                b.token_ulasan,
                l.nama_layanan,
                b.tanggal_booking,
                b.waktu_booking,
                b.status_booking,
                b.kode_promo
             FROM booking b
             JOIN layanan l ON b.id_layanan = l.id_layanan
             ORDER BY b.tanggal_booking DESC, b.waktu_booking DESC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Gagal mengambil seluruh booking:", error.message);

        res.status(500).json({
            message: "Gagal mengambil data booking."
        });
    }
});

 // Mengubah status booking oleh admin
app.put("/api/admin/bookings/:id/status", verifikasiAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { status_booking } = req.body;

       const daftarStatus = [
            "Menunggu Konfirmasi",
            "Dikonfirmasi",
            "Ditolak",
            "Selesai"
        ];

        if (!daftarStatus.includes(status_booking)) {
            return res.status(400).json({
                message: "Status booking tidak valid."
            });
        }

        const result = await pool.query(
            `UPDATE booking
             SET status_booking = $1
             WHERE id_booking = $2
             RETURNING id_booking, status_booking`,
            [status_booking, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Data booking tidak ditemukan."
            });
        }

        res.json({
            message: "Status booking berhasil diperbarui.",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Gagal mengubah status booking:", error.message);
        res.status(500).json({
            message: "Gagal mengubah status booking."
        });
    }
});

// ==========================================
// API MANAJEMEN GALERI
// ==========================================

// Mengambil seluruh foto galeri (public)
app.get("/api/galeri", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM galeri ORDER BY id_galeri DESC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Gagal mengambil data galeri:", error.message);

        res.status(500).json({
            message: "Gagal mengambil data galeri."
        });
    }
});

// Mengambil seluruh foto galeri untuk admin
app.get("/api/admin/galeri", verifikasiAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM galeri ORDER BY id_galeri DESC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Gagal mengambil data galeri admin:", error.message);

        res.status(500).json({
            message: "Gagal mengambil data galeri."
        });
    }
});

// Menambahkan foto galeri
app.post(
    "/api/admin/galeri",
    verifikasiAdmin,
    upload.single("gambar"),
    async (req, res) => {
        try {
            const { judul, deskripsi } = req.body;

            if (!judul || !judul.trim() || !req.file) {
                return res.status(400).json({
                    message: "Judul dan foto galeri wajib diisi."
                });
            }

            const url_gambar = `/uploads/${req.file.filename}`;

            const result = await pool.query(
                `INSERT INTO galeri (judul, deskripsi, url_gambar)
                 VALUES ($1, $2, $3)
                 RETURNING *`,
                [judul.trim(), deskripsi || "", url_gambar]
            );

            res.status(201).json({
                message: "Foto galeri berhasil ditambahkan.",
                data: result.rows[0]
            });
        } catch (error) {
            console.error("Gagal menambahkan galeri:", error.message);

            res.status(500).json({
                message: "Gagal menambahkan foto galeri."
            });
        }
    }
);

// Mengubah data galeri
app.put(
    "/api/admin/galeri/:id",
    verifikasiAdmin,
    upload.single("gambar"),
    async (req, res) => {
        try {
            const { id } = req.params;
            const { judul, deskripsi } = req.body;

            const dataLama = await pool.query(
                "SELECT * FROM galeri WHERE id_galeri = $1",
                [id]
            );

            if (dataLama.rowCount === 0) {
                return res.status(404).json({
                    message: "Data galeri tidak ditemukan."
                });
            }

            const url_gambar = req.file
                ? `/uploads/${req.file.filename}`
                : dataLama.rows[0].url_gambar;

            const result = await pool.query(
                `UPDATE galeri
                 SET judul = $1,
                     deskripsi = $2,
                     url_gambar = $3
                 WHERE id_galeri = $4
                 RETURNING *`,
                [
                    judul?.trim() || dataLama.rows[0].judul,
                    deskripsi ?? dataLama.rows[0].deskripsi,
                    url_gambar,
                    id
                ]
            );

            // Menghapus foto lama jika diganti dengan foto baru
            if (req.file) {
                const fotoLama = dataLama.rows[0].url_gambar;

                if (fotoLama?.startsWith("/uploads/")) {
                    const lokasiFotoLama = path.join(
                        __dirname,
                        fotoLama.slice(1)
                    );

                    if (fs.existsSync(lokasiFotoLama)) {
                        fs.unlinkSync(lokasiFotoLama);
                    }
                }
            }

            res.json({
                message: "Data galeri berhasil diperbarui.",
                data: result.rows[0]
            });
        } catch (error) {
            console.error("Gagal memperbarui galeri:", error.message);

            res.status(500).json({
                message: "Gagal memperbarui data galeri."
            });
        }
    }
);

// Menghapus foto galeri
app.delete("/api/admin/galeri/:id", verifikasiAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM galeri WHERE id_galeri = $1 RETURNING *",
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Data galeri tidak ditemukan."
            });
        }

        const foto = result.rows[0].url_gambar;

        if (foto?.startsWith("/uploads/")) {
            const lokasiFoto = path.join(__dirname, foto.slice(1));

            if (fs.existsSync(lokasiFoto)) {
                fs.unlinkSync(lokasiFoto);
            }
        }

        res.json({
            message: "Foto galeri berhasil dihapus."
        });
    } catch (error) {
        console.error("Gagal menghapus galeri:", error.message);

        res.status(500).json({
            message: "Gagal menghapus foto galeri."
        });
    }
});

// Mengambil artikel yang sudah dipublikasikan untuk halaman publik
app.get("/api/artikel", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM artikel
             WHERE status = 'Terbit'
             ORDER BY tanggal_publikasi DESC, id_artikel DESC`
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Gagal mengambil artikel:", error.message);
        res.status(500).json({
            message: "Gagal mengambil data artikel."
        });
    }
});

// Mengambil seluruh artikel untuk dashboard admin
app.get("/api/admin/artikel", verifikasiAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM artikel ORDER BY id_artikel DESC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Gagal mengambil artikel admin:", error.message);
        res.status(500).json({
            message: "Gagal mengambil data artikel."
        });
    }
});

// Upload gambar untuk isi artikel
app.post(
    "/api/admin/artikel/upload-gambar",
    verifikasiAdmin,
    upload.single("gambar_artikel"),
    (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "Gambar belum dipilih."
                });
            }

            res.status(200).json({
                message: "Gambar berhasil diunggah.",
                url: `http://localhost:5000/uploads/${req.file.filename}`
            });
        } catch (error) {
            console.error("Gagal upload gambar artikel:", error.message);

            res.status(500).json({
                message: "Gagal mengunggah gambar artikel."
            });
        }
    }
);

// Menambahkan artikel baru
app.post("/api/admin/artikel", verifikasiAdmin, async (req, res) => {
    try {
        const { judul, isi_artikel, tanggal_publikasi, status } = req.body;

        if (!judul || !isi_artikel || !status) {
            return res.status(400).json({
                message: "Judul, isi artikel, dan status wajib diisi."
            });
        }

        const result = await pool.query(
            `INSERT INTO artikel
             (judul, isi_artikel, tanggal_publikasi, status)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                judul,
                isi_artikel,
                tanggal_publikasi || null,
                status
            ]
        );

        res.status(201).json({
            message: "Artikel berhasil ditambahkan.",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Gagal menambahkan artikel:", error.message);

        res.status(500).json({
            message: "Gagal menambahkan artikel."
        });
    }
});

// Mengubah artikel
app.put("/api/admin/artikel/:id", verifikasiAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { judul, isi_artikel, tanggal_publikasi, status } = req.body;

        if (!judul || !isi_artikel || !status) {
            return res.status(400).json({
                message: "Judul, isi artikel, dan status wajib diisi."
            });
        }

        const result = await pool.query(
            `UPDATE artikel
             SET judul = $1,
                 isi_artikel = $2,
                 tanggal_publikasi = $3,
                 status = $4
             WHERE id_artikel = $5
             RETURNING *`,
            [
                judul,
                isi_artikel,
                tanggal_publikasi || null,
                status,
                id
            ]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Artikel tidak ditemukan."
            });
        }

        res.json({
            message: "Artikel berhasil diperbarui.",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Gagal memperbarui artikel:", error.message);

        res.status(500).json({
            message: "Gagal memperbarui artikel."
        });
    }
});

// Menghapus artikel
app.delete("/api/admin/artikel/:id", verifikasiAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM artikel WHERE id_artikel = $1 RETURNING *",
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Artikel tidak ditemukan."
            });
        }

        res.json({
            message: "Artikel berhasil dihapus."
        });
    } catch (error) {
        console.error("Gagal menghapus artikel:", error.message);

        res.status(500).json({
            message: "Gagal menghapus artikel."
        });
    }
});

// Mengambil seluruh FAQ untuk halaman publik
app.get("/api/faq", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM faq ORDER BY id_faq ASC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Gagal mengambil FAQ:", error.message);

        res.status(500).json({
            message: "Gagal mengambil data FAQ."
        });
    }
});

// Mengambil seluruh FAQ untuk dashboard admin
app.get("/api/admin/faq", verifikasiAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM faq ORDER BY id_faq ASC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Gagal mengambil FAQ admin:", error.message);

        res.status(500).json({
            message: "Gagal mengambil data FAQ."
        });
    }
});

// Menambahkan FAQ baru
app.post("/api/admin/faq", verifikasiAdmin, async (req, res) => {
    try {
        const { pertanyaan, jawaban } = req.body;

        if (!pertanyaan || !jawaban) {
            return res.status(400).json({
                message: "Pertanyaan dan jawaban wajib diisi."
            });
        }

        const result = await pool.query(
            `INSERT INTO faq (pertanyaan, jawaban)
             VALUES ($1, $2)
             RETURNING *`,
            [pertanyaan, jawaban]
        );

        res.status(201).json({
            message: "FAQ berhasil ditambahkan.",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Gagal menambahkan FAQ:", error.message);

        res.status(500).json({
            message: "Gagal menambahkan FAQ."
        });
    }
});

// Mengubah FAQ
app.put("/api/admin/faq/:id", verifikasiAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { pertanyaan, jawaban } = req.body;

        if (!pertanyaan || !jawaban) {
            return res.status(400).json({
                message: "Pertanyaan dan jawaban wajib diisi."
            });
        }

        const result = await pool.query(
            `UPDATE faq
             SET pertanyaan = $1,
                 jawaban = $2
             WHERE id_faq = $3
             RETURNING *`,
            [pertanyaan, jawaban, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "FAQ tidak ditemukan."
            });
        }

        res.json({
            message: "FAQ berhasil diperbarui.",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Gagal memperbarui FAQ:", error.message);

        res.status(500).json({
            message: "Gagal memperbarui FAQ."
        });
    }
});

// Menghapus FAQ
app.delete("/api/admin/faq/:id", verifikasiAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM faq WHERE id_faq = $1 RETURNING *",
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "FAQ tidak ditemukan."
            });
        }

        res.json({
            message: "FAQ berhasil dihapus."
        });
    } catch (error) {
        console.error("Gagal menghapus FAQ:", error.message);

        res.status(500).json({
            message: "Gagal menghapus FAQ."
        });
    }
});

// Menjalankan server
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});