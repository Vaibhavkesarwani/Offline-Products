import { Router } from 'express';
import Product from '../models/Product.js';
import Device from '../models/Device.js';
import { sendToExpo } from '../utils/expoPush.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { updatedSince } = req.query;
    const q = { };
    if (updatedSince) {
      const since = new Date(updatedSince);
      if (!isNaN(since)) q.updatedAt = { $gte: since };
    }
    const products = await Product.find(q).sort({ updatedAt: -1 }).lean();
    res.json({ products });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const p = await Product.findById(req.params.id).lean();
    if (!p) return res.status(404).json({ error: 'Not found' });
    res.json(p);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

async function notifySubscribers(productId, event, updatedAt) {
  try {
    const devices = await Device.find({ subscribedProductIds: String(productId) }).select('token').lean();
    const tokens = devices.map(d => d.token).filter(Boolean);
    if (!tokens.length) return;
    await sendToExpo(tokens, {
      productId: String(productId),
      event,
      updatedAt,
    });
  } catch (e) {
    console.error('Notify error', e);
  }
}

router.post('/', async (req, res) => {
  try {
    const { name, price, description, imageUrl } = req.body;
    const p = new Product({ name, price, description, imageUrl });
    await p.save();
    res.status(201).json(p);
    notifySubscribers(p._id, 'created', p.updatedAt.toISOString());
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, price, description, imageUrl } = req.body;
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ error: 'Not found' });
    if (name !== undefined) p.name = name;
    if (price !== undefined) p.price = price;
    if (description !== undefined) p.description = description;
    if (imageUrl !== undefined) p.imageUrl = imageUrl;
    await p.save();
    res.json(p);
    notifySubscribers(p._id, 'updated', p.updatedAt.toISOString());
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ error: 'Not found' });
    p.isDeleted = true;
    await p.save();
    res.json({ ok: true });
    notifySubscribers(p._id, 'deleted', p.updatedAt.toISOString());
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;
