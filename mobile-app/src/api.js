import Constants from 'expo-constants';

const API_BASE = 'http://10.114.135.31:4000/api';

export async function registerDevice(token, platform) {
  await fetch(`${API_BASE}/devices/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, platform }),
  });
}

export async function subscribeToProduct(token, productId) {
  await fetch(`${API_BASE}/devices/subscribe`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, productId }),
  });
}

export async function unsubscribeFromProduct(token, productId) {
  await fetch(`${API_BASE}/devices/unsubscribe`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, productId }),
  });
}

export async function fetchProductsUpdatedSince(updatedSince) {
  const url = new URL(`${API_BASE}/products`);
  if (updatedSince) url.searchParams.set('updatedSince', updatedSince);
  const res = await fetch(url.toString());
  return res.json();
}
