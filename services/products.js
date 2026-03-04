import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from './firebase';

const PRODUCTS_COLLECTION = 'products';

// ─── Fetch All Products ─────────────────────────────────────────────────────
export const getProducts = async (filters = {}) => {
  try {
    let q = collection(db, PRODUCTS_COLLECTION);
    const constraints = [];

    if (filters.category) constraints.push(where('category', '==', filters.category));
    if (filters.inStock) constraints.push(where('stock', '>', 0));
    if (filters.featured) constraints.push(where('featured', '==', true));

    constraints.push(orderBy('createdAt', 'desc'));
    if (filters.limit) constraints.push(limit(filters.limit));

    q = query(q, ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error('getProducts error:', error);
    throw error;
  }
};

// ─── Fetch Single Product ───────────────────────────────────────────────────
export const getProduct = async (id) => {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) throw new Error('Product not found');
    return { id: snap.id, ...snap.data() };
  } catch (error) {
    console.error('getProduct error:', error);
    throw error;
  }
};

// ─── Upload Product Image ───────────────────────────────────────────────────
export const uploadProductImage = async (file, productId) => {
  const storageRef = ref(storage, `products/${productId}/${Date.now()}_${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
};

// ─── Delete Product Image ───────────────────────────────────────────────────
export const deleteProductImage = async (url) => {
  const imageRef = ref(storage, url);
  await deleteObject(imageRef);
};

// ─── Create Product ─────────────────────────────────────────────────────────
export const createProduct = async (productData, imageFiles = []) => {
  try {
    const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
      ...productData,
      images: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const imageUrls = await Promise.all(
      imageFiles.map((file) => uploadProductImage(file, docRef.id))
    );

    await updateDoc(docRef, { images: imageUrls });
    return { id: docRef.id, ...productData, images: imageUrls };
  } catch (error) {
    console.error('createProduct error:', error);
    throw error;
  }
};

// ─── Update Product ─────────────────────────────────────────────────────────
export const updateProduct = async (id, updates, newImageFiles = []) => {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    let imageUrls = updates.images || [];

    if (newImageFiles.length > 0) {
      const newUrls = await Promise.all(
        newImageFiles.map((file) => uploadProductImage(file, id))
      );
      imageUrls = [...imageUrls, ...newUrls];
    }

    const updateData = { ...updates, images: imageUrls, updatedAt: serverTimestamp() };
    await updateDoc(docRef, updateData);
    return { id, ...updateData };
  } catch (error) {
    console.error('updateProduct error:', error);
    throw error;
  }
};

// ─── Delete Product ─────────────────────────────────────────────────────────
export const deleteProduct = async (id) => {
  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, id));
  } catch (error) {
    console.error('deleteProduct error:', error);
    throw error;
  }
};

// ─── Update Stock ───────────────────────────────────────────────────────────
export const updateStock = async (id, quantity) => {
  const docRef = doc(db, PRODUCTS_COLLECTION, id);
  await updateDoc(docRef, { stock: quantity, updatedAt: serverTimestamp() });
};