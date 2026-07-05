class CollectionRef {
  _type = 'collection';
  db: any;
  path: string;
  constructor(db: any, path: string) {
    this.db = db;
    this.path = path;
  }
}

class DocRef {
  _type = 'doc';
  db: any;
  path: string;
  id: string;
  constructor(db: any, path: string, id: string) {
    this.db = db;
    this.path = path;
    this.id = id;
  }
}

class QueryRef {
  _type = 'query';
  collection: CollectionRef;
  modifiers: any[];
  constructor(collection: CollectionRef, modifiers: any[] = []) {
    this.collection = collection;
    this.modifiers = modifiers;
  }
}

export function collection(db: any, path: string) {
  return new CollectionRef(db, path);
}

export function doc(dbOrCollection: any, pathOrId: string, id?: string) {
  if (dbOrCollection && dbOrCollection._type === 'collection') {
    return new DocRef(dbOrCollection.db, dbOrCollection.path, pathOrId);
  }
  return new DocRef(dbOrCollection, pathOrId, id!);
}

export function query(collectionRef: CollectionRef, ...modifiers: any[]) {
  return new QueryRef(collectionRef, modifiers);
}

export function where(field: string, op: string, value: any) {
  return { type: 'where', field, op, value };
}

export function orderBy(field: string, direction: 'asc' | 'desc' = 'asc') {
  return { type: 'orderBy', field, direction };
}

export function limit(value: number) {
  return { type: 'limit', value };
}

function getApiEndpoint(path: string, operation: string) {
  const baseUrl = import.meta.env.VITE_API_URL || '';
  return `${baseUrl}/api/db/${operation}`;
}

export async function getDocs(queryRef: QueryRef | CollectionRef) {
  const collectionPath = queryRef._type === 'query' 
    ? (queryRef as QueryRef).collection.path 
    : (queryRef as CollectionRef).path;
    
  const response = await fetch(getApiEndpoint(collectionPath, 'query'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: collectionPath }),
  });
  if (!response.ok) throw new Error('Fetch collection failed');
  const result = await response.json();
  let items = (result.docs || []).map((d: any) => ({ id: d.id, ...d.data }));

  // Apply modifiers
  if (queryRef._type === 'query') {
    const modifiers = (queryRef as QueryRef).modifiers;
    for (const mod of modifiers) {
      if (mod.type === 'where') {
        const { field, op, value } = mod;
        items = items.filter((d: any) => {
          const val = d[field];
          if (op === '==' || op === '===') return val === value;
          if (op === '!=') return val !== value;
          if (op === '>') return val > value;
          if (op === '>=') return val >= value;
          if (op === '<') return val < value;
          if (op === '<=') return val <= value;
          if (op === 'array-contains') return Array.isArray(val) && val.includes(value);
          return true;
        });
      } else if (mod.type === 'orderBy') {
        const { field, direction } = mod;
        const isDesc = direction === 'desc';
        items.sort((a: any, b: any) => {
          let valA = a[field];
          let valB = b[field];
          
          if (valA && typeof valA === 'object' && valA.seconds !== undefined) valA = valA.seconds;
          if (valB && typeof valB === 'object' && valB.seconds !== undefined) valB = valB.seconds;
          
          if (valA < valB) return isDesc ? 1 : -1;
          if (valA > valB) return isDesc ? -1 : 1;
          return 0;
        });
      } else if (mod.type === 'limit') {
        items = items.slice(0, mod.value);
      }
    }
  }

  return {
    docs: items.map((item: any) => ({
      id: item.id,
      data: () => {
        const dataCopy = { ...item };
        delete dataCopy.id;
        return dataCopy;
      }
    })),
    forEach(cb: any) {
      this.docs.forEach(cb);
    }
  };
}

export async function getDoc(docRef: DocRef) {
  const response = await fetch(getApiEndpoint(docRef.path, 'get'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: docRef.path, id: docRef.id }),
  });
  if (!response.ok) throw new Error('Fetch document failed');
  const result = await response.json();
  
  const exists = result.exists;
  const data = result.data;
  
  return {
    exists: () => exists,
    id: docRef.id,
    data: () => data
  };
}

