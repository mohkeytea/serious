import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const ORDERS_COLLECTION = 'orders';

export const ORDER_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

// ─── Create Order ───────────────────────────────────────────────────────────
export const createOrder = async (orderData) => {
  try {
    const order = {
      ...orderData,
      status: ORDER_STATUSES.PENDING,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      orderNumber: `SER-${Date.now()}`,
    };
    const docRef = await addDoc(collection(db, ORDERS_COLLECTION), order);
    return { id: docRef.id, ...order };
  } catch (error) {
    console.error('createOrder error:', error);
    throw error;
  }
};

// ─── Get All Orders (Admin) ─────────────────────────────────────────────────
export const getOrders = async (filters = {}) => {
  try {
    const constraints = [orderBy('createdAt', 'desc')];
    if (filters.status) constraints.unshift(where('status', '==', filters.status));
    if (filters.channel) constraints.unshift(where('channel', '==', filters.channel));

    const q = query(collection(db, ORDERS_COLLECTION), ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error('getOrders error:', error);
    throw error;
  }
};

// ─── Get Customer Orders ────────────────────────────────────────────────────
export const getCustomerOrders = async (customerId) => {
  const q = query(
    collection(db, ORDERS_COLLECTION),
    where('customerId', '==', customerId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

// ─── Get Single Order ───────────────────────────────────────────────────────
export const getOrder = async (id) => {
  const snap = await getDoc(doc(db, ORDERS_COLLECTION, id));
  if (!snap.exists()) throw new Error('Order not found');
  return { id: snap.id, ...snap.data() };
};

// ─── Update Order Status ────────────────────────────────────────────────────
export const updateOrderStatus = async (id, status, notes = '') => {
  const docRef = doc(db, ORDERS_COLLECTION, id);
  await updateDoc(docRef, {
    status,
    notes,
    updatedAt: serverTimestamp(),
    [`statusHistory.${status}`]: serverTimestamp(),
  });
};

// ─── Sales Analytics ────────────────────────────────────────────────────────
export const getSalesAnalytics = async (period = 30) => {
  try {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - period);

    const q = query(
      collection(db, ORDERS_COLLECTION),
      where('createdAt', '>=', Timestamp.fromDate(cutoff)),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

    const totalRevenue = orders
      .filter((o) => o.status !== ORDER_STATUSES.CANCELLED)
      .reduce((sum, o) => sum + (o.total || 0), 0);

    const channelBreakdown = orders.reduce((acc, o) => {
      const ch = o.channel || 'direct';
      if (!acc[ch]) acc[ch] = { count: 0, revenue: 0 };
      acc[ch].count += 1;
      if (o.status !== ORDER_STATUSES.CANCELLED) acc[ch].revenue += o.total || 0;
      return acc;
    }, {});

    return {
      totalOrders: orders.length,
      totalRevenue,
      channelBreakdown,
      orders,
      period,
    };
  } catch (error) {
    console.error('getSalesAnalytics error:', error);
    throw error;
  }
};