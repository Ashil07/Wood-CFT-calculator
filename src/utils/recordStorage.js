import db, { initDatabase, isFirebaseAvailable, syncToFirebase, syncFromFirebase } from './database'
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
  serverTimestamp,
  Timestamp
} from 'firebase/firestore'
import { db as firestoreDb } from '../config/firebase'

// Initialize database on first import
let dbInitialized = false

const ensureDbInitialized = async () => {
  if (!dbInitialized) {
    await initDatabase()
    dbInitialized = true
  }
}

// Convert Firestore timestamp to ISO string
const convertTimestamp = (timestamp) => {
  if (timestamp && timestamp.toDate) {
    return timestamp.toDate().toISOString()
  }
  if (timestamp && timestamp.seconds) {
    return new Date(timestamp.seconds * 1000).toISOString()
  }
  return timestamp || new Date().toISOString()
}

// Utility functions for managing saved records using Firebase + IndexedDB

export const saveRecord = async (key, data) => {
  try {
    await ensureDbInitialized()
    
    if (key === 'current') {
      // Save current draft to IndexedDB
      await db.current.put({ id: 'current', ...data })
      // Also keep in localStorage as backup
      localStorage.setItem('woodCft_current', JSON.stringify(data))
      
      // Optionally sync current draft to Firebase (if needed)
      if (isFirebaseAvailable()) {
        try {
          await setDoc(doc(firestoreDb, 'current', 'draft'), {
            ...data,
            updatedAt: serverTimestamp()
          })
        } catch (error) {
          console.error('Error syncing current draft to Firebase:', error)
        }
      }
    } else {
      // Save to records
      const recordData = data.createdAt 
        ? data 
        : { ...data, createdAt: new Date().toISOString() }
      
      // Save to IndexedDB first (for offline access)
      const localId = await db.records.add({
        ...recordData,
        firebaseId: null // Will be set after Firebase sync
      })
      
      // Sync to Firebase if available
      if (isFirebaseAvailable()) {
        try {
          const firebaseData = {
            ...recordData,
            createdAt: recordData.createdAt ? Timestamp.fromDate(new Date(recordData.createdAt)) : serverTimestamp(),
            syncedAt: serverTimestamp()
          }
          
          const docRef = await addDoc(collection(firestoreDb, 'records'), firebaseData)
          
          // Update local record with Firebase ID
          await db.records.update(localId, { firebaseId: docRef.id })
          
          console.log('Record saved to Firebase:', docRef.id)
        } catch (error) {
          console.error('Error saving to Firebase:', error)
          // Record is still saved locally, will sync later
        }
      }
      
      // Fallback to localStorage
      try {
        const records = JSON.parse(localStorage.getItem('woodCftRecords') || '[]')
        records.unshift(recordData)
        localStorage.setItem('woodCftRecords', JSON.stringify(records))
      } catch (err) {
        console.error('localStorage fallback failed:', err)
      }
    }
  } catch (e) {
    console.error('Error saving record:', e)
    // Fallback to localStorage
    try {
      if (key === 'current') {
        localStorage.setItem('woodCft_current', JSON.stringify(data))
      } else {
        const records = JSON.parse(localStorage.getItem('woodCftRecords') || '[]')
        records.unshift(data)
        localStorage.setItem('woodCftRecords', JSON.stringify(records))
      }
    } catch (err) {
      console.error('localStorage fallback also failed:', err)
    }
  }
}

export const getCurrentRecord = async () => {
  try {
    await ensureDbInitialized()
    
    // Try Firebase first if available
    if (isFirebaseAvailable()) {
      try {
        const docRef = doc(firestoreDb, 'current', 'draft')
        const docSnap = await getDoc(docRef)
        
        if (docSnap.exists()) {
          const data = docSnap.data()
          const { updatedAt, ...recordData } = data
          
          // Also save to IndexedDB for offline access
          await db.current.put({ id: 'current', ...recordData })
          return recordData
        }
      } catch (error) {
        console.error('Error loading from Firebase:', error)
      }
    }
    
    // Fallback to IndexedDB
    const record = await db.current.get('current')
    if (record) {
      const { id, ...data } = record
      return data
    }
    
    // Fallback to localStorage
    const localData = localStorage.getItem('woodCft_current')
    return localData ? JSON.parse(localData) : null
  } catch (e) {
    console.error('Error loading current record:', e)
    try {
      const data = localStorage.getItem('woodCft_current')
      return data ? JSON.parse(data) : null
    } catch (err) {
      return null
    }
  }
}

export const getAllRecords = async () => {
  try {
    await ensureDbInitialized()
    
    // Try Firebase first if available
    if (isFirebaseAvailable()) {
      try {
        const q = query(collection(firestoreDb, 'records'), orderBy('createdAt', 'desc'))
        const querySnapshot = await getDocs(q)
        
        const firebaseRecords = querySnapshot.docs.map(docSnapshot => {
          const data = docSnapshot.data()
          return {
            id: docSnapshot.id,
            firebaseId: docSnapshot.id,
            ...data,
            createdAt: convertTimestamp(data.createdAt)
          }
        })
        
        // Merge with local records and sync
        const localRecords = await db.records.toArray()
        const mergedRecords = [...firebaseRecords]
        
        // Add local-only records (not yet synced)
        for (const localRecord of localRecords) {
          if (!localRecord.firebaseId) {
            mergedRecords.push({
              ...localRecord,
              id: localRecord.id || Date.now()
            })
          }
        }
        
        // Sort by createdAt
        mergedRecords.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0)
          const dateB = new Date(b.createdAt || 0)
          return dateB - dateA
        })
        
        return mergedRecords
      } catch (error) {
        console.error('Error loading from Firebase:', error)
      }
    }
    
    // Fallback to IndexedDB
    const records = await db.records.orderBy('createdAt').reverse().toArray()
    return records.map(record => ({
      ...record,
      id: record.firebaseId || record.id
    }))
  } catch (e) {
    console.error('Error loading records:', e)
    try {
      const records = localStorage.getItem('woodCftRecords')
      return records ? JSON.parse(records) : []
    } catch (err) {
      return []
    }
  }
}