export async function setDoc(docRef: DocRef, data: any, options?: any) {
  let bodyData = data;
  if (docRef.path.startsWith('marketplace')) {
    bodyData = { ...bodyData, tenantId: 'amarach' };
  }
  const merge = options?.merge;
  if (merge) {
    const existingRes = await getDoc(docRef);
    if (existingRes.exists()) {
      bodyData = { ...existingRes.data(), ...data };
    }
  }
  const response = await fetch(getApiEndpoint(docRef.path, 'set'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: docRef.path, id: docRef.id, data: bodyData }),
  });
  if (!response.ok) throw new Error('Set document failed');
  return { success: true };
}

export async function addDoc(collectionRef: CollectionRef, data: any) {
  let bodyData = data;
  if (collectionRef.path.startsWith('marketplace')) {
    bodyData = { ...bodyData, tenantId: 'amarach' };
  }
  const response = await fetch(getApiEndpoint(collectionRef.path, 'add'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: collectionRef.path, data: bodyData }),
  });
  if (!response.ok) throw new Error('Add document failed');
  const result = await response.json();
  return { id: result.id };
}

export async function updateDoc(docRef: DocRef, data: any) {
  let bodyData = data;
  if (docRef.path.startsWith('marketplace')) {
    bodyData = { ...bodyData, tenantId: 'amarach' };
  }
  const response = await fetch(getApiEndpoint(docRef.path, 'update'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: docRef.path, id: docRef.id, data: bodyData }),
  });
  if (!response.ok) throw new Error('Update document failed');
  return { success: true };
}

export async function deleteDoc(docRef: DocRef) {
  const response = await fetch(getApiEndpoint(docRef.path, 'delete'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: docRef.path, id: docRef.id }),
  });
  if (!response.ok) throw new Error('Delete document failed');
  return { success: true };
}

export function onSnapshot(queryOrDoc: any, callback: (snapshot: any) => void, onError?: (error: any) => void) {
  let active = true;
  
  const fetchAndTrigger = async () => {
    try {
      if (!active) return;
      if (queryOrDoc._type === 'doc') {
        const docSnap = await getDoc(queryOrDoc);
        if (active) {
          callback(docSnap);
        }
      } else {
        const docs = await getDocs(queryOrDoc);
        if (active) {
          callback(docs);
        }
      }
    } catch (err) {
      if (active && onError) onError(err);
    }
  };

  fetchAndTrigger();
  const interval = setInterval(fetchAndTrigger, 3000); // Poll every 3 seconds

  return () => {
    active = false;
    clearInterval(interval);
  };
}

export class Timestamp {
  seconds: number;
  nanoseconds: number;
  constructor(seconds: number, nanoseconds: number) {
    this.seconds = seconds;
    this.nanoseconds = nanoseconds;
  }
  static now() {
    return new Timestamp(Math.floor(Date.now() / 1000), 0);
  }
  static fromDate(date: Date) {
    return new Timestamp(Math.floor(date.getTime() / 1000), 0);
  }
  static fromMillis(millis: number) {
    return new Timestamp(Math.floor(millis / 1000), 0);
  }
  toDate() {
    return new Date(this.seconds * 1000);
  }
  toMillis() {
    return this.seconds * 1000;
  }
}

export function serverTimestamp() {
  return Timestamp.now();
}

export const FieldValue = {
  serverTimestamp: () => Timestamp.now(),
  arrayUnion: (...elements: any[]) => {
    return { _type: 'arrayUnion', elements };
  },
  arrayRemove: (...elements: any[]) => {
    return { _type: 'arrayRemove', elements };
  }
};

// Initializers & Network methods expected by firebase.ts
export function getFirestore() {
  return { name: '[MockFirestore]' };
}
export function initializeFirestore() {
  return { name: '[MockFirestore]' };
}
export function persistentLocalCache() {
  return {};
}
export function persistentMultipleTabManager() {
  return {};
}
export function getDocFromServer(docRef: DocRef) {
  return getDoc(docRef);
}
export function disableNetwork() {
  return Promise.resolve();
}
export function enableNetwork() {
  return Promise.resolve();
}
