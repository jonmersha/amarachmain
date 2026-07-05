// Polyfill for Firebase Firestore that connects to our local /api/db endpoint
export const db = {};
export const isQuotaExceeded = () => false;
export const markQuotaExceeded = async () => {};

const API_BASE = import.meta.env.VITE_API_URL || '';

export const collection = (...args: string[]) => {
  // If first arg is a "db" object from somewhere else, ignore it, we just want the path
  const pathParts = args.filter(a => typeof a === 'string');
  return { type: 'collection', path: pathParts.join('/') };
};

export const doc = (...args: any[]) => {
  if (args.length === 1 && typeof args[0] === 'object' && args[0].type === 'collection') {
    // doc(collectionRef) -> Auto generate ID
    const id = Math.random().toString(36).substring(2, 15);
    return { type: 'doc', path: args[0].path, id };
  }
  
  const pathParts = args.filter(a => typeof a === 'string');
  const id = pathParts.pop() || '';
  const path = pathParts.join('/');
  return { type: 'doc', path, id };
};

// Modifiers
export const query = (collectionRef: any, ...modifiers: any[]) => {
  return { ...collectionRef, modifiers: [...(collectionRef.modifiers || []), ...modifiers] };
};

export const where = (field: string, op: string, value: any) => {
  return { type: 'where', field, op, value };
};

export const orderBy = (field: string, direction: 'asc' | 'desc' = 'asc') => {
  return { type: 'orderBy', field, direction };
};

import { auth } from './firebase';

export const limit = (value: number) => {
  return { type: 'limit', value };
};

const refreshListeners: Array<() => void> = [];
const triggerSnapshotRefresh = () => {
  refreshListeners.forEach(listener => listener());
};

const getHeaders = () => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    if (auth.currentUser && auth.currentUser.uid) {
      headers['Authorization'] = `Bearer ${auth.currentUser.uid}`;
    }
  } catch (e) {}
  return headers;
};

// Data Fetching
export const getDoc = async (docRef: any) => {
  try {
    const res = await fetch(`${API_BASE}/api/db/get`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ path: docRef.path || docRef.parent, id: docRef.id })
    });
    const result = await res.json();
    return {
      id: docRef.id,
      exists: () => result.exists,
      data: () => result.data || null,
      ref: docRef
    };
  } catch (err) {
    console.error('getDoc error:', err);
    return { id: docRef.id, exists: () => false, data: () => null, ref: docRef };
  }
};

export const getDocs = async (queryRef: any) => {
  try {
    const res = await fetch(`${API_BASE}/api/db/query`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ path: queryRef.path })
    });
    const result = await res.json();
    let docs = result.docs || [];

    // Client-side filtering & sorting
    if (queryRef.modifiers && queryRef.modifiers.length > 0) {
      for (const mod of queryRef.modifiers) {
        if (mod.type === 'where') {
          docs = docs.filter((d: any) => {
            const val = d.data[mod.field];
            if (mod.op === '==') return val === mod.value;
            if (mod.op === '!=') return val !== mod.value;
            if (mod.op === '>') return val > mod.value;
            if (mod.op === '<') return val < mod.value;
            if (mod.op === '>=') return val >= mod.value;
            if (mod.op === '<=') return val <= mod.value;
            if (mod.op === 'array-contains') return Array.isArray(val) && val.includes(mod.value);
            return true;
          });
        }
      }
      
      for (const mod of queryRef.modifiers) {
        if (mod.type === 'orderBy') {
          docs = docs.sort((a: any, b: any) => {
            const valA = a.data[mod.field];
            const valB = b.data[mod.field];
            if (valA < valB) return mod.direction === 'asc' ? -1 : 1;
            if (valA > valB) return mod.direction === 'asc' ? 1 : -1;
            return 0;
          });
        }
      }
      
      for (const mod of queryRef.modifiers) {
        if (mod.type === 'limit') {
          docs = docs.slice(0, mod.value);
        }
      }
    }

    const returnedDocs = docs.map((d: any) => ({
      id: d.id,
      data: () => d.data,
      exists: () => true
    }));

    return {
      docs: returnedDocs,
      empty: returnedDocs.length === 0,
      size: returnedDocs.length,
      forEach: (cb: (doc: any) => void) => returnedDocs.forEach(cb)
    };
  } catch (err) {
    console.error('getDocs error:', err);
    return { docs: [], empty: true, size: 0 };
  }
};

// Mutations
export const setDoc = async (docRef: any, data: any, options?: { merge?: boolean }) => {
  const endpoint = options?.merge ? `${API_BASE}/api/db/update` : `${API_BASE}/api/db/set`;
  await fetch(endpoint, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ path: docRef.path || docRef.parent, id: docRef.id, data })
  });
  triggerSnapshotRefresh();
};

export const addDoc = async (collectionRef: any, data: any) => {
  const res = await fetch(`${API_BASE}/api/db/add`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ path: collectionRef.path, data })
  });
  const result = await res.json();
  triggerSnapshotRefresh();
  return { id: result.id };
};

export const updateDoc = async (docRef: any, data: any) => {
  await fetch(`${API_BASE}/api/db/update`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ path: docRef.path || docRef.parent, id: docRef.id, data })
  });
  triggerSnapshotRefresh();
};

export const deleteDoc = async (docRef: any) => {
  await fetch(`${API_BASE}/api/db/delete`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ path: docRef.path || docRef.parent, id: docRef.id })
  });
  triggerSnapshotRefresh();
};

// Real-time (Polling Polyfill)
export const onSnapshot = (ref: any, callback: (snapshot: any) => void) => {
  let isCancelled = false;
  
  const fetchSnapshot = async () => {
    if (isCancelled) return;
    if (ref.type === 'doc') {
      const snap = await getDoc(ref);
      if (!isCancelled) callback(snap);
    } else {
      const snap = await getDocs(ref);
      if (!isCancelled) callback(snap);
    }
  };
  
  // Add to global refresh listeners
  refreshListeners.push(fetchSnapshot);
  
  // Initial fetch
  fetchSnapshot();
  
  // Poll every 5 seconds for background freshness
  const interval = setInterval(fetchSnapshot, 5000);
  
  return () => {
    isCancelled = true;
    clearInterval(interval);
    const index = refreshListeners.indexOf(fetchSnapshot);
    if (index > -1) refreshListeners.splice(index, 1);
  };
};

// Timestamps
export class Timestamp {
  seconds: number;
  nanoseconds: number;
  
  constructor(seconds: number, nanoseconds: number) {
    this.seconds = seconds;
    this.nanoseconds = nanoseconds;
  }
  
  static now() {
    const ms = Date.now();
    return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1000000);
  }
  
  static fromDate(date: Date) {
    const ms = date.getTime();
    return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1000000);
  }
  
  static fromMillis(ms: number) {
    return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1000000);
  }
  
  toDate() {
    return new Date(this.seconds * 1000 + this.nanoseconds / 1000000);
  }
  
  toMillis() {
    return this.seconds * 1000 + this.nanoseconds / 1000000;
  }
}

export const serverTimestamp = () => {
  return Timestamp.now();
};
