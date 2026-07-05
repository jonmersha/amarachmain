class MockAuth {
  currentUser: any = null;
  _listeners: any[] = [];
  
  constructor() {
    const stored = localStorage.getItem('mock_firebase_user');
    if (stored) {
      try {
        this.currentUser = JSON.parse(stored);
      } catch (_) {}
    }
  }

  notify() {
    for (const l of this._listeners) {
      try {
        l(this.currentUser);
      } catch (err) {
        console.error("Error notifying auth listener:", err);
      }
    }
  }
}

const authInstance = new MockAuth();

export function getAuth() {
  return authInstance;
}

export function onAuthStateChanged(auth: MockAuth, callback: (user: any) => void) {
  auth._listeners.push(callback);
  // Trigger immediately with current user state
  setTimeout(() => callback(auth.currentUser), 0);
  return () => {
    auth._listeners = auth._listeners.filter(l => l !== callback);
  };
}

export class GoogleAuthProvider {}

export async function signInWithPopup(auth: MockAuth, provider: any) {
  const user = {
    uid: 'user_mock_123',
    email: 'member@amarach.com',
    displayName: 'Amarach Member',
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
  };
  auth.currentUser = user;
  localStorage.setItem('mock_firebase_user', JSON.stringify(user));
  auth.notify();
  return { user };
}

export async function signOut(auth: MockAuth) {
  auth.currentUser = null;
  localStorage.removeItem('mock_firebase_user');
  auth.notify();
}
