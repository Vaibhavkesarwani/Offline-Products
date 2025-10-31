import { Router } from 'express';
import Device from '../models/Device.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { token, platform } = req.body;
    if (!token) return res.status(400).json({ error: 'token required' });
    const existing = await Device.findOneAndUpdate(
      { token },
      { $set: { platform: platform || 'unknown' } },
      { upsert: true, new: true }
    );
    res.json(existing);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/subscribe', async (req, res) => {
  try {
    const { token, productId } = req.body;
    if (!token || !productId) return res.status(400).json({ error: 'token, productId required' });
    await Device.updateOne({ token }, { $addToSet: { subscribedProductIds: String(productId) } });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/unsubscribe', async (req, res) => {
  try {
    const { token, productId } = req.body;
    if (!token || !productId) return res.status(400).json({ error: 'token, productId required' });
    await Device.updateOne({ token }, { $pull: { subscribedProductIds: String(productId) } });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;
