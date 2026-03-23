import { v4 as uuidv4 } from 'uuid';
import { localDb } from './services/localDb';

// Mock Firebase-like functions using localStorage via localDb
export const db = {
  collection: (name: string) => ({
    name,
    add: (data: any) => localDb.addDoc(name, data),
    doc: (id: string) => ({
      id,
      update: (data: any) => localDb.updateDoc(name, id, data),
      delete: () => localDb.deleteDoc(name, id)
    })
  })
};

export const auth = {
  currentUser: null as any,
  onAuthStateChanged: (callback: (user: any) => void) => {
    const user = localDb.getCurrentUser();
    auth.currentUser = user;
    callback(user);
    return () => {};
  },
  signOut: async () => {
    localDb.signOut();
    auth.currentUser = null;
    window.location.reload();
  }
};

export const onAuthStateChanged = (authInstance: any, callback: (user: any) => void): (() => void) => {
  const user = localDb.getCurrentUser();
  auth.currentUser = user;
  callback(user);
  return () => {};
};

export const signOut = async (authInstance: any) => {
  localDb.signOut();
  auth.currentUser = null;
  window.location.reload();
};

export const serverTimestamp = () => new Date().toISOString();

export const doc = (dbInstance: any, collectionName?: string, id?: string) => {
  if (typeof dbInstance === "string") {
    // doc(collectionRef, id)
    return { collection: dbInstance, id: collectionName || uuidv4() };
  }
  // doc(db, collection, id)
  return { collection: collectionName || "", id: id || uuidv4() };
};

export const collection = (dbInstance: any, ...pathSegments: string[]) => {
  if (typeof dbInstance === "string") {
    return [dbInstance, ...pathSegments].join("/");
  }
  return pathSegments.join("/");
};

export const query = (collectionName: string, ...constraints: any[]) => {
  return { collectionName, constraints };
};

export const where = (field: string, op: string, value: any) => ({ type: 'where', args: [field, op, value] });
export const orderBy = (field: string, direction: string = "asc") => ({ type: 'orderBy', args: [field, direction] });
export const limit = (n: number) => ({ type: 'limit', args: [n] });

export const onSnapshot = (q: any, callback: (snapshot: any) => void, errorCallback?: (err: any) => void): (() => void) => {
  const collectionName = typeof q === "string" ? q : q.collectionName;
  const constraints = q.constraints || [];

  return localDb.onSnapshot(collectionName, (items) => {
    callback({
      docs: items.map((item: any) => ({
        id: item.id || item.uid,
        data: () => item,
        exists: () => true,
        metadata: { hasPendingWrites: false }
      })),
      docChanges: () => []
    });
  }, constraints);
};

export const addDoc = (collectionName: string, data: any) => localDb.addDoc(collectionName, data);
export const updateDoc = (docRef: any, data: any) => localDb.updateDoc(docRef.collection, docRef.id, data);
export const deleteDoc = (docRef: any) => localDb.deleteDoc(docRef.collection, docRef.id);

export const getDocs = async (q: any) => {
  const collectionName = typeof q === "string" ? q : q.collectionName;
  const constraints = q.constraints || [];
  const items = await localDb.getDocs(collectionName, constraints);
  return {
    docs: items.map((item: any) => ({
      id: item.id || item.uid,
      data: () => item,
      metadata: { hasPendingWrites: false }
    }))
  };
};

export const getDoc = async (docRef: any) => {
  const result = await localDb.getDoc(docRef.collection, docRef.id);
  return {
    exists: () => result.exists(),
    data: () => result.data(),
    metadata: { hasPendingWrites: false }
  };
};

export const setDoc = (docRef: any, data: any, options?: any) => 
  localDb.setDoc(docRef.collection, docRef.id, data, options);

export const signInWithEmailAndPassword = async (authInstance: any, email: string, pass: string) => {
  try {
    const user = await localDb.signIn(email, pass);
    auth.currentUser = user;
    return { user };
  } catch (err: any) {
    const error: any = new Error(err.message);
    if (err.message === 'auth/user-not-found') {
      error.code = 'auth/invalid-credential';
    }
    throw error;
  }
};

export const createUserWithEmailAndPassword = async (authInstance: any, email: string, pass: string, role?: string, name?: string, uid?: string) => {
  try {
    const user = await localDb.signUp(email, pass, role || 'client');
    if (name) {
      await localDb.updateDoc('users', user.uid, { displayName: name, name });
    }
    auth.currentUser = { ...user, displayName: name, name };
    return { user: auth.currentUser };
  } catch (err: any) {
    throw new Error(err.message);
  }
};

export const isFirebaseConfigured = true;

export const firebaseConfig = {
  apiKey: "localstorage",
  authDomain: "localstorage",
  projectId: "localstorage",
  storageBucket: "localstorage",
  messagingSenderId: "localstorage",
  appId: "localstorage"
};

export const handleFirestoreError = (err: any, op: any, path: any) => {
  console.error(`Error in ${op} at ${path}:`, err);
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}
