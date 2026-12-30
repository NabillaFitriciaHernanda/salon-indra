
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./AdminGallery.css";

function AdminGallery() {
  const [galeri, setGaleri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tampilForm, setTampilForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [preview, setPreview] = useState("");

  const [formData, setFormData] = useState({
    judul: "",
    deskripsi: "",
    gambar: null
  });

  const token = sessionStorage.getItem("adminToken");

  const ambilGaleri = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/galeri",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Gagal mengambil data galeri.");
      }

      const data = await response.json();
      setGaleri(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const ubahInput = (e) => {
    const { name, value, files } = e.target;

    if (name === "gambar") {
      const file = files[0];

      if (file) {
        setFormData((prev) => ({
          ...prev,
          gambar: file
        }));

        setPreview(URL.createObjectURL(file));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const resetForm = () => {
    setFormData({
      judul: "",
      deskripsi: "",
      gambar: null
    });

    setPreview("");
    setEditId(null);
    setTampilForm(false);
  };

  const mulaiEditGaleri = (item) => {
    setEditId(item.id_galeri);

    setFormData({
      judul: item.judul || "",
      deskripsi: item.deskripsi || "",
      gambar: null
    });

    setPreview(
      `http://localhost:5000${item.url_gambar}`
    );

    setTampilForm(true);
  };

  const simpanGaleri = async (e) => {
    e.preventDefault();

    if (!editId && !formData.gambar) {
      alert("Silakan pilih foto galeri terlebih dahulu.");
      return;
    }

    const dataForm = new FormData();
    dataForm.append("judul", formData.judul);
    dataForm.append("deskripsi", formData.deskripsi);

    if (formData.gambar) {
      dataForm.append("gambar", formData.gambar);
    }

    try {
      const response = await fetch(
        editId
          ? `http://localhost:5000/api/admin/galeri/${editId}`
          : "http://localhost:5000/api/admin/galeri",
        {
          method: editId ? "PUT" : "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: dataForm
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menyimpan galeri.");
      }

      alert(
        editId
          ? "Galeri berhasil diperbarui!"
          : "Foto galeri berhasil ditambahkan!"
      );

      resetForm();
      ambilGaleri();
    } catch (error) {
      alert(error.message);
    }
  };

  const hapusGaleri = async (id) => {
    const konfirmasi = window.confirm(
      "Apakah kamu yakin ingin menghapus foto ini?"
    );

    if (!konfirmasi) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/galeri/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menghapus galeri.");
      }

      alert("Foto galeri berhasil dihapus!");
      ambilGaleri();
    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
    ambilGaleri();
  }, []);

  return (
    <div className="admin-gallery-page">
      <header className="admin-gallery-header">
        <div>
          <span className="gallery-eyebrow">
            INDR’A BEAUTY STUDIO
          </span>

          <h1>Pengelolaan Galeri</h1>

          <p>
            Kelola koleksi foto dan dokumentasi Salon INDR’A.
          </p>
        </div>

        <Link
          to="/admin/dashboard"
          className="btn-back-gallery"
        >
          ← Kembali ke Dashboard
        </Link>
      </header>

      <div className="gallery-container">
        <div className="gallery-toolbar">
          <div>
            <h2>Daftar Galeri</h2>
            <p>{galeri.length} foto tersimpan</p>
          </div>

          <button
            type="button"
            className="btn-add-gallery"
            onClick={() => {
              resetForm();
              setTampilForm(true);
            }}
          >
            + Tambah Foto
          </button>
        </div>

        {tampilForm && (
          <form
            className="gallery-form"
            onSubmit={simpanGaleri}
          >
            <h2>
              {editId ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
            </h2>

            <div>
              <label>Judul Foto</label>
              <input
                type="text"
                name="judul"
                value={formData.judul}
                onChange={ubahInput}
                placeholder="Masukkan judul foto"
                required
              />
            </div>

            <div>
              <label>Deskripsi</label>
              <textarea
                name="deskripsi"
                value={formData.deskripsi}
                onChange={ubahInput}
                placeholder="Masukkan deskripsi foto"
              />
            </div>

            <div>
              <label>
                {editId ? "Ganti Foto (Opsional)" : "Pilih Foto"}
              </label>

              <input
                type="file"
                name="gambar"
                accept="image/jpeg,image/png,image/webp"
                onChange={ubahInput}
                required={!editId}
              />
            </div>

            {preview && (
              <div className="gallery-preview">
                <label>Preview Foto</label>
                <img src={preview} alt="Preview galeri" />
              </div>
            )}

            <div className="gallery-form-actions">
              <button
                type="button"
                className="btn-close-gallery"
                onClick={resetForm}
              >
                Tutup Form
              </button>

              <button
                type="submit"
                className="btn-save-gallery"
              >
                Simpan Foto
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p>Memuat data galeri...</p>
        ) : (
          <div className="gallery-table-wrapper">
            <table className="gallery-table">
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>Judul</th>
                  <th>Deskripsi</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {galeri.length > 0 ? (
                  galeri.map((item) => (
                    <tr key={item.id_galeri}>
                      <td>
                        <img
                          src={`http://localhost:5000${item.url_gambar}`}
                          alt={item.judul}
                          className="gallery-table-image"
                        />
                      </td>

                      <td>{item.judul}</td>
                      <td>{item.deskripsi || "-"}</td>

                      <td>
                        <button
                          type="button"
                          className="btn-edit-gallery"
                          onClick={() => mulaiEditGaleri(item)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn-delete-gallery"
                          onClick={() => hapusGaleri(item.id_galeri)}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4">
                      Belum ada foto galeri.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminGallery;
