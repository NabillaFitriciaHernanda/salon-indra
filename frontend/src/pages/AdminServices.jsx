import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import "./AdminServices.css";

function AdminServices() {
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tampilForm, setTampilForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const formRef = useRef(null);
  const [formData, setFormData] = useState({
    nama_layanan: "",
    deskripsi: "",
    harga: "",
    durasi: "",
    status: "Aktif"
  });

  const ambilLayanan = async () => {
    const token = sessionStorage.getItem("adminToken");

    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/layanan",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Gagal mengambil data layanan.");
      }

      const data = await response.json();
      setLayanan(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const mulaiEditLayanan = (item) => {
  setEditId(item.id_layanan);
    setFormData({
      nama_layanan: item.nama_layanan || "",
      deskripsi: item.deskripsi || "",
      harga: 
      item.harga || "",
      durasi: item.durasi || "",
      status: item.status || "Aktif"
    });

    setTampilForm(true);
  };

    setTimeout(() => {
    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }, 100);

 const simpanLayanan = async (e) => {
  e.preventDefault();

  const token = sessionStorage.getItem("adminToken");

  try {
    const response = await fetch(
      editId
        ? `http://localhost:5000/api/admin/layanan/${editId}`
        : "http://localhost:5000/api/admin/layanan",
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
      throw new Error(data.message || "Gagal menyimpan layanan.");
    }

    alert(editId
      ? "Layanan berhasil diperbarui!"
      : "Layanan berhasil ditambahkan!"
    );

    setFormData({
      nama_layanan: "",
      deskripsi: "",
      harga: "",
      durasi: "",
      status: "Aktif"
    });

    setEditId(null);
    setTampilForm(false);
    ambilLayanan();

  } catch (error) {
    alert(error.message);
  }
};

const hapusLayanan = async (id) => {
  const konfirmasi = window.confirm(
    "Apakah kamu yakin ingin menghapus layanan ini?"
  );

  if (!konfirmasi) return;

  const token = sessionStorage.getItem("adminToken");

  try {
    const response = await fetch(
      `http://localhost:5000/api/admin/layanan/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Gagal menghapus layanan.");
    }

    alert("Layanan berhasil dihapus!");
    ambilLayanan();
  } catch (error) {
    alert(error.message);
  }
};

  useEffect(() => {
    ambilLayanan();
  }, []);
  

  return (
    <div className="admin-services-page">
      <header className="admin-services-header">
        <div>
          <span className="services-eyebrow">INDR’A BEAUTY STUDIO</span>
          <h1>Pengelolaan Layanan</h1>
          <p>Kelola daftar layanan dan harga Salon INDR’A.</p>
        </div>

        <Link
          to="/admin/dashboard"
          className="btn-back-dashboard"
        >
          ← Kembali ke Dashboard
        </Link>
      </header>

      
{tampilForm && (
  <div
    ref={formRef}
    className="admin-services-card"
    style={{ marginBottom: "24px" }}
  >
    <h2>{editId ? "Edit Layanan" : "Tambah Layanan Baru"}</h2>
    <p>Form penambahan layanan Salon INDR’A.</p>

    <form className="service-form" onSubmit={simpanLayanan}>
      <div>
        <label>Nama Layanan</label>
        <input
          type="text"
          required
          placeholder="Contoh: Hair Spa"
          value={formData.nama_layanan}
          onChange={(e) =>
            setFormData({ ...formData, nama_layanan: e.target.value })
          }
        />
      </div>

      <div>
        <label>Deskripsi</label>
        <textarea
          placeholder="Masukkan deskripsi layanan"
          value={formData.deskripsi}
          onChange={(e) =>
            setFormData({ ...formData, deskripsi: e.target.value })
          }
        />
      </div>

      <div>
        <label>Harga (Rp)</label>
        <input
          type="number"
          placeholder="Contoh: 150000"
          value={formData.harga}
          onChange={(e) =>
            setFormData({ ...formData, harga: e.target.value })
          }
        />
      </div>

      <div>
        <label>Durasi (Menit)</label>
        <input
          type="number"
          placeholder="Contoh: 60"
          value={formData.durasi}
          onChange={(e) =>
            setFormData({ ...formData, durasi: e.target.value })
          }
        />
      </div>

      <div>
        <label>Status</label>
        <select
          value={formData.status}
          onChange={(e) =>
            setFormData({ ...formData, status: e.target.value })
          }
        >
          <option value="Aktif">Aktif</option>
          <option value="Nonaktif">Nonaktif</option>
        </select>
      </div>

      <div className="service-form-actions">
        <button
          type="button"
          className="btn-close-form"
          onClick={() => {
            setTampilForm(false);
            setEditId(null);
            setFormData({
              nama_layanan: "",
              deskripsi: "",
              harga: "",
              durasi: "",
              status: "Aktif"
            });
          }}
        >
          Tutup Form
        </button>

        <button type="submit" className="btn-add-service">
          Simpan Layanan
        </button>
      </div>
    </form>
  </div>
)}



      <div className="admin-services-card">
        <div className="services-action">
          <button
            className="btn-add-service"
            onClick={() => setTampilForm(true)}
          >
            + Tambah Layanan
          </button>
        </div>

        {loading ? (
          <p>Memuat data layanan...</p>
        ) : (
          <table className="admin-services-table">
            <thead>
              <tr>
                <th>Nama Layanan</th>
                <th>Harga</th>
                <th>Durasi</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {layanan.map((item) => (
                <tr key={item.id_layanan}>
                  <td>{item.nama_layanan}</td>
                  <td>
                    {item.harga
                      ? `Rp${Number(item.harga).toLocaleString("id-ID")}`
                      : "Hubungi salon"}
                  </td>
                  <td>{item.durasi ? `${item.durasi} menit` : "-"}</td>
                 <td>{item.status}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-edit-service"
                      onClick={() => mulaiEditLayanan(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="btn-delete-service"
                      onClick={() => hapusLayanan(item.id_layanan)}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminServices;
