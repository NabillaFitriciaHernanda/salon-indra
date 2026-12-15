import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./AdminPromotions.css";

function AdminPromotions() {
  const [promosi, setPromosi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tampilForm, setTampilForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    judul: "",
    deskripsi: "",
    kode_promo: "",
    tanggal_mulai: "",
    tanggal_selesai: "",
    status: "Aktif"
  });

  const ambilPromosi = async () => {
    const token = sessionStorage.getItem("adminToken");

    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/promosi",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Gagal mengambil data promosi.");
      }

      const data = await response.json();
      setPromosi(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const hapusPromosi = async (id) => {
  const konfirmasi = window.confirm(
    "Apakah kamu yakin ingin menghapus promosi ini?"
  );

  if (!konfirmasi) return;

  const token = sessionStorage.getItem("adminToken");

  try {
    const response = await fetch(
      `http://localhost:5000/api/admin/promosi/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Gagal menghapus promosi.");
    }

    alert("Promosi berhasil dihapus!");
    ambilPromosi();
  } catch (error) {
    alert(error.message);
  }
};

  const ubahInput = (e) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value
  }));
};

const mulaiEditPromosi = (item) => {
  setEditId(item.id_promosi);

  setFormData({
    judul: item.judul || "",
    deskripsi: item.deskripsi || "",
    kode_promo: item.kode_promo || "",
    tanggal_mulai: item.tanggal_mulai?.slice(0, 10) || "",
    tanggal_selesai: item.tanggal_selesai?.slice(0, 10) || "",
    status: item.status || "Aktif"
  });

  setTampilForm(true);
};

const simpanPromosi = async (e) => {
  e.preventDefault();

  const token = sessionStorage.getItem("adminToken");

  try {
    const response = await fetch(
      editId
        ? `http://localhost:5000/api/admin/promosi/${editId}`
        : "http://localhost:5000/api/admin/promosi",
      {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Gagal menyimpan promosi.");
    }

    alert(
      editId
        ? "Promosi berhasil diperbarui!"
        : "Promosi berhasil ditambahkan!"
    );

    setFormData({
      judul: "",
      deskripsi: "",
      kode_promo: "",
      tanggal_mulai: "",
      tanggal_selesai: "",
      status: "Aktif"
    });

    setEditId(null);
    setTampilForm(false);

    ambilPromosi();
  } catch (error) {
    alert(error.message);
  }
};

  useEffect(() => {
    ambilPromosi();
  }, []);

  return (
  <div className="admin-promotions-page">
    <header className="admin-promotions-header">
      <div>
        <span className="promotions-eyebrow">
          INDR’A BEAUTY STUDIO
        </span>
        <h1>Pengelolaan Promosi</h1>
        <p>Kelola kode promo dan penawaran Salon INDR’A.</p>
      </div>

      <Link to="/admin/dashboard" className="btn-back-promotions">
        ← Kembali ke Dashboard
      </Link>
    </header>

    <div className="promotions-container">
      <div className="promotions-toolbar">
  <button
    type="button"
    className="btn-add-promotion"
    onClick={() => {
      setEditId(null);
      setFormData({
        judul: "",
        deskripsi: "",
        kode_promo: "",
        tanggal_mulai: "",
        tanggal_selesai: "",
        status: "Aktif"
      });
      setTampilForm(true);
    }}
  >
    + Tambah Promosi
  </button>
</div>

{tampilForm && (
  <form className="promotion-form" onSubmit={simpanPromosi}>
    <h2>{editId ? "Edit Promosi" : "Tambah Promosi"}</h2>

    <div>
      <label>Judul Promo</label>
      <input
        type="text"
        name="judul"
        value={formData.judul}
        onChange={ubahInput}
        placeholder="Masukkan judul promo"
        required
      />
    </div>

    <div>
      <label>Deskripsi</label>
      <textarea
        name="deskripsi"
        value={formData.deskripsi}
        onChange={ubahInput}
        placeholder="Masukkan deskripsi promo"
      />
    </div>

    <div>
      <label>Kode Promo</label>
      <input
        type="text"
        name="kode_promo"
        value={formData.kode_promo}
        onChange={ubahInput}
        placeholder="Contoh: INDRASPECIAL"
        required
      />
    </div>

    <div>
      <label>Tanggal Mulai</label>
      <input
        type="date"
        name="tanggal_mulai"
        value={formData.tanggal_mulai}
        onChange={ubahInput}
        required
      />
    </div>

    <div>
      <label>Tanggal Selesai</label>
      <input
        type="date"
        name="tanggal_selesai"
        value={formData.tanggal_selesai}
        onChange={ubahInput}
        required
      />
    </div>

    <div>
      <label>Status</label>
      <select
        name="status"
        value={formData.status}
        onChange={ubahInput}
      >
        <option value="Aktif">Aktif</option>
        <option value="Nonaktif">Nonaktif</option>
      </select>
    </div>

    <div className="promotion-form-actions">
      <button
        type="button"
        className="btn-close-promotion"
        onClick={() => {
          setTampilForm(false);
          setEditId(null);
        }}
      >
        Tutup Form
      </button>

      <button type="submit" className="btn-save-promotion">
        Simpan Promosi
      </button>
    </div>
  </form>
)}

      {loading ? (
        <p>Memuat data promosi...</p>
      ) : (
        <table className="promotions-table">
          <thead>
            <tr>
              <th>Judul Promo</th>
              <th>Kode Promo</th>
              <th>Periode</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {promosi.length > 0 ? (
              promosi.map((item) => (
                <tr key={item.id_promosi}>
                  <td>{item.judul}</td>
                  <td>{item.kode_promo}</td>
                  <td>
                    {String(item.tanggal_mulai).slice(0, 10).split("-").reverse().join("/")} -{" "}
                    {String(item.tanggal_selesai).slice(0, 10).split("-").reverse().join("/")}
                  </td>
                  <td>{item.status}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-edit-promotion"
                      onClick={() => mulaiEditPromosi(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="btn-delete-promotion"
                      onClick={() => hapusPromosi(item.id_promosi)}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5">Belum ada data promosi.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  </div>
);
}

export default AdminPromotions;
