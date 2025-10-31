import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';

const TASK_NAME = 'background-sync-products';
let defined = false;

export function defineBackgroundSyncTask(syncFn) {
  if (defined) return;
  TaskManager.defineTask(TASK_NAME, async () => {
    try {
      await syncFn();
      return BackgroundFetch.Result.NewData;
    } catch (e) {
      return BackgroundFetch.Result.Failed;
    }
  });
  defined = true;
}

export async function registerBackgroundSyncTask(minutes = 15) {
  try {
    await BackgroundFetch.registerTaskAsync(TASK_NAME, {
      minimumInterval: minutes * 60,
      stopOnTerminate: false,
      startOnBoot: true,
    });
  } catch {}
}
