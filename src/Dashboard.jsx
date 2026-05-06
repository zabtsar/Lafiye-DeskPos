import bgImage from "./assets/bg.jpg";
import { useEffect, useState } from "react";

function Dashboard() {
  const [stats, setStats] = useState({
    total_produk: 0,
    total_stok: 0,
    hampir_habis: 0,
    penjualan_hari_ini: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const data = await window.electronAPI.getDashboardStats();
      setStats(data);
    } catch (error) {
      console.log("Dashboard error:", error);
    }
  }

  const cardBase = {
    background: "white",
    padding: "22px 20px",
    borderRadius: "16px",
    border: "1px solid #E5E7EB",
    position: "relative",
    overflow: "hidden",
    flex: "1",
    minWidth: "180px"
  };

  const labelStyle = {
    fontSize: "12px",
    color: "#6B7280",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  };

  const valueStyle = {
    fontSize: "28px",
    fontWeight: "600",
    color: "#1E1B4B",
    marginTop: "10px",
    letterSpacing: "-1px"
  };

  const badgeBase = {
    display: "inline-block",
    marginTop: "10px",
    fontSize: "11px",
    padding: "3px 8px",
    borderRadius: "20px",
    fontWeight: "500"
  };

  const accentPatch = (color) => ({
    position: "absolute",
    top: 0,
    right: 0,
    width: "64px",
    height: "64px",
    borderRadius: "0 16px 0 64px",
    background: color,
    pointerEvents: "none"
  });

  return (
    <div
   style={{
    flex: 1,
    height: "100vh",
    overflowY: "auto",
    padding: "32px 28px",
    backgroundImage: `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat"
  }}
>
  
      <h1
        style={{
          fontSize: "40px",
          fontWeight: "800",
          color: "#000000",
          letterSpacing: "-0.4px"
        }}
      >
        Dashboard
      </h1>

      <p
        style={{
          fontSize: "14px",
          color: "#6B7280",
          marginTop: "4px"
        }}
      >
      </p>

      <div
        style={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          marginTop: "28px"
        }}
      >
        {/* TOTAL PRODUK */}
        <div style={cardBase}>
          <div style={accentPatch("#EDE9FE")} />
          <p style={labelStyle}>Total Produk</p>
          <p style={valueStyle}>
            {stats.total_produk}
          </p>
          <span
            style={{
              ...badgeBase,
              background: "#EDE9FE",
              color: "#5B21B6"
            }}
          >
            Semua Kategori
          </span>
        </div>

        {/* TOTAL STOK */}
        <div style={cardBase}>
          <div style={accentPatch("#FCE7F3")} />
          <p style={labelStyle}>Total Stok</p>
          <p style={valueStyle}>
            {Number(stats.total_stok).toLocaleString("id-ID")}
          </p>
          <span
            style={{
              ...badgeBase,
              background: "#FCE7F3",
              color: "#9D174D"
            }}
          >
            Unit tersedia
          </span>
        </div>

        {/* PENJUALAN HARI INI */}
        <div style={cardBase}>
          <div style={accentPatch("#D1FAE5")} />
          <p style={labelStyle}>Penjualan Hari Ini</p>
          <p
            style={{
              ...valueStyle,
              fontSize: "20px",
              marginTop: "12px"
            }}
          >
            Rp{" "}
            {Number(stats.penjualan_hari_ini).toLocaleString("id-ID")}
          </p>
          <span
            style={{
              ...badgeBase,
              background: "#D1FAE5",
              color: "#065F46"
            }}
          >
            Hari ini
          </span>
        </div>

        {/* HAMPIR HABIS */}
        <div style={cardBase}>
          <div style={accentPatch("#FEF3C7")} />
          <p style={labelStyle}>Hampir Habis</p>
          <p style={valueStyle}>
            {stats.hampir_habis}
          </p>
          <span
            style={{
              ...badgeBase,
              background: "#FEF3C7",
              color: "#92400E"
            }}
          >
            Item perlu restock
          </span>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;