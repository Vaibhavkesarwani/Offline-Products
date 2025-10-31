import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import productsRouter from './routes/products.js';
import devicesRouter from './routes/devices.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*'}));
app.use(morgan('dev'));
app.use(bodyParser.json());

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/products', productsRouter);
app.use('/api/devices', devicesRouter);

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/';
const dbName = (process.env.DB_NAME || 'offline-products').replace(/\s+/g, '-');

mongoose
  .connect(uri, { dbName })
  .then(() => {
    console.log(`MongoDB connected to ${uri}${dbName}`);
    const port = process.env.PORT || 4000;
    app.listen(port, () => console.log(`API on :${port}`));
  })
  .catch((err) => {
    console.error('Mongo connection error', err);
    process.exit(1);
  });
