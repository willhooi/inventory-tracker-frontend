import { useEffect, useState } from "react";
import axios from "axios";
import { Table, Button, Form, Row, Col } from "react-bootstrap";

const API_BASE = "http://localhost:8080";

export default function StockApp() {
  const [stocks, setStocks] = useState([]);
  const [products, setProducts] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [adjustValues, setAdjustValues] = useState({});
  const [form, setForm] = useState({
    productId: "",
    quantityOnHand: 0,
    reorderLevel: 0,
  });
  const [error, setError] = useState(""); 

  useEffect(() => {
    fetchStocks();
    fetchProducts();
    fetchLowStockItems();
  }, []);

  const fetchStocks = async () => {
    const res = await axios.get(`${API_BASE}/stocks`);
    setStocks(res.data);
  };

  const fetchLowStockItems = async () => {
    const res = await axios.get(`${API_BASE}/notifications/low-stock`);
    setLowStockItems(res.data);
  };

  const fetchProducts = async () => {
    const res = await axios.get(`${API_BASE}/products`);
    setProducts(res.data);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const createStock = async () => {
    if (!form.productId) return;

    try {
      await axios.post(`${API_BASE}/stocks/${form.productId}/products`, {
        quantityOnHand: Number(form.quantityOnHand),
        reorderLevel: Number(form.reorderLevel),
      });

      setForm({ productId: "", quantityOnHand: 0, reorderLevel: 0 });
      setError(""); 
      await Promise.all([fetchStocks(), fetchLowStockItems()]);
      document.getElementById("stockTable")?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      if (err.response?.status === 400 || err.response?.status === 409) {
        setError(err.response.data?.message || "Stock already exists for this product.");
      } else {
        setError("An unexpected error occurred while creating stock.");
      }
    }
  };

  const adjustStock = async (id, change) => {
    await axios.patch(`${API_BASE}/stocks/${id}/adjust?change=${change}`);
    await Promise.all([fetchStocks(), fetchLowStockItems()]);
    setAdjustValues((prev) => ({ ...prev, [id]: "" })); // reset field
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this stock entry?")) {
      await axios.delete(`${API_BASE}/stocks/${id}`);
      await Promise.all([fetchStocks(), fetchLowStockItems()]);
    }
  };

  return (
    <div className="p-4">
      <h3>📦 Stock Management</h3>

      {/* ✅ Error Message */}
      {error && (
        <div className="alert alert-danger" role="alert">
          ❌ {error}
        </div>
      )}

      {/* Low Stock Alert from Backend */}
      {lowStockItems.length > 0 && (
        <div className="alert alert-warning" role="alert">
          ⚠️ The following product(s) need restocking:
          <ul className="mb-0">
            {lowStockItems.map((s) => (
              <li key={s.id}>
                {s.product?.name} — Qty: {s.quantityOnHand}
              </li>
            ))}
          </ul>
          <p>Notification is sent to stockkeeper@gmail.com</p>
        </div>
      )}

      <Row className="mb-3">
        <Col md={3}>
          <Form.Group controlId="productSelect">
            <Form.Label>Product</Form.Label>
            <Form.Select
              name="productId"
              value={form.productId}
              onChange={handleChange}
            >
              <option value="">📦 Select Product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (ID: {p.id})
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>

        <Col md={2}>
          <Form.Group controlId="quantityOnHand">
            <Form.Label>Quantity on Hand</Form.Label>
            <Form.Control
              type="number"
              name="quantityOnHand"
              value={form.quantityOnHand}
              onChange={handleChange}
              placeholder="e.g. 50 in stock"
            />
          </Form.Group>
        </Col>

        <Col md={2}>
          <Form.Group controlId="reorderLevel">
            <Form.Label>Reorder Level</Form.Label>
            <Form.Control
              type="number"
              name="reorderLevel"
              value={form.reorderLevel}
              onChange={handleChange}
              placeholder="e.g. restock at 10"
            />
          </Form.Group>
        </Col>

        <Col md={2} className="d-flex align-items-end">
          <Button
            variant="primary"
            onClick={createStock}
            disabled={
              !form.productId ||
              form.quantityOnHand < 0 ||
              form.reorderLevel < 0
            }
          >
            Add Stock
          </Button>
        </Col>
      </Row>

      <Table striped bordered id="stockTable">
        <thead>
          <tr>
            <th>Product</th>
            <th>Qty On Hand</th>
            <th>Reorder Level</th>
            <th>Last Update</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {stocks.map((s) => (
            <tr key={s.id}>
              <td>
                {s.product?.name} <br />
                <small>ID: {s.product?.id}</small>
              </td>
              <td
                style={{
                  backgroundColor:
                    s.quantityOnHand < s.reorderLevel ? "#ffe5e5" : "inherit",
                  fontWeight: s.quantityOnHand === 0 ? "bold" : "normal",
                  color: s.quantityOnHand === 0 ? "#d10000" : "inherit",
                }}
              >
                {s.quantityOnHand}
                {s.quantityOnHand < s.reorderLevel && (
                  <span style={{ color: "red", marginLeft: 8 }}>⚠️</span>
                )}
              </td>
              <td>{s.reorderLevel}</td>
              <td>{new Date(s.lastUpdate).toLocaleString()}</td>
              <td>
                <Form className="d-flex flex-column gap-1">
                  <Form.Control
                    type="number"
                    size="sm"
                    placeholder="Enter qty"
                    value={adjustValues[s.id] || ""}
                    onChange={(e) =>
                      setAdjustValues({
                        ...adjustValues,
                        [s.id]: e.target.value,
                      })
                    }
                  />
                  <div className="d-flex gap-1 mt-1">
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => {
                        const val = Number(adjustValues[s.id]);
                        if (!isNaN(val) && val > 0) {
                          adjustStock(s.id, val);
                        }
                      }}
                      disabled={!adjustValues[s.id] || Number(adjustValues[s.id]) <= 0}
                    >
                      Restock
                    </Button>
                    <Button
                      size="sm"
                      variant="warning"
                      onClick={() => {
                        const val = Number(adjustValues[s.id]);
                        if (!isNaN(val) && val > 0) {
                          adjustStock(s.id, -val);
                        }
                      }}
                      disabled={!adjustValues[s.id] || Number(adjustValues[s.id]) <= 0}
                    >
                      Sale
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(s.id)}
                    >
                      🗑️
                    </Button>
                  </div>
                </Form>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