export const deleteRecord = async (id) => {
  try {
    await ensureDbInitialized()
    
    // Delete from Firebase if available
    if (isFirebaseAvailable()) {
      try {
        // Check if it's a Firebase ID
        const localRecord = await db.records.where('firebaseId').equals(id).first()
        if (localRecord || id.length > 15) {
          // Likely a Firebase ID
          await deleteDoc(doc(firestoreDb, 'records', id))
        }
      } catch (error) {
        console.error('Error deleting from Firebase:', error)
      }
    }
    
    // Delete from IndexedDB
    try {
      // Try by firebaseId first
      const recordByFirebaseId = await db.records.where('firebaseId').equals(id).first()
      if (recordByFirebaseId) {
        await db.records.delete(recordByFirebaseId.id)
      } else {
        // Try by local id
        await db.records.delete(parseInt(id))
      }
    } catch (error) {
      console.error('Error deleting from IndexedDB:', error)
    }
    
    // Fallback to localStorage
    try {
      const records = JSON.parse(localStorage.getItem('woodCftRecords') || '[]')
      const filtered = records.filter(r => r.id !== id && r.firebaseId !== id)
      localStorage.setItem('woodCftRecords', JSON.stringify(filtered))
    } catch (err) {
      console.error('localStorage fallback also failed:', err)
    }
  } catch (e) {
    console.error('Error deleting record:', e)
  }
}

export const loadRecord = async (id) => {
  try {
    await ensureDbInitialized()
    
    let record = null
    
    // Try Firebase first if available
    if (isFirebaseAvailable() && id.length > 15) {
      try {
        const docRef = doc(firestoreDb, 'records', id)
        const docSnap = await getDoc(docRef)
        
        if (docSnap.exists()) {
          const data = docSnap.data()
          record = {
            id: docSnap.id,
            ...data,
            createdAt: convertTimestamp(data.createdAt)
          }
        }
      } catch (error) {
        console.error('Error loading from Firebase:', error)
      }
    }
    
    // Fallback to IndexedDB
    if (!record) {
      const recordByFirebaseId = await db.records.where('firebaseId').equals(id).first()
      if (recordByFirebaseId) {
        record = recordByFirebaseId
      } else {
        record = await db.records.get(parseInt(id))
      }
    }
    
    if (record) {
      // Load into current record
      const { id: recordId, firebaseId, createdAt, ...currentData } = record
      await db.current.put({ id: 'current', ...currentData })
      
      // Also update Firebase current draft
      if (isFirebaseAvailable()) {
        try {
          await setDoc(doc(firestoreDb, 'current', 'draft'), {
            ...currentData,
            updatedAt: serverTimestamp()
          })
        } catch (error) {
          console.error('Error updating Firebase current draft:', error)
        }
      }
      
      // Also update localStorage as backup
      localStorage.setItem('woodCft_current', JSON.stringify(currentData))
      return currentData
    }
    
    return null
  } catch (e) {
    console.error('Error loading record:', e)
    try {
      const records = JSON.parse(localStorage.getItem('woodCftRecords') || '[]')
      const record = records.find(r => r.id === id || r.firebaseId === id)
      if (record) {
        const { id: recordId, firebaseId, createdAt, ...currentData } = record
        localStorage.setItem('woodCft_current', JSON.stringify(currentData))
        return currentData
      }
      return null
    } catch (err) {
      return null
    }
  }
}

export const updateRecord = async (id, data) => {
  try {
    await ensureDbInitialized()
    
    // Update in Firebase if available
    if (isFirebaseAvailable()) {
      try {
        await updateDoc(doc(firestoreDb, 'records', id), {
          ...data,
          updatedAt: serverTimestamp()
        })
      } catch (error) {
        console.error('Error updating in Firebase:', error)
      }
    }
    
    // Update in IndexedDB
    const record = await db.records.where('firebaseId').equals(id).first()
    if (record) {
      await db.records.update(record.id, data)
    }
  } catch (e) {
    console.error('Error updating record:', e)
  }
}

// Get record count
export const getRecordCount = async () => {
  try {
    await ensureDbInitialized()
    
    if (isFirebaseAvailable()) {
      try {
        const querySnapshot = await getDocs(collection(firestoreDb, 'records'))
        return querySnapshot.size
      } catch (error) {
        console.error('Error getting count from Firebase:', error)
      }
    }
    
    return await db.records.count()
  } catch (e) {
    console.error('Error getting record count:', e)
    return 0
  }
}

// Manual sync function (can be called by user)
export const manualSync = async () => {
  await ensureDbInitialized()
  await syncToFirebase()
  await syncFromFirebase()
}
