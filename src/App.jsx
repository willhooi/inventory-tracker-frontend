import { useState } from "react";
import ProductApp from "./ProductApp";
import SupplierApp from "./SupplierApp";
import StockApp from "./StockApp";

function App() {
  const [view, setView] = useState("products");

  return (
    <div style={{ padding: "20px" }}>
      <h1>Simple Inventory Tracker</h1>

      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setView("products")}>Manage Products</button>
        <button onClick={() => setView("suppliers")} style={{ marginLeft: "10px" }}>
          Manage Suppliers
        </button>
        <button onClick={() => setView("stocks")} style={{ marginLeft: "10px" }}>
          Manage Stocks
        </button>
      </div>

      {view === "products" && <ProductApp />}
      {view === "suppliers" && <SupplierApp />}
      {view === "stocks" && <StockApp />}
    </div>
  );
}

export default App;
