import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8080/suppliers";

export default function SupplierApp() {
  const [suppliers, setSuppliers] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
  });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    const res = await axios.get(API_BASE);
    setSuppliers(res.data);
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`${API_BASE}/${editId}`, form);
        setEditId(null);
      } else {
        await axios.post(API_BASE, form);
      }
      setForm({
        name: "",
        contactPerson: "",
        email: "",
        phone: "",
        address: "",
      });
      setFormErrors({});
      fetchSuppliers();
    } catch (err) {
      if (err.response?.status === 400 && typeof err.response.data === "object") {
        setFormErrors(err.response.data); // show field-level validation errors
      } else {
        alert("Error submitting form");
      }
    }
  };

  const handleEdit = (s) => {
    setForm({
      name: s.name,
      contactPerson: s.contactPerson,
      email: s.email,
      phone: s.phone,
      address: s.address,
    });
    setEditId(s.id);
    setFormErrors({});
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this supplier?")) {
      await axios.delete(`${API_BASE}/${id}`);
      fetchSuppliers();
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <div className="mt-4">
        <div className="row">
          {/* Left column - Form */}
          <div className="col-lg-4">
            <form onSubmit={handleSubmit} className="mb-4">
              <h5>{editId ? "✏️ Edit Supplier" : "➕ Add Supplier"}</h5>
              <div className="d-flex flex-column gap-2 mb-3">
                <input
                  className={`form-control ${formErrors.name ? "is-invalid" : ""}`}
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Name"
                />
                {formErrors.name && <div className="invalid-feedback">{formErrors.name}</div>}

                <input
                  className={`form-control ${formErrors.contactPerson ? "is-invalid" : ""}`}
                  name="contactPerson"
                  value={form.contactPerson}
                  onChange={handleChange}
                  placeholder="Contact Person"
                />
                {formErrors.contactPerson && (
                  <div className="invalid-feedback">{formErrors.contactPerson}</div>
                )}

                <input
                  className={`form-control ${formErrors.email ? "is-invalid" : ""}`}
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email"
                />
                {formErrors.email && <div className="invalid-feedback">{formErrors.email}</div>}

                <input
                  className={`form-control ${formErrors.phone ? "is-invalid" : ""}`}
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone"
                />
                {formErrors.phone && <div className="invalid-feedback">{formErrors.phone}</div>}

                <input
                  className={`form-control ${formErrors.address ? "is-invalid" : ""}`}
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Address"
                />
                {formErrors.address && <div className="invalid-feedback">{formErrors.address}</div>}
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
                        contactPerson: "",
                        email: "",
                        phone: "",
                        address: "",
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

          {/* Right column - Supplier List */}
          <div className="col-lg-8">
            <h5>📋 Supplier List</h5>
            {suppliers.length === 0 ? (
              <p>No suppliers found.</p>
            ) : (
              <table className="table table-bordered table-striped">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((s) => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.contactPerson}</td>
                      <td>{s.email}</td>
                      <td>{s.phone}</td>
                      <td>{s.address}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-warning me-2"
                          onClick={() => handleEdit(s)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(s.id)}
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
