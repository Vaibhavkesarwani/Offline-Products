import fetch from 'node-fetch';

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

export async function sendToExpo(tokens, data) {
  if (!tokens || tokens.length === 0) return;
  // Build messages array
  const messages = tokens.map((to) => ({
    to,
    sound: 'default',
    data,
    // Optionally set title/body for foreground notification
    title: 'Product update',
    body: data.event === 'deleted' ? 'A product you downloaded was removed' : 'A product you downloaded was updated',
  }));

  const res = await fetch(EXPO_PUSH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(messages),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error('Expo push error', res.status, text);
  }
}
