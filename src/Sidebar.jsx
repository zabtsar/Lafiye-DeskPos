import { useState } from "react";

function Sidebar({ setPage, page }) {
  const [isOpen, setIsOpen] = useState(true);

  const menuStyle = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "14px 16px",
    borderRadius: "14px",
    cursor: "pointer",
    marginBottom: "10px",
    color: "#E5E7EB",
    fontSize: "14px",
    fontWeight: "500",
    transition: "all 0.25s ease"
  };

  const activeMenu = {
    ...menuStyle,
    background: "rgba(255,255,255,0.10)",
    border: "1px solid rgba(255,255,255,0.08)",
    color: "#ffffff"
  };

  return (
    <div
      style={{
        width: isOpen ? "260px" : "78px",
        height: "100vh",
        background: "#0B0B0F",
        color: "white",
        transition: "all 0.3s ease",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        padding: "20px 14px",
        boxSizing: "border-box",
        overflow: "hidden"
      }}
    >
      {/* TOP AREA */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: isOpen
            ? "space-between"
            : "center",
          marginBottom: "28px"
        }}
      >
        {/* LOGO */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px"
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              background: "#f8f8f8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "700",
              fontSize: "25px",
              fontColor: "#000000"
            }}
          >
           <p style={{ color: "#000000" }}>L</p>
          </div>

          {isOpen && (
            <div>
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: "700",
                  letterSpacing: "-0.4px"
                }}
              >
                LAFIYE'S
              </div>

              <div
                style={{
                  fontSize: "11px",
                  color: "#9CA3AF",
                  marginTop: "2px"
                }}
              >
                
              </div>
            </div>
          )}
        </div>

        {/* BURGER */}
        <div
          onClick={() =>
            setIsOpen(!isOpen)
          }
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "12px",
            background: "#111827",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: "20px",
            flexShrink: 0
          }}
        >
          ☰
        </div>
      </div>

      {/* LINE */}
      <div
        style={{
          height: "1px",
          background:
            "rgba(255,255,255,0.06)",
          marginBottom: "24px"
        }}
      />

      {/* MENU */}
      <div style={{ flex: 1 }}>
        <div
          style={
            page === "dashboard"
              ? activeMenu
              : menuStyle
          }
          onClick={() =>
            setPage("dashboard")
          }
        >
          <span>🏠</span>
          {isOpen && "Dashboard"}
        </div>

        <div
          style={
            page === "products"
              ? activeMenu
              : menuStyle
          }
          onClick={() =>
            setPage("products")
          }
        >
          <span>📦</span>
          {isOpen && "Products"}
        </div>

        <div
          style={
            page ===
            "transactions"
              ? activeMenu
              : menuStyle
          }
          onClick={() =>
            setPage(
              "transactions"
            )
          }
        >
          <span>🛒</span>
          {isOpen &&
            "Transactions"}
        </div>

        <div
          style={
            page === "reports"
              ? activeMenu
              : menuStyle
          }
          onClick={() =>
            setPage("reports")
          }
        >
          <span>📊</span>
          {isOpen && "Reports"}
        </div>
      </div>

      {/* FOOTER */}
      {isOpen && (
        <div
          style={{
            fontSize: "12px",
            color: "#6B7280",
            padding: "10px 4px 0"
          }}
        >
          Version 1.0.0
        </div>
      )}
    </div>
  );
}

export default Sidebar;