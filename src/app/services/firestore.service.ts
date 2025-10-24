import {inject, Injectable} from '@angular/core';
import {
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  WhereFilterOp
} from '@angular/fire/firestore';

export type UUID = `${string}-${string}-${string}-${string}-${string}`

@Injectable({
  providedIn: 'root',
})
export class FirestoreService {

  private firestore: Firestore = inject(Firestore);

  constructor() {
  }

  async getItemsByFilters<T>(collectionName: string, filters: {
    field: string,
    operator: WhereFilterOp,
    value: any
  }[]) {
    const itemsRef = collection(this.firestore, collectionName);

    let q = query(itemsRef);

    filters.forEach(filter => {
      q = query(q, where(filter.field, filter.operator, filter.value));
    });

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map(doc => ({id: doc.id, ...doc.data()}) as T);
  }

  async getAllItems<T>(collectionName: string) {
    const itemsRef = collection(this.firestore, collectionName);
    const snapshot = await getDocs(itemsRef);
    return snapshot.docs.map(doc => ({id: doc.id, ...doc.data()}) as T);
  }

  async addItem(collectionName: string, item: any) {
    const itemsRef = collection(this.firestore, collectionName);
    return await setDoc(doc(itemsRef, item.id), item);
  }

  async updateItem(collectionName: string, id: string, item: any) {
    const itemRef = doc(this.firestore, collectionName, id);
    await updateDoc(itemRef, item);
  }

  async deleteItem(collectionName: string, id: string) {
    const itemRef = doc(this.firestore, collectionName, id);
    await deleteDoc(itemRef);
  }
}
