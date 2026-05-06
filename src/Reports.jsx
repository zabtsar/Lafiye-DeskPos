import { useState, useEffect, useRef } from "react";

function Reports() {
  const [summary, setSummary] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [allTransactions, setAllTransactions] = useState([]);
  const [selectedTrx, setSelectedTrx] = useState(null);
  const [trxDetails, setTrxDetails] = useState([]);
  const printRef = useRef();

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    const trx = await window.electronAPI.getTransactions();
    setAllTransactions(trx);

    const top = await window.electronAPI.getTopProducts();
    setTopProducts(top);

    const sum = await window.electronAPI.getSalesSummary();
    setSummary(sum);
  }

  async function openStruk(trx) {
    setSelectedTrx(trx);
    const details = await window.electronAPI.getTransactionDetails(trx.id);
    setTrxDetails(details);
  }

  function closeStruk() {
    setSelectedTrx(null);
    setTrxDetails([]);
  }

  function handlePrint() {
    const content = printRef.current.innerHTML;
    const win = window.open("", "_blank");
    win.document.write(`
      <html><head><title>Struk</title>
      <style>
        body { font-family: monospace; font-size: 12px; width: 280px; margin: 0 auto; padding: 10px; }
        hr { border: 1px dashed #000; }
        .row { display: flex; justify-content: space-between; }
        h2 { text-align: center; margin: 0; }
        p { margin: 2px 0; }
        .center { text-align: center; }
      </style>
      </head><body>${content}</body></html>
    `);
    win.document.close();
    win.print();
  }

  // Simple bar chart using divs
  const maxVal = summary.length > 0 ? Math.max(...summary.map((s) => s.total)) : 1;

  const totalPenjualan = summary.reduce((sum, s) => sum + s.total, 0);
  const totalTransaksi = allTransactions.length;
  const rataHari = summary.length > 0 ? Math.round(totalPenjualan / summary.length) : 0;

  return (
    <div style={{
      padding: "32px 28px",
      flex: 1,
      background: "#F5F3FF",
      minHeight: "100vh",
      fontFamily: "'DM Sans', sans-serif"
    }}>
      <h1 style={{ fontSize: "22px", fontWeight: "600", color: "#1E1B4B", letterSpacing: "-0.4px" }}>
        Laporan
      </h1>
      <p style={{ fontSize: "14px", color: "#6B7280", marginTop: "4px" }}>Ringkasan penjualan & analitik</p>

      {/* Summary Cards */}
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginTop: "24px" }}>
        {[
          { label: "Total Penjualan", value: `Rp ${totalPenjualan.toLocaleString("id-ID")}`, color: "#EDE9FE", accent: "#7C3AED" },
          { label: "Total Transaksi", value: totalTransaksi, color: "#D1FAE5", accent: "#065F46" },
          { label: "Rata-rata/Hari", value: `Rp ${rataHari.toLocaleString("id-ID")}`, color: "#FEF3C7", accent: "#92400E" },
        ].map((card) => (
          <div key={card.label} style={{
            background: "white", padding: "20px", borderRadius: "16px",
            border: "1px solid #E5E7EB", flex: "1", minWidth: "180px"
          }}>
            <p style={{ fontSize: "12px", color: "#6B7280", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              {card.label}
            </p>
            <p style={{ fontSize: "20px", fontWeight: "700", color: "#1E1B4B", marginTop: "8px" }}>{card.value}</p>
            <span style={{ fontSize: "11px", padding: "3px 8px", borderRadius: "20px", background: card.color, color: card.accent, fontWeight: "600" }}>
              {summary.length} hari
            </span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: "20px", marginTop: "24px" }}>

        {/* Chart Penjualan Per Hari */}
        <div style={{ ...sectionCard, flex: 2 }}>
          <h3 style={sectionTitle}>Penjualan Per Hari</h3>
          {summary.length === 0 ? (
            <div style={{ textAlign: "center", color: "#9CA3AF", padding: "30px 0", fontSize: "13px" }}>Belum ada data</div>
          ) : (
            <div style={{ display: "flex", alignItems: "flex-end", gap: "6px", height: "160px", overflowX: "auto", paddingBottom: "8px" }}>
              {summary.slice(-14).map((s) => (
                <div key={s.tanggal} style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: "40px" }}>
                  <div style={{ fontSize: "9px", color: "#9CA3AF", marginBottom: "4px" }}>
                    Rp{Math.round(s.total / 1000)}k
                  </div>
                  <div style={{
                    width: "28px",
                    height: `${Math.max(8, (s.total / maxVal) * 120)}px`,
                    background: "linear-gradient(180deg, #A78BFA, #8B5CF6)",
                    borderRadius: "6px 6px 0 0",
                    transition: "height 0.3s"
                  }} />
                  <div style={{ fontSize: "9px", color: "#6B7280", marginTop: "4px", textAlign: "center" }}>
                    {new Date(s.tanggal).toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit" })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Produk Terlaris */}
        <div style={{ ...sectionCard, flex: 1 }}>
          <h3 style={sectionTitle}>Produk Terlaris</h3>
          {topProducts.length === 0 ? (
            <div style={{ textAlign: "center", color: "#9CA3AF", padding: "30px 0", fontSize: "13px" }}>Belum ada data</div>
          ) : (
            topProducts.slice(0, 5).map((p, i) => (
              <div key={p.nama_barang} style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "8px 0", borderBottom: i < 4 ? "1px solid #F3F4F6" : "none"
              }}>
                <div style={{
                  width: "24px", height: "24px", borderRadius: "50%",
                  background: ["#EDE9FE", "#D1FAE5", "#FEF3C7", "#DBEAFE", "#FCE7F3"][i],
                  color: ["#7C3AED", "#065F46", "#92400E", "#1E40AF", "#9D174D"][i],
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "11px", fontWeight: "700", flexShrink: 0
                }}>{i + 1}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "12px", fontWeight: "600", color: "#1E1B4B" }}>{p.nama_barang}</div>
                  <div style={{ fontSize: "11px", color: "#9CA3AF" }}>{p.total_qty} terjual</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Tabel Transaksi + Cetak Struk */}
      <div style={{ ...sectionCard, marginTop: "24px" }}>
        <h3 style={sectionTitle}>Daftar Transaksi</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F9F7FF" }}>
              <th style={tableHead}>Invoice</th>
              <th style={tableHead}>Tanggal</th>
              <th style={tableHead}>Total</th>
              <th style={tableHead}>Metode</th>
              <th style={tableHead}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {allTransactions.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ ...tableCell, textAlign: "center", color: "#9CA3AF" }}>Belum ada transaksi</td>
              </tr>
            ) : (
              allTransactions.map((t) => (
                <tr key={t.id}>
                  <td style={tableCell}><span style={codeBadge}>{t.no_invoice}</span></td>
                  <td style={{ ...tableCell, fontSize: "12px", color: "#6B7280" }}>
                    {new Date(t.tanggal).toLocaleString("id-ID")}
                  </td>
                  <td style={{ ...tableCell, fontWeight: "600" }}>
                    Rp {Number(t.total_harga).toLocaleString("id-ID")}
                  </td>
                  <td style={tableCell}>
                    <span style={{
                      padding: "3px 8px", borderRadius: "20px", fontSize: "11px", fontWeight: "600",
                      background: t.metode_pembayaran === "Tunai" ? "#D1FAE5" : t.metode_pembayaran === "Transfer" ? "#DBEAFE" : "#FEF3C7",
                      color: t.metode_pembayaran === "Tunai" ? "#065F46" : t.metode_pembayaran === "Transfer" ? "#1E40AF" : "#92400E"
                    }}>
                      {t.metode_pembayaran}
                    </span>
                  </td>
                  <td style={tableCell}>
                    <button onClick={() => openStruk(t)} style={{
                      padding: "5px 12px", borderRadius: "8px", border: "none",
                      background: "#EDE9FE", color: "#7C3AED", fontWeight: "600",
                      fontSize: "12px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif"
                    }}>
                      🖨 Struk
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Struk */}
      {selectedTrx && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999
        }}>
          <div style={{
            background: "white", borderRadius: "16px", padding: "32px",
            width: "360px", maxHeight: "80vh", overflowY: "auto",
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)"
          }}>
            <div ref={printRef}>
  <h2
    style={{
      textAlign: "center",
      fontSize: "16px",
      margin: "0 0 4px"
    }}
  >
    KASIR POS
  </h2>

  <p
    style={{
      textAlign: "center",
      fontSize: "11px",
      color: "#6B7280",
      margin: "0 0 12px"
    }}
  >
    {new Date(selectedTrx.tanggal).toLocaleString("id-ID")}
  </p>

  <hr style={{ border: "1px dashed #E5E7EB" }} />

  <p style={{ fontSize: "12px" }}>
    Invoice:
    <b> {selectedTrx.no_invoice}</b>
  </p>

  <hr style={{ border: "1px dashed #E5E7EB" }} />

  {trxDetails.map((d) => (
    <div
      key={d.id}
      style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: "10px",
        fontSize: "12px"
      }}
    >
      <div>
        <div style={{ fontWeight: "600" }}>
          {d.nama_barang}
        </div>

        <div style={{ color: "#6B7280" }}>
          {d.qty} x Rp{" "}
          {Number(d.harga_satuan).toLocaleString("id-ID")}
        </div>
      </div>

      <div style={{ fontWeight: "600" }}>
        Rp{" "}
        {Number(d.subtotal).toLocaleString("id-ID")}
      </div>
    </div>
  ))}

  <hr style={{ border: "1px dashed #E5E7EB" }} />

  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      fontWeight: "700",
      fontSize: "14px"
    }}
  >
    <span>Total</span>
    <span>
      Rp{" "}
      {Number(selectedTrx.total_harga).toLocaleString("id-ID")}
    </span>
  </div>

  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      fontSize: "12px",
      marginTop: "4px"
    }}
  >
    <span>
      Bayar ({selectedTrx.metode_pembayaran})
    </span>

    <span>
      Rp{" "}
      {Number(selectedTrx.bayar).toLocaleString("id-ID")}
    </span>
  </div>

  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      fontSize: "12px"
    }}
  >
    <span>Kembalian</span>

    <span>
      Rp{" "}
      {Number(selectedTrx.kembalian).toLocaleString("id-ID")}
    </span>
  </div>

  <hr style={{ border: "1px dashed #E5E7EB" }} />

  <p
    style={{
      textAlign: "center",
      fontSize: "11px",
      color: "#6B7280"
    }}
  >
    Terima kasih 🙏
  </p>
