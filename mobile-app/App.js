import React, { useEffect, useState, useMemo, useRef } from 'react';
import { StyleSheet, Text, View, FlatList, Button, Alert, Platform, AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { initDb, getDownloadedProducts, upsertProduct, markDeleted, isDownloaded, removeDownloadedProduct } from './src/db';
import { fetchProductsUpdatedSince, registerDevice, subscribeToProduct, unsubscribeFromProduct } from './src/api';
import { ensurePushSetup, notificationResponseListener, notificationListener } from './src/notifications';
import { defineBackgroundSyncTask, registerBackgroundSyncTask } from './src/sync';

export default function App() {
  const [downloaded, setDownloaded] = useState([]);
  const [available, setAvailable] = useState([]);
  const [lastSync, setLastSync] = useState(null);
  const [token, setToken] = useState(null);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    initDb();
    loadDownloaded();
    loadAvailable();
    (async () => {
      const t = await ensurePushSetup();
      if (t) {
        setToken(t);
        await registerDevice(t, Platform.OS);
        await subscribeAllDownloaded(t);
      }
    })();

    const sub1 = Notifications.addNotificationReceivedListener(notificationListener(async (data) => {
      if (data?.productId) await syncProduct(data.productId);
    }));
    const sub2 = Notifications.addNotificationResponseReceivedListener(notificationResponseListener(async (data) => {
      if (data?.productId) await syncProduct(data.productId);
    }));

    defineBackgroundSyncTask(syncAll);
    registerBackgroundSyncTask(15).catch(() => {});

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      appState.current = nextState;
      if (nextState === 'active') {
        syncAll();
        loadAvailable();
      }
    });

    const interval = setInterval(() => {
      if (appState.current === 'active') {
        syncAll();
        loadAvailable();
      }
    }, 60000);

    return () => {
      sub1.remove();
      sub2.remove();
      appStateSub.remove();
      clearInterval(interval);
    };
  }, []);

  async function loadDownloaded() {
    const list = await getDownloadedProducts();
    setDownloaded(list);
  }

  async function loadAvailable() {
    const { products } = await fetchProductsUpdatedSince(null);
    setAvailable(products.filter(p => !p.isDeleted));
  }

  async function syncProduct(productId) {
    const { products } = await fetchProductsUpdatedSince(null);
    const p = products.find((x) => String(x._id) === String(productId));
    if (p) {
      if (p.isDeleted) {
        await markDeleted(p._id);
      } else {
        await upsertProduct(p);
      }
      await loadDownloaded();
      await loadAvailable();
    }
  }

  async function syncAll() {
    const since = lastSync ? new Date(lastSync).toISOString() : null;
    const { products } = await fetchProductsUpdatedSince(since);
    for (const p of products) {
      const dl = await isDownloaded(p._id);
      if (!dl) continue; // only update downloaded ones
      if (p.isDeleted) await markDeleted(p._id); else await upsertProduct(p);
    }
    setLastSync(new Date().toISOString());
    await loadDownloaded();
    await loadAvailable();
  }

  async function handleDownload(p) {
    await upsertProduct(p);
    if (token) { try { await subscribeToProduct(token, p._id); } catch {} }
    await loadDownloaded();
  }

  async function handleRemove(p) {
    await removeDownloadedProduct(p._id);
    if (token) { try { await unsubscribeFromProduct(token, p._id); } catch {} }
    await loadDownloaded();
  }

  async function subscribeAllDownloaded(tok) {
    const list = await getDownloadedProducts();
    for (const p of list) { try { await subscribeToProduct(tok, p._id); } catch {} }
  }

  const downloadedIds = useMemo(() => new Set(downloaded.map(d => String(d._id))), [downloaded]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Available Products</Text>
      <FlatList
        style={{ alignSelf: 'stretch', marginBottom: 16 }}
        data={available}
        keyExtractor={(item) => String(item._id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name} — ${item.price}</Text>
            <Text>{item.description}</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              {downloadedIds.has(String(item._id)) ? (
                <Text>Downloaded</Text>
              ) : (
                <Button title="Download" onPress={() => handleDownload(item)} />
              )}
            </View>
          </View>
        )}
        ListEmptyComponent={<Text>No products available.</Text>}
      />

      <Text style={styles.title}>My Offline Products</Text>
      <Button title="Sync" onPress={syncAll} />
      <FlatList
        style={{ alignSelf: 'stretch' }}
        data={downloaded}
        keyExtractor={(item) => String(item._id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name} — ${item.price}</Text>
            <Text>{item.description}</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Button title="Remove" onPress={() => handleRemove(item)} />
            </View>
          </View>
        )}
        ListEmptyComponent={<Text>No products downloaded yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 48, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700', marginVertical: 12 },
  card: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 12 },
  name: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
});
