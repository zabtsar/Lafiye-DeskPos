import { useState, useEffect } from "react";

function Transactions() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [bayar, setBayar] = useState("");
  const [metode, setMetode] = useState("Tunai");
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState("kasir"); // "kasir" | "history"
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadProducts();
    loadHistory();
  }, []);

  async function loadProducts() {
    const data = await window.electronAPI.getProducts();
    setProducts(data);
  }

  async function loadHistory() {
    const data = await window.electronAPI.getTransactions();
    setHistory(data);
  }

  const filtered = products.filter(
    (p) =>
      p.nama_barang.toLowerCase().includes(search.toLowerCase()) ||
      p.kode_barang.includes(search)
  );

  function addToCart(product) {
    setCart((prev) => {
      const exist = prev.find((c) => c.id === product.id);
      if (exist) {
        if (exist.qty >= product.stok) return prev;
        return prev.map((c) =>
          c.id === product.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      if (product.stok === 0) return prev;
      return [...prev, { ...product, qty: 1 }];
    });
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((c) => c.id !== id));
  }

  function changeQty(id, val) {
    const num = parseInt(val) || 1;
    const product = products.find((p) => p.id === id);
    setCart((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, qty: Math.min(Math.max(1, num), product.stok) } : c
      )
    );
  }

  const totalHarga = cart.reduce((sum, c) => sum + c.harga_jual * c.qty, 0);
  const kembalian = (parseInt(bayar) || 0) - totalHarga;

  async function handleBayar() {
    if (cart.length === 0) return;
    if (metode === "Tunai" && (parseInt(bayar) || 0) < totalHarga) return;

    const payload = {
      cart,
      total_harga: totalHarga,
      total_diskon: 0,
      total_bayar: totalHarga,
      bayar: metode === "Tunai" ? parseInt(bayar) : totalHarga,
      kembalian: metode === "Tunai" ? kembalian : 0,
      metode_pembayaran: metode,
    };

    await window.electronAPI.addTransaction(payload);
    setCart([]);
    setBayar("");
    setSuccessMsg("Transaksi berhasil! 🎉");
    setTimeout(() => setSuccessMsg(""), 3000);
    loadProducts();
    loadHistory();
  }

  return (
    <div style={{
      padding: "32px 28px",
      flex: 1,
      background: "#F5F3FF",
      minHeight: "100vh",
      fontFamily: "'DM Sans', sans-serif"
    }}>
      <h1 style={{ fontSize: "22px", fontWeight: "600", color: "#1E1B4B", letterSpacing: "-0.4px" }}>
        Transaksi
      </h1>

      {/* Tab */}
      <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
        {["kasir", "history"].map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: "8px 20px",
            borderRadius: "10px",
            border: "none",
            cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: "600",
            fontSize: "13px",
            background: tab === t ? "#8B5CF6" : "white",
            color: tab === t ? "white" : "#6B7280",
            border: tab === t ? "none" : "1px solid #E5E7EB"
          }}>
            {t === "kasir" ? "🛒 Kasir" : "📋 Riwayat"}
          </button>
        ))}
      </div>

      {successMsg && (
        <div style={{
          marginTop: "16px", padding: "12px 16px",
          background: "#D1FAE5", borderRadius: "10px",
          color: "#065F46", fontWeight: "600", fontSize: "14px"
        }}>
          {successMsg}
        </div>
      )}

      {/* KASIR TAB */}
      {tab === "kasir" && (
        <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>

          {/* Product List */}
          <div style={{ flex: 1 }}>
            <div style={sectionCard}>
              <h3 style={sectionTitle}>Pilih Produk</h3>
              <input
                placeholder="Cari kode / nama produk..."
                style={{ ...inputStyle, width: "100%", marginBottom: "14px" }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div style={{ maxHeight: "380px", overflowY: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#F9F7FF" }}>
                      <th style={tableHead}>Produk</th>
                      <th style={tableHead}>Stok</th>
                      <th style={tableHead}>Harga</th>
                      <th style={tableHead}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p) => (
                      <tr key={p.id}>
                        <td style={tableCell}>
                          <div style={{ fontWeight: "600", fontSize: "13px" }}>{p.nama_barang}</div>
                          <div style={{ fontSize: "11px", color: "#9CA3AF" }}>{p.kode_barang}</div>
                        </td>
                        <td style={{ ...tableCell, color: p.stok < 5 ? "#EF4444" : "#10B981", fontWeight: "600" }}>
                          {p.stok}
                        </td>
                        <td style={{ ...tableCell, fontWeight: "600" }}>
                          Rp {Number(p.harga_jual).toLocaleString("id-ID")}
                        </td>
                        <td style={tableCell}>
                          <button
                            onClick={() => addToCart(p)}
                            disabled={p.stok === 0}
                            style={{
                              padding: "5px 12px",
                              borderRadius: "8px",
                              border: "none",
                              background: p.stok === 0 ? "#F3F4F6" : "#EDE9FE",
                              color: p.stok === 0 ? "#9CA3AF" : "#7C3AED",
                              fontWeight: "600",
                              fontSize: "12px",
                              cursor: p.stok === 0 ? "default" : "pointer",
                              fontFamily: "'DM Sans', sans-serif"
                            }}
                          >
                            + Tambah
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Cart */}
          <div style={{ width: "340px", flexShrink: 0 }}>
            <div style={sectionCard}>
              <h3 style={sectionTitle}>Keranjang</h3>

              {cart.length === 0 ? (
                <div style={{ textAlign: "center", color: "#9CA3AF", padding: "30px 0", fontSize: "13px" }}>
                  Belum ada produk dipilih
                </div>
              ) : (
                cart.map((c) => (
                  <div key={c.id} style={{
                    display: "flex", alignItems: "center", gap: "8px",
                    padding: "10px 0", borderBottom: "1px solid #F3F4F6"
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "13px", fontWeight: "600", color: "#1E1B4B" }}>{c.nama_barang}</div>
                      <div style={{ fontSize: "12px", color: "#6B7280" }}>
                        Rp {Number(c.harga_jual).toLocaleString("id-ID")}
                      </div>
                    </div>
                    <input
                      type="number"
                      value={c.qty}
                      onChange={(e) => changeQty(c.id, e.target.value)}
                      style={{
                        width: "48px", padding: "4px 6px",
                        border: "1.5px solid #E5E7EB", borderRadius: "8px",
                        textAlign: "center", fontSize: "13px",
                        fontFamily: "'DM Sans', sans-serif"
                      }}
                    />
                    <div style={{ fontSize: "12px", fontWeight: "600", color: "#1E1B4B", minWidth: "80px", textAlign: "right" }}>
                      Rp {(c.harga_jual * c.qty).toLocaleString("id-ID")}
                    </div>
                    <button onClick={() => removeFromCart(c.id)} style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "#EF4444", fontSize: "16px", padding: "0 2px"
                    }}>×</button>
                  </div>
                ))
              )}

              {/* Total */}
              <div style={{ marginTop: "16px", padding: "14px", background: "#F9F7FF", borderRadius: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ fontSize: "13px", color: "#6B7280" }}>Total</span>
                  <span style={{ fontWeight: "700", fontSize: "16px", color: "#1E1B4B" }}>
                    Rp {totalHarga.toLocaleString("id-ID")}
                  </span>
                </div>

                {/* Metode */}
                <div style={{ display: "flex", gap: "6px", marginBottom: "10px" }}>
                  {["Tunai", "Transfer", "QRIS"].map((m) => (
                    <button key={m} onClick={() => setMetode(m)} style={{
                      flex: 1, padding: "6px", borderRadius: "8px",
                      border: "none", cursor: "pointer",
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: "12px", fontWeight: "600",
                      background: metode === m ? "#8B5CF6" : "#EDE9FE",
                      color: metode === m ? "white" : "#7C3AED"
                    }}>{m}</button>
                  ))}
                </div>

                {metode === "Tunai" && (
                  <>
                    <input
                      placeholder="Jumlah bayar"
                      type="number"
                      value={bayar}
                      onChange={(e) => setBayar(e.target.value)}
                      style={{ ...inputStyle, width: "100%", marginBottom: "8px" }}
                    />
                    {bayar && (
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                        <span style={{ color: "#6B7280" }}>Kembalian</span>
                        <span style={{ fontWeight: "700", color: kembalian >= 0 ? "#10B981" : "#EF4444" }}>
                          Rp {kembalian.toLocaleString("id-ID")}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>

              <button
                onClick={handleBayar}
                disabled={cart.length === 0 || (metode === "Tunai" && (parseInt(bayar) || 0) < totalHarga)}
                style={{
                  width: "100%", marginTop: "12px",
                  padding: "13px", borderRadius: "12px", border: "none",
                  background: cart.length === 0 || (metode === "Tunai" && (parseInt(bayar) || 0) < totalHarga)
                    ? "#E5E7EB" : "#8B5CF6",
                  color: cart.length === 0 || (metode === "Tunai" && (parseInt(bayar) || 0) < totalHarga)
                    ? "#9CA3AF" : "white",
                  fontWeight: "700", fontSize: "15px",
                  cursor: "pointer", fontFamily: "'DM Sans', sans-serif"
                }}
              >
                Bayar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HISTORY TAB */}
      {tab === "history" && (
        <div style={{ marginTop: "20px" }}>
          <div style={sectionCard}>
            <h3 style={sectionTitle}>Riwayat Transaksi</h3>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#F9F7FF" }}>
                  <th style={tableHead}>No. Invoice</th>
                  <th style={tableHead}>Tanggal</th>
                  <th style={tableHead}>Total</th>
                  <th style={tableHead}>Bayar</th>
                  <th style={tableHead}>Kembalian</th>
                  <th style={tableHead}>Metode</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ ...tableCell, textAlign: "center", color: "#9CA3AF" }}>
                      Belum ada transaksi
                    </td>
                  </tr>
                ) : (
                  history.map((t) => (
                    <tr key={t.id}>
                      <td style={tableCell}><span style={codeBadge}>{t.no_invoice}</span></td>
                      <td style={{ ...tableCell, fontSize: "12px", color: "#6B7280" }}>
                        {new Date(t.tanggal).toLocaleString("id-ID")}
                      </td>
                      <td style={{ ...tableCell, fontWeight: "600" }}>
                        Rp {Number(t.total_harga).toLocaleString("id-ID")}
                      </td>
                      <td style={tableCell}>Rp {Number(t.bayar).toLocaleString("id-ID")}</td>
                      <td style={tableCell}>Rp {Number(t.kembalian).toLocaleString("id-ID")}</td>
                      <td style={tableCell}>
                        <span style={{
                          padding: "3px 8px", borderRadius: "20px", fontSize: "11px", fontWeight: "600",
                          background: t.metode_pembayaran === "Tunai" ? "#D1FAE5" : t.metode_pembayaran === "Transfer" ? "#DBEAFE" : "#FEF3C7",
                          color: t.metode_pembayaran === "Tunai" ? "#065F46" : t.metode_pembayaran === "Transfer" ? "#1E40AF" : "#92400E"
                        }}>
                          {t.metode_pembayaran}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

const sectionCard = { background: "white", padding: "24px", borderRadius: "16px", border: "1px solid #E5E7EB" };
const sectionTitle = { fontSize: "15px", fontWeight: "600", color: "#1E1B4B", marginBottom: "16px" };
const inputStyle = { padding: "11px 14px", border: "1.5px solid #E5E7EB", borderRadius: "10px", fontSize: "13px", color: "#1E1B4B", background: "#FAFAFA", outline: "none", fontFamily: "'DM Sans', sans-serif" };
const tableHead = { textAlign: "left", padding: "10px 12px", fontSize: "11px", fontWeight: "600", color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.6px", borderBottom: "1px solid #E5E7EB" };
const tableCell = { padding: "12px", fontSize: "13px", color: "#1E1B4B", borderBottom: "1px solid #F3F4F6" };
const codeBadge = { fontFamily: "'DM Mono', monospace", fontSize: "11px", background: "#F3F4F6", padding: "3px 7px", borderRadius: "5px", color: "#374151" };

export default Transactions;