</div>

            <div style={{ display: "flex", gap: "8px", marginTop: "20px" }}>
              <button onClick={handlePrint} style={{
                flex: 1, padding: "11px", borderRadius: "10px", border: "none",
                background: "#8B5CF6", color: "white", fontWeight: "600",
                fontSize: "13px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif"
              }}>🖨 Cetak Struk</button>
              <button onClick={closeStruk} style={{
                flex: 1, padding: "11px", borderRadius: "10px",
                border: "1px solid #E5E7EB", background: "white",
                fontWeight: "600", fontSize: "13px", cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif"
              }}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const sectionCard = { background: "white", padding: "24px", borderRadius: "16px", border: "1px solid #E5E7EB" };
const sectionTitle = { fontSize: "15px", fontWeight: "600", color: "#1E1B4B", marginBottom: "16px" };
const tableHead = { textAlign: "left", padding: "10px 12px", fontSize: "11px", fontWeight: "600", color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.6px", borderBottom: "1px solid #E5E7EB" };
const tableCell = { padding: "12px", fontSize: "13px", color: "#1E1B4B", borderBottom: "1px solid #F3F4F6" };
const codeBadge = { fontFamily: "'DM Mono', monospace", fontSize: "11px", background: "#F3F4F6", padding: "3px 7px", borderRadius: "5px", color: "#374151" };

export default Reports;