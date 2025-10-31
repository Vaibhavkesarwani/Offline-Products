import React, { useEffect, useState } from 'react';
import { listProducts, createProduct, updateProduct } from './api.js';

export default function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', price: '', description: '' });
  const [editingId, setEditingId] = useState(null);

  async function refresh() {
    const { products } = await listProducts();
    setProducts(products);
  }

  useEffect(() => { refresh(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = { ...form, price: Number(form.price) };
    if (editingId) {
      await updateProduct(editingId, payload);
    } else {
      await createProduct(payload);
    }
    setForm({ name: '', price: '', description: '' });
    setEditingId(null);
    refresh();
  }

  return (
    <div style={{ maxWidth: 800, margin: '20px auto', fontFamily: 'sans-serif' }}>
      <h1>Admin: Products</h1>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8 }}>
        <input placeholder="Name" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Price" type="number" min="0" step="0.01" value={form.price} onChange={e=>setForm({ ...form, price: e.target.value })} required />
        <textarea placeholder="Description" value={form.description} onChange={e=>setForm({ ...form, description: e.target.value })} />
        <button type="submit">{editingId ? 'Update' : 'Create'}</button>
      </form>

      <h2 style={{ marginTop: 24 }}>All Products</h2>
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>Image</th><th>Name</th><th>Price</th><th>Description</th><th>Updated</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p._id}>
              <td><img src={p.imageUrl} alt="" width={80} /></td>
              <td>{p.name}</td>
              <td>{p.price}</td>
              <td>{p.description}</td>
              <td>{new Date(p.updatedAt).toLocaleString()}</td>
              <td>
                <button onClick={() => { setEditingId(p._id); setForm({ name: p.name, price: p.price, description: p.description }); }}>Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
