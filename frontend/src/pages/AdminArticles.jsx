import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import "./AdminArticles.css";

function AdminArticles() {
  const [artikel, setArtikel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tampilForm, setTampilForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    judul: "",
    isi_artikel: "",
    tanggal_publikasi: "",
    status: "Draft"
  });

  const token = sessionStorage.getItem("adminToken");

  const ambilArtikel = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/artikel",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Gagal mengambil data artikel.");
      }

      const data = await response.json();
      setArtikel(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

const uploadGambarArtikel = async (quill) => {
  const input = document.createElement("input");

  input.setAttribute("type", "file");
  input.setAttribute("accept", "image/jpeg,image/png,image/webp");
  input.click();

  input.onchange = async () => {
    const file = input.files[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 5 MB.");
      return;
    }

    const formDataUpload = new FormData();
    formDataUpload.append("gambar_artikel", file);

    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/artikel/upload-gambar",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formDataUpload
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengunggah gambar.");
      }

      const range = quill.getSelection(true);

      if (range) {
        quill.insertEmbed(range.index, "image", data.url);
        quill.setSelection(range.index + 1);
      }

    } catch (error) {
      alert(error.message);
    }
  };
};

  const ubahInput = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      judul: "",
      isi_artikel: "",
      tanggal_publikasi: "",
      status: "Draft"
    });

    setEditId(null);
    setTampilForm(false);
  };

  const mulaiEditArtikel = (item) => {
    setEditId(item.id_artikel);

    setFormData({
      judul: item.judul || "",
      isi_artikel: item.isi_artikel || "",
      tanggal_publikasi: item.tanggal_publikasi
        ? item.tanggal_publikasi.substring(0, 10)
        : "",
      status: item.status || "Draft"
    });

    setTampilForm(true);
  };

  const simpanArtikel = async (e) => {
    e.preventDefault();

    if (formData.status === "Terbit" && !formData.tanggal_publikasi) {
      alert("Artikel yang diterbitkan wajib memiliki tanggal publikasi.");
      return;
    }

    try {
      const response = await fetch(
        editId
          ? `http://localhost:5000/api/admin/artikel/${editId}`
          : "http://localhost:5000/api/admin/artikel",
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
        throw new Error(data.message || "Gagal menyimpan artikel.");
      }

      alert(
        editId
          ? "Artikel berhasil diperbarui!"
          : "Artikel berhasil ditambahkan!"
      );

      resetForm();
      ambilArtikel();
    } catch (error) {
      alert(error.message);
    }
  };

  const hapusArtikel = async (id) => {
    const konfirmasi = window.confirm(
      "Apakah kamu yakin ingin menghapus artikel ini?"
    );

    if (!konfirmasi) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/artikel/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menghapus artikel.");
      }

      alert("Artikel berhasil dihapus!");
      ambilArtikel();
    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
    ambilArtikel();
  }, []);

  return (
    <div className="admin-articles-page">
      <header className="admin-articles-header">
        <div>
          <span className="articles-eyebrow">
            INDR’A Hair STUDIO
          </span>

          <h1>Pengelolaan Artikel</h1>

          <p>
            Kelola artikel dan informasi seputar Salon INDR’A.
          </p>
        </div>

        <Link
          to="/admin/dashboard"
          className="btn-back-articles"
        >
          ← Kembali ke Dashboard
        </Link>
      </header>

      <div className="articles-container">
        <div className="articles-toolbar">
          <div>
            <h2>Daftar Artikel</h2>
            <p>{artikel.length} artikel tersimpan</p>
          </div>

          <button
            type="button"
            className="btn-add-articles"
            onClick={() => {
              resetForm();
              setTampilForm(true);
            }}
          >
            + Tambah Artikel
          </button>
        </div>

        {tampilForm && (
          <form
            className="articles-form"
            onSubmit={simpanArtikel}
          >
            <h2>
              {editId ? "Edit Artikel" : "Tambah Artikel"}
            </h2>

            <div>
              <label>Judul Artikel</label>
              <input
                type="text"
                name="judul"
                value={formData.judul}
                onChange={ubahInput}
                placeholder="Masukkan judul artikel"
                maxLength="100"
                required
              />
            </div>

            <div className="artikel-editor-wrapper">
              <label>Isi Artikel</label>
              <ReactQuill
                theme="snow"
                value={formData.isi_artikel}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    isi_artikel: value
                  }))
                }
                placeholder="Tuliskan isi artikel..."
                modules={{
                  toolbar: {
                    container: [
                      [{ header: [1, 2, 3, false] }],
                      ["bold", "italic", "underline"],
                      [{ list: "ordered" }, { list: "bullet" }],
                      [{ align: [] }],
                      ["link", "image"],
                      ["clean"]
                    ],
                    handlers: {
                      image: function () {
                        const quill = this.quill;
                        uploadGambarArtikel(quill);
                      }
                    }
                  }
                }}
              />
            </div>

            <div>
              <label>Tanggal Publikasi</label>
              <input
                type="date"
                name="tanggal_publikasi"
                value={formData.tanggal_publikasi}
                onChange={ubahInput}
              />
            </div>

            <div>
              <label>Status Artikel</label>
              <select
                name="status"
                value={formData.status}
                onChange={ubahInput}
                required
              >
                <option value="Draft">Draft</option>
                <option value="Terbit">Terbit</option>
              </select>
            </div>

            <div className="articles-form-actions">
              <button
                type="button"
                className="btn-close-articles"
                onClick={resetForm}
              >
                Tutup Form
              </button>

              <button
                type="submit"
                className="btn-save-articles"
              >
                Simpan Artikel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p>Memuat data artikel...</p>
        ) : (
          <div className="articles-table-wrapper">
            <table className="articles-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Judul Artikel</th>
                  <th>Tanggal Publikasi</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {artikel.length > 0 ? (
                  artikel.map((item, index) => (
                    <tr key={item.id_artikel}>
                      <td>{index + 1}</td>
                      <td>{item.judul}</td>
                      <td>
                        {item.tanggal_publikasi
                          ? new Date(
                              item.tanggal_publikasi
                            ).toLocaleDateString("id-ID")
                          : "-"}
                      </td>
                      <td>
                        <span
                          className={`article-status ${
                            item.status === "Terbit"
                              ? "status-published"
                              : "status-draft"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-edit-articles"
                          onClick={() => mulaiEditArtikel(item)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn-delete-articles"
                          onClick={() => hapusArtikel(item.id_artikel)}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5">
                      Belum ada artikel.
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

export default AdminArticles;
