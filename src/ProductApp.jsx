import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8080";

export default function ProductApp() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    sku: "",
    description: "",
    price: "",
    supplierId: "",
  });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchProducts();
    fetchSuppliers();
  }, []);

  const fetchProducts = async () => {
    const res = await axios.get(`${API_BASE}/products`);
    setProducts(res.data);
  };

  const fetchSuppliers = async () => {
    const res = await axios.get(`${API_BASE}/suppliers`);
    setSuppliers(res.data);
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsedForm = {
      name: form.name,
      sku: form.sku,
      description: form.description,
      price: parseFloat(form.price),
      supplier: { id: parseInt(form.supplierId) },
    };

    try {
      if (editId) {
        await axios.put(`${API_BASE}/products/${editId}`, parsedForm);
        setEditId(null);
      } else {
        await axios.post(`${API_BASE}/products`, parsedForm);
      }

      setForm({ name: "", sku: "", description: "", price: 0, supplierId: "" });
      setFormErrors({});
      fetchProducts();
    } catch (err) {
      if (err.response && err.response.status === 400) {
        setFormErrors(err.response.data); // Handle validation errors
      } else {
        alert("Error submitting form.");
      }
    }
  };

  const handleEdit = (p) => {
    setForm({
      name: p.name,
      sku: p.sku,
      description: p.description,
      price: p.price,
      supplierId: p.supplier?.id || "",
    });
    setEditId(p.id);
    setFormErrors({});
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this product?")) {
      await axios.delete(`${API_BASE}/products/${id}`);
      fetchProducts();
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <div className="mt-4">
        <div className="row">
          {/* Left column - Form */}
          <div className="col-lg-4">
            <form onSubmit={handleSubmit} className="mb-4">
              <h5>{editId ? "✏️ Edit Product" : "➕ Add Product"}</h5>
              <div className="d-flex flex-column gap-2 mb-3">
                <input
                  className={`form-control ${formErrors.name ? "is-invalid" : ""}`}
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Name"
                />
                {formErrors.name && (
                  <div className="invalid-feedback">{formErrors.name}</div>
                )}

                <input
                  className={`form-control ${formErrors.sku ? "is-invalid" : ""}`}
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  placeholder="SKU"
                />
                {formErrors.sku && (
                  <div className="invalid-feedback">{formErrors.sku}</div>
                )}

                <input
                  className={`form-control ${formErrors.description ? "is-invalid" : ""}`}
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Description"
                />
                {formErrors.description && (
                  <div className="invalid-feedback">{formErrors.description}</div>
                )}

                <input
                  className={`form-control ${formErrors.price ? "is-invalid" : ""}`}
                  name="price"
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Price S$"
                />
                {formErrors.price && (
                  <div className="invalid-feedback">{formErrors.price}</div>
                )}

                <select
                  className={`form-select ${formErrors.supplier ? "is-invalid" : ""}`}
                  name="supplierId"
                  value={form.supplierId}
                  onChange={handleChange}
                >
                  <option value="">-- Select Supplier --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                {formErrors.supplier && (
                  <div className="invalid-feedback">{formErrors.supplier}</div>
                )}
              </div>

              <div className="d-flex gap-2">
                <button className="btn btn-primary" type="submit">
                  {editId ? "Update" : "Add"}
                </button>
                {editId && (
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => {
                      setEditId(null);
                      setForm({
                        name: "",
                        sku: "",
                        description: "",
                        price: 0,
                        supplierId: "",
                      });
                      setFormErrors({});
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Right column - Product List */}
          <div className="col-lg-8">
            <h5>📃 Product List</h5>
            {products.length === 0 ? (
              <p>No products found.</p>
            ) : (
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>SKU</th>
                    <th>Description</th>
                    <th>Price ($)</th>
                    <th>Supplier</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{p.sku}</td>
                      <td>{p.description}</td>
                      <td>{p.price.toFixed(2)}</td>
                      <td>{p.supplier?.name || "—"}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-warning me-2"
                          onClick={() => handleEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(p.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
