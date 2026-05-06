import { useState } from "react";
import Sidebar from "./Sidebar";
import Dashboard from "./Dashboard";
import Products from "./Products";
import Transactions from "./Transactions";
import Reports from "./Reports";

function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <div
      style={{
        display: "flex",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        fontFamily: "'DM Sans', sans-serif",
        background: "#F5F3FF"
      }}
    >
      <Sidebar
        setPage={setPage}
        page={page}
      />

      <div
        style={{
          flex: 1,
          height: "100vh",
          overflowY: "auto",
          overflowX: "hidden"
        }}
      >
        {page === "dashboard" && (
          <Dashboard />
        )}

        {page === "products" && (
          <Products />
        )}

        {page === "transactions" && (
          <Transactions />
        )}

        {page === "reports" && (
          <Reports />
        )}
      </div>
    </div>
  );
}

export default App;