
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./AdminFAQ.css";

const API_URL = "http://localhost:5000";

function AdminFAQ() {
    const [faq, setFaq] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tampilForm, setTampilForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({
        pertanyaan: "",
        jawaban: ""
    });

    const token = sessionStorage.getItem("adminToken");

    const ambilFAQ = async () => {
        try {
            const response = await fetch(`${API_URL}/api/admin/faq`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error("Gagal mengambil data FAQ.");
            }

            const data = await response.json();
            setFaq(data);
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        ambilFAQ();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setFormData({
            pertanyaan: "",
            jawaban: ""
        });
        setEditId(null);
        setTampilForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const url = editId
            ? `${API_URL}/api/admin/faq/${editId}`
            : `${API_URL}/api/admin/faq`;

        try {
            const response = await fetch(url, {
                method: editId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Gagal menyimpan FAQ.");
            }

            alert(data.message);
            resetForm();
            ambilFAQ();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleEdit = (item) => {
        setEditId(item.id_faq);
        setFormData({
            pertanyaan: item.pertanyaan,
            jawaban: item.jawaban
        });
        setTampilForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Yakin ingin menghapus FAQ ini?")) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/admin/faq/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Gagal menghapus FAQ.");
            }

            alert(data.message);
            ambilFAQ();
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <div className="admin-faq-page">
            <div className="admin-faq-header">
                <div>
                    <p className="admin-faq-brand">INDR’A Hair STUDIO</p>
                    <h1>Pengelolaan FAQ</h1>
                    <p>Kelola pertanyaan dan jawaban yang ditampilkan pada website salon.</p>
                </div>

                <Link to="/admin/dashboard" className="faq-back-button">
                    Kembali ke Dashboard
                </Link>
            </div>

            <div className="admin-faq-content">
                <div className="faq-content-header">
                    <div>
                        <h2>Daftar FAQ</h2>
                        <p>Total {faq.length} pertanyaan</p>
                    </div>

                    <button
                        className="faq-add-button"
                        onClick={() => {
                            resetForm();
                            setTampilForm(true);
                        }}
                    >
                        + Tambah FAQ
                    </button>
                </div>

                {tampilForm && (
                    <form className="faq-form" onSubmit={handleSubmit}>
                        <h3>{editId ? "Edit FAQ" : "Tambah FAQ"}</h3>

                        <label>Pertanyaan</label>
                        <textarea
                            name="pertanyaan"
                            value={formData.pertanyaan}
                            onChange={handleChange}
                            placeholder="Masukkan pertanyaan"
                            rows="3"
                            required
                        />

                        <label>Jawaban</label>
                        <textarea
                            name="jawaban"
                            value={formData.jawaban}
                            onChange={handleChange}
                            placeholder="Masukkan jawaban"
                            rows="5"
                            required
                        />

                        <div className="faq-form-actions">
                            <button type="submit" className="faq-save-button">
                                {editId ? "Simpan Perubahan" : "Simpan FAQ"}
                            </button>

                            <button
                                type="button"
                                className="faq-cancel-button"
                                onClick={resetForm}
                            >
                                Batal
                            </button>
                        </div>
                    </form>
                )}

                {loading ? (
                    <p className="faq-message">Memuat data FAQ...</p>
                ) : faq.length === 0 ? (
                    <p className="faq-message">Belum ada data FAQ.</p>
                ) : (
                    <div className="faq-table-wrapper">
                        <table className="faq-table">
                            <thead>
                                <tr>
                                    <th>No.</th>
                                    <th>Pertanyaan</th>
                                    <th>Jawaban</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {faq.map((item, index) => (
                                    <tr key={item.id_faq}>
                                        <td>{index + 1}</td>
                                        <td>{item.pertanyaan}</td>
                                        <td>{item.jawaban}</td>
                                        <td>
                                            <div className="faq-action-buttons">
                                                <button
                                                    className="faq-edit-button"
                                                    onClick={() => handleEdit(item)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="faq-delete-button"
                                                    onClick={() => handleDelete(item.id_faq)}
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminFAQ;
