import Dexie from 'dexie'
import { db as firestoreDb } from '../config/firebase'
import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy,
  setDoc,
  serverTimestamp
} from 'firebase/firestore'

// Initialize IndexedDB database (for offline cache)
const db = new Dexie('WoodCFTDB')

// Define database schema
db.version(1).stores({
  records: '++id, partyName, woodType, date, createdAt, mode, firebaseId',
  current: 'id'
})

// Check if Firebase is available
const isFirebaseAvailable = () => {
  return firestoreDb !== null && firestoreDb !== undefined
}

// Migration: Import data from localStorage if exists
export const migrateFromLocalStorage = async () => {
  try {
    // Check if migration already done
    const migrationDone = localStorage.getItem('woodCft_migration_done')
    if (migrationDone) {
      return
    }

    // Migrate current record
    const currentData = localStorage.getItem('woodCft_current')
    if (currentData) {
      try {
        const data = JSON.parse(currentData)
        await db.current.put({ id: 'current', ...data })
      } catch (e) {
        console.error('Error migrating current record:', e)
      }
    }

    // Migrate saved records
    const recordsData = localStorage.getItem('woodCftRecords')
    if (recordsData) {
      try {
        const records = JSON.parse(recordsData)
        if (records.length > 0) {
          await db.records.bulkAdd(records)
        }
      } catch (e) {
        console.error('Error migrating records:', e)
      }
    }

    // Mark migration as done
    localStorage.setItem('woodCft_migration_done', 'true')
    console.log('Migration from localStorage to IndexedDB completed')
  } catch (error) {
    console.error('Migration error:', error)
  }
}

// Sync IndexedDB records to Firebase
export const syncToFirebase = async () => {
  if (!isFirebaseAvailable()) {
    console.log('Firebase not available, skipping sync')
    return
  }

  try {
    const localRecords = await db.records.filter(record => !record.firebaseId).toArray()
    
    for (const record of localRecords) {
      try {
        const { id, firebaseId, ...recordData } = record
        const docRef = await addDoc(collection(firestoreDb, 'records'), {
          ...recordData,
          createdAt: recordData.createdAt || serverTimestamp(),
          syncedAt: serverTimestamp()
        })
        
        // Update local record with Firebase ID
        await db.records.update(id, { firebaseId: docRef.id })
        console.log('Synced record to Firebase:', docRef.id)
      } catch (error) {
        console.error('Error syncing record to Firebase:', error)
      }
    }
  } catch (error) {
    console.error('Error syncing to Firebase:', error)
  }
}

// Sync Firebase records to IndexedDB
export const syncFromFirebase = async () => {
  if (!isFirebaseAvailable()) {
    console.log('Firebase not available, skipping sync')
    return
  }

  try {
    const q = query(collection(firestoreDb, 'records'), orderBy('createdAt', 'desc'))
    const querySnapshot = await getDocs(q)
    
    for (const docSnapshot of querySnapshot.docs) {
      const firebaseData = docSnapshot.data()
      const firebaseId = docSnapshot.id
      
      // Check if record already exists locally
      const existing = await db.records.where('firebaseId').equals(firebaseId).first()
      
      if (!existing) {
        // Add new record from Firebase
        await db.records.add({
          ...firebaseData,
          firebaseId,
          id: Date.now() + Math.random() // Generate local ID
        })
        console.log('Synced record from Firebase:', firebaseId)
      }
    }
  } catch (error) {
    console.error('Error syncing from Firebase:', error)
  }
}

// Initialize database and run migration
export const initDatabase = async () => {
  try {
    await db.open()
    await migrateFromLocalStorage()
    
    // Sync with Firebase if available
    if (isFirebaseAvailable()) {
      // Sync local records to Firebase (upload)
      await syncToFirebase()
      // Sync Firebase records to local (download)
      await syncFromFirebase()
    }
    
    return db
  } catch (error) {
    console.error('Database initialization error:', error)
    throw error
  }
}

export default db
export { isFirebaseAvailable }
