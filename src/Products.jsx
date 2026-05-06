import { useState, useEffect } from "react";

function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    kode_barang: "",
    nama_barang: "",
    stok: "",
    harga_jual: ""
  });

  const [editId, setEditId] = useState(null);  

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    const data = await window.electronAPI.getProducts();
    setProducts(data);
  }

  function handleEdit(product) {
  setEditId(product.id);

  setForm({
    kode_barang: product.kode_barang,
    nama_barang: product.nama_barang,
    stok: product.stok,
    harga_jual: product.harga_jual
  });
}
  async function handleSimpan() {
  if (
    !form.kode_barang ||
    !form.nama_barang ||
    !form.stok ||
    !form.harga_jual
  ) return;

  if (editId) {
    await window.electronAPI.updateProduct({
      id: editId,
      ...form
    });

    setEditId(null);
  } else {
    await window.electronAPI.addProduct(form);
  }

  setForm({
    kode_barang: "",
    nama_barang: "",
    stok: "",
    harga_jual: ""
  });

  loadProducts();
}

  async function handleHapus(id) {
  const confirmDelete = window.confirm(
    "Yakin ingin menghapus produk ini?"
  );

  if (!confirmDelete) {
    return;
  }

  await window.electronAPI.deleteProduct(id);
  loadProducts();
}

  return (
    <div style={{
      padding: "32px 28px",
      flex: 1,
      background: "#F5F3FF",
      minHeight: "100vh",
      fontFamily: "'DM Sans', sans-serif"
    }}>
      <h1 style={{ fontSize: "30px", fontWeight: "600", color: "#1E1B4B", letterSpacing: "-0.4px" }}>
        Produk
      </h1>
      

      {/* Form Tambah Produk */}
      <div style={sectionCard}>
        <h3 style={sectionTitle}>Tambah Produk</h3>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "flex-end" }}>
          <input
            placeholder="Kode Barang"
            style={inputStyle}
            value={form.kode_barang}
            onChange={(e) => setForm({ ...form, kode_barang: e.target.value })}
          />
          <input
            placeholder="Nama Barang"
            style={inputStyle}
            value={form.nama_barang}
            onChange={(e) => setForm({ ...form, nama_barang: e.target.value })}
          />
          <input
            placeholder="Stok"
            style={inputStyle}
            value={form.stok}
            onChange={(e) => setForm({ ...form, stok: e.target.value })}
          />
          <input
            placeholder="Harga Jual"
            style={inputStyle}
            value={form.harga_jual}
            onChange={(e) => setForm({ ...form, harga_jual: e.target.value })}
          />
          <button style={buttonStyle} onClick={handleSimpan}>
            Simpan
          </button>
        </div>
      </div>

      {/* Table Produk */}
      <div style={sectionCard}>
        <h3 style={sectionTitle}>Daftar Produk</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F9F7FF" }}>
              <th style={tableHead}>Kode</th>
              <th style={tableHead}>Nama</th>
              <th style={tableHead}>Stok</th>
              <th style={tableHead}>Harga</th>
              <th style={tableHead}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ ...tableCell, textAlign: "center", color: "#9CA3AF" }}>
                  Belum ada produk
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id}>
                  <td style={tableCell}>
                    <span style={codeBadge}>{p.kode_barang}</span>
                  </td>
                  <td style={tableCell}>{p.nama_barang}</td>
                  <td style={{ ...tableCell, color: "#10B981", fontWeight: "600" }}>{p.stok}</td>
                  <td style={{ ...tableCell, fontWeight: "600", color: "#1E1B4B" }}>
                    Rp {Number(p.harga_jual).toLocaleString("id-ID")}
                  </td>
                  <td style={tableCell}>
  <div
    style={{
      display: "flex",
      gap: "8px"
    }}
  >
    <button
      style={editButton}
      onClick={() => handleEdit(p)}
    >
      Edit
    </button>

    <button
      style={deleteButton}
      onClick={() => handleHapus(p.id)}
    >
      Hapus
    </button>
  </div>
</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const sectionCard = {
  marginTop: "24px",
  background: "white",
  padding: "24px",
  borderRadius: "16px",
  border: "1px solid #E5E7EB"
};

const sectionTitle = {
  fontSize: "15px",
  fontWeight: "600",
  color: "#1E1B4B",
  marginBottom: "18px"
};

const inputStyle = {
  padding: "11px 14px",
  border: "1.5px solid #E5E7EB",
  borderRadius: "10px",
  minWidth: "150px",
  fontSize: "13px",
  color: "#1E1B4B",
  background: "#FAFAFA",
  outline: "none",
  fontFamily: "'DM Sans', sans-serif"
};

const buttonStyle = {
  padding: "11px 20px",
  border: "none",
  borderRadius: "10px",
  background: "#8B5CF6",
  color: "white",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: "600",
  fontFamily: "'DM Sans', sans-serif"
};

const deleteButton = {
  padding: "6px 13px",
  border: "1px solid #FECACA",
  borderRadius: "8px",
  background: "#FEE2E2",
  color: "#EF4444",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: "600",
  fontFamily: "'DM Sans', sans-serif"
};

const editButton = {
  padding: "6px 13px",
  border: "1px solid #BFDBFE",
  borderRadius: "8px",
  background: "#DBEAFE",
  color: "#2563EB",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: "600",
  fontFamily: "'DM Sans', sans-serif"
};

const tableHead = {
  textAlign: "left",
  padding: "12px 14px",
  fontSize: "11px",
  fontWeight: "600",
  color: "#6B7280",
  textTransform: "uppercase",
  letterSpacing: "0.6px",
  borderBottom: "1px solid #E5E7EB"
};

const tableCell = {
  padding: "14px",
  fontSize: "13px",
  color: "#1E1B4B",
  borderBottom: "1px solid #F3F4F6"
};

const codeBadge = {
  fontFamily: "'DM Mono', monospace",
  fontSize: "11px",
  background: "#F3F4F6",
  padding: "3px 7px",
  borderRadius: "5px",
  color: "#374151"
};

export default Products;