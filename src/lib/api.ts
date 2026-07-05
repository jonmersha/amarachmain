
import { db } from './db';
import { collection as fCollection, query, getDocs, doc, getDoc as fGetDoc, setDoc as fSetDoc, addDoc as fAddDoc, updateDoc as fUpdateDoc, deleteDoc as fDeleteDoc, orderBy, limit, where } from './db';

export async function queryDocs(collectionPath: string, modifiers: any[] = []) {
  let q: any = fCollection(db, collectionPath);
  for (const mod of modifiers) {
    if (mod.type === 'orderBy') {
      q = query(q, orderBy(mod.field, mod.direction));
    } else if (mod.type === 'limit') {
      q = query(q, limit(mod.value));
    } else if (mod.type === 'where') {
      const op = mod.operator || mod.op || '==';
      if (mod.field === undefined || mod.value === undefined || !op) continue;
      q = query(q, where(mod.field, op, mod.value));
    }
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
}

export async function getDoc(collectionPath: string, id: string) {
  const d = await fGetDoc(doc(db, collectionPath, id));
  if (d.exists()) {
    return { id: d.id, ...d.data() };
  }
  return null;
}

export async function setDoc(collectionPath: string, id: string, data: any, merge: boolean = false) {
  await fSetDoc(doc(db, collectionPath, id), data, { merge });
  return { success: true, id };
}

export async function addDoc(collectionPath: string, data: any) {
  const d = await fAddDoc(fCollection(db, collectionPath), data);
  return { success: true, id: d.id };
}

export async function updateDoc(collectionPath: string, id: string, data: any) {
  await fUpdateDoc(doc(db, collectionPath, id), data);
  return { success: true, id };
}

export async function deleteDoc(collectionPath: string, id: string) {
  await fDeleteDoc(doc(db, collectionPath, id));
  return { success: true, id };
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function getImageUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  if (path.startsWith('/uploads/')) return `${API_BASE}${path}`;
  return path;
}

export async function uploadFile(file: File, category: string = 'misc', identifier?: string): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  
  let url = `${API_BASE}/api/upload?category=${encodeURIComponent(category)}`;
  if (identifier) {
    url += `&identifier=${encodeURIComponent(identifier)}`;
  }
  
  const response = await fetch(url, {
    method: 'POST',
    body: formData
  });
  
  if (!response.ok) {
    throw new Error('Failed to upload file');
  }
  
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to upload file');
  }
  
  // Return the full URL if API_BASE is set, else just the relative URL
  return API_BASE ? `${API_BASE}${data.url}` : data.url;
}
