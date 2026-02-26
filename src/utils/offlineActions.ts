// IndexedDB utility for managing offline actions
import { logger } from './logger';

export interface OfflineAction {
  id: string;
  type: 'reaction' | 'comment' | 'favorite' | 'review_like';
  action: 'insert' | 'update' | 'delete';
  table: string;
  data: Record<string, any>;
  userId: string;
  createdAt: number;
  retryCount: number;
  status: 'pending' | 'syncing' | 'failed';
  optimisticData?: Record<string, any>;
}

const DB_NAME = 'divulga-caratinga-offline';
const DB_VERSION = 1;
const STORE_NAME = 'offline-actions';

class OfflineActionsDB {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  async init(): Promise<void> {
    if (this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        logger.error('Failed to open IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('type', 'type', { unique: false });
          store.createIndex('userId', 'userId', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
    });

    return this.initPromise;
  }

  async addAction(action: Omit<OfflineAction, 'id' | 'createdAt' | 'retryCount' | 'status'>): Promise<string> {
    await this.init();
    
    const id = crypto.randomUUID();
    const fullAction: OfflineAction = {
      ...action,
      id,
      createdAt: Date.now(),
      retryCount: 0,
      status: 'pending'
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.add(fullAction);

      request.onsuccess = () => {
        this.notifyPendingChange();
        resolve(id);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getPendingActions(): Promise<OfflineAction[]> {
    await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('status');
      const request = index.getAll('pending');

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllActions(): Promise<OfflineAction[]> {
    await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async updateAction(id: string, updates: Partial<OfflineAction>): Promise<void> {
    await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        if (!getRequest.result) {
          reject(new Error('Action not found'));
          return;
        }

        const updatedAction = { ...getRequest.result, ...updates };
        const putRequest = store.put(updatedAction);

        putRequest.onsuccess = () => {
          this.notifyPendingChange();
          resolve();
        };
        putRequest.onerror = () => reject(putRequest.error);
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async removeAction(id: string): Promise<void> {
    await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        this.notifyPendingChange();
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getPendingCount(): Promise<number> {
    const actions = await this.getPendingActions();
    return actions.length;
  }

  async clearAll(): Promise<void> {
    await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => {
        this.notifyPendingChange();
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  private notifyPendingChange() {
    window.dispatchEvent(new CustomEvent('offlineActionsChanged'));
  }
}

export const offlineActionsDB = new OfflineActionsDB();

// Check if online
export function isOnline(): boolean {
  return navigator.onLine;
}
