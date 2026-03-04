import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

const USERS_COLLECTION = 'users';
const googleProvider = new GoogleAuthProvider();

// ─── Register ───────────────────────────────────────────────────────────────
export const registerUser = async ({ email, password, displayName, phone }) => {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName });

  await setDoc(doc(db, USERS_COLLECTION, user.uid), {
    uid: user.uid,
    email,
    displayName,
    phone: phone || '',
    role: 'customer',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return user;
};

// ─── Login ──────────────────────────────────────────────────────────────────
export const loginUser = async (email, password) => {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return user;
};

// ─── Google Sign In ─────────────────────────────────────────────────────────
export const signInWithGoogle = async () => {
  const { user } = await signInWithPopup(auth, googleProvider);
  const userRef = doc(db, USERS_COLLECTION, user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      phone: user.phoneNumber || '',
      role: 'customer',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  return user;
};

// ─── Logout ─────────────────────────────────────────────────────────────────
export const logoutUser = () => signOut(auth);

// ─── Reset Password ──────────────────────────────────────────────────────────
export const resetPassword = (email) => sendPasswordResetEmail(auth, email);

// ─── Get User Profile ────────────────────────────────────────────────────────
export const getUserProfile = async (uid) => {
  const snap = await getDoc(doc(db, USERS_COLLECTION, uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

// ─── Check Admin Role ────────────────────────────────────────────────────────
export const isAdmin = async (uid) => {
  const profile = await getUserProfile(uid);
  return profile?.role === 'admin';
};