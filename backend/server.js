const express = require("express");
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
            "Ditolak"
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

// Menjalankan server
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});