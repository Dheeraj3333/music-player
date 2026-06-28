/**
 * File System Access API integration with IndexedDB
 * Allows persistent file access across browser sessions
 */

import { Track } from "./types";

const DB_NAME = "MusicPlayerDB";
const DB_VERSION = 2; // Increment version to force onupgradeneeded
const STORE_NAME = "directoryHandles";

interface StoredDirectoryHandle {
  id: string;
  handle: FileSystemDirectoryHandle;
}

let db: IDBDatabase | null = null;

/**
 * Initialize IndexedDB with proper error handling
 */
async function initDB(): Promise<IDBDatabase> {
  if (db) {
    // Verify the object store exists
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      db = null; // Reset and reinitialize
    } else {
      return db;
    }
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error("IndexedDB open error:", request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      const database = request.result;
      // Double-check object store exists
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        console.warn(
          `Object store ${STORE_NAME} not found, closing and reinitializing...`
        );
        database.close();
        db = null;
        // Increment version and try again
        return initDB().then(resolve).catch(reject);
      }
      db = database;
      resolve(database);
    };

    request.onupgradeneeded = (event) => {
      try {
        const database = (event.target as IDBOpenDBRequest).result;
        // Delete old store if it exists
        if (database.objectStoreNames.contains(STORE_NAME)) {
          database.deleteObjectStore(STORE_NAME);
        }
        // Create fresh object store
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      } catch (error) {
        console.error("Error during onupgradeneeded:", error);
      }
    };

    request.onblocked = () => {
      console.warn("IndexedDB open blocked - close other tabs with this site open");
    };
  });
}

/**
 * Save a directory handle to IndexedDB
 */
async function saveDirectoryHandle(
  dirName: string,
  handle: FileSystemDirectoryHandle
): Promise<void> {
  try {
    const database = await initDB();
    
    return new Promise((resolve, reject) => {
      try {
        const transaction = database.transaction(STORE_NAME, "readwrite");
        const store = transaction.objectStore(STORE_NAME);

        const storedHandle: StoredDirectoryHandle = {
          id: dirName,
          handle,
        };

        const request = store.put(storedHandle);
        
        request.onerror = () => {
          console.error("Error saving directory handle:", request.error);
          reject(request.error);
        };
        
        request.onsuccess = () => {
          console.log(`Directory handle saved: ${dirName}`);
          resolve();
        };

        transaction.onerror = () => {
          console.error("Transaction error during save:", transaction.error);
          reject(transaction.error);
        };
      } catch (error) {
        console.error("Error creating transaction:", error);
        reject(error);
      }
    });
  } catch (error) {
    console.error("Failed to save directory handle:", error);
    throw error;
  }
}

/**
 * Load all stored directory handles and return audio files as Tracks
 */
async function loadFromStoredDirectories(): Promise<Track[]> {
  if (!("storage" in navigator) || !("getDirectory" in navigator.storage)) {
    return []; // File System Access API not supported
  }

  try {
    const database = await initDB();
    
    const storedHandles: StoredDirectoryHandle[] = await new Promise(
      (resolve, reject) => {
        try {
          const transaction = database.transaction(STORE_NAME, "readonly");
          const store = transaction.objectStore(STORE_NAME);
          const request = store.getAll();

          request.onerror = () => {
            console.error("Error loading stored handles:", request.error);
            reject(request.error);
          };
          
          request.onsuccess = () => {
            console.log(`Loaded ${request.result.length} stored directories`);
            resolve(request.result);
          };

          transaction.onerror = () => {
            console.error("Transaction error during load:", transaction.error);
            reject(transaction.error);
          };
        } catch (error) {
          console.error("Error creating read transaction:", error);
          reject(error);
        }
      }
    );

    const tracks: Track[] = [];
    const audioExtensions = /\.(mp3|wav|ogg|flac|m4a|aac|opus)$/i;

    for (const stored of storedHandles) {
      try {
        // Request permission to access the directory
        const permissionStatus = await (stored.handle as any).queryPermission({
          mode: "read",
        });

        if (permissionStatus !== "granted") {
          const requested = await (stored.handle as any).requestPermission({
            mode: "read",
          });
          if (requested !== "granted") {
            console.warn(
              `No permission to access directory: ${stored.id}`
            );
            continue;
          }
        }

        // Get all audio files from the directory
        for await (const entry of stored.handle.values()) {
          if (
            entry.kind === "file" &&
            audioExtensions.test(entry.name)
          ) {
            const file = await (entry as FileSystemFileHandle).getFile();
            const url = URL.createObjectURL(file);
            const { fileToTrack } = await import("./utils");

            const track = fileToTrack(file);
            tracks.push({ ...track, url });
          }
        }
      } catch (error) {
        console.error(
          `Failed to load from directory ${stored.id}:`,
          error
        );
        // Continue with next directory
      }
    }

    console.log(`Successfully loaded ${tracks.length} tracks from stored directories`);
    return tracks;
  } catch (error) {
    console.error("Failed to load from stored directories:", error);
    return [];
  }
}

/**
 * Open a directory picker and save the handle
 */
async function pickAndSaveDirectory(): Promise<Track[]> {
  if (!("storage" in navigator) || !("getDirectory" in navigator.storage)) {
    throw new Error("File System Access API not supported in your browser");
  }

  try {
    const dirHandle = await (window as any).showDirectoryPicker({
      mode: "read",
      startIn: "music",
    });

    // Save the directory handle
    await saveDirectoryHandle(
      dirHandle.name || "music-library",
      dirHandle
    );

    // Load files from the selected directory
    const tracks: Track[] = [];
    const audioExtensions = /\.(mp3|wav|ogg|flac|m4a|aac|opus)$/i;
    const { fileToTrack } = await import("./utils");

    for await (const entry of dirHandle.values()) {
      if (
        entry.kind === "file" &&
        audioExtensions.test(entry.name)
      ) {
        const file = await (entry as FileSystemFileHandle).getFile();
        const url = URL.createObjectURL(file);
        const track = fileToTrack(file);
        tracks.push({ ...track, url });
      }
    }

    return tracks;
  } catch (error) {
    if ((error as Error).name === "AbortError") {
      return [];
    }
    throw error;
  }
}

/**
 * Remove a stored directory handle
 */
async function removeStoredDirectory(dirName: string): Promise<void> {
  try {
    const database = await initDB();
    return new Promise((resolve, reject) => {
      try {
        const transaction = database.transaction(STORE_NAME, "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(dirName);

        request.onerror = () => {
          console.error("Error deleting directory handle:", request.error);
          reject(request.error);
        };
        
        request.onsuccess = () => {
          console.log(`Directory handle removed: ${dirName}`);
          resolve();
        };

        transaction.onerror = () => {
          console.error("Transaction error during delete:", transaction.error);
          reject(transaction.error);
        };
      } catch (error) {
        console.error("Error creating delete transaction:", error);
        reject(error);
      }
    });
  } catch (error) {
    console.error("Failed to remove stored directory:", error);
  }
}

/**
 * Check if File System Access API is supported
 */
function isFileSystemAccessSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "storage" in navigator &&
    "getDirectory" in navigator.storage &&
    "showDirectoryPicker" in window
  );
}

/**
 * Get all stored directory names
 */
async function getStoredDirectories(): Promise<string[]> {
  try {
    const database = await initDB();
    return new Promise((resolve, reject) => {
      try {
        const transaction = database.transaction(STORE_NAME, "readonly");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAllKeys();

        request.onerror = () => {
          console.error("Error getting directory keys:", request.error);
          reject(request.error);
        };
        
        request.onsuccess = () => {
          resolve((request.result || []) as string[]);
        };

        transaction.onerror = () => {
          console.error("Transaction error during getAllKeys:", transaction.error);
          reject(transaction.error);
        };
      } catch (error) {
        console.error("Error creating keys transaction:", error);
        reject(error);
      }
    });
  } catch (error) {
    console.error("Failed to get stored directories:", error);
    return [];
  }
}

/**
 * Check permission status and refresh access to a stored directory
 */
async function refreshDirectoryAccess(dirName: string): Promise<boolean> {
  try {
    const database = await initDB();
    const stored = await new Promise<StoredDirectoryHandle | null>(
      (resolve, reject) => {
        try {
          const transaction = database.transaction(STORE_NAME, "readonly");
          const store = transaction.objectStore(STORE_NAME);
          const request = store.get(dirName);

          request.onerror = () => {
            console.error("Error getting directory handle:", request.error);
            reject(request.error);
          };
          
          request.onsuccess = () => {
            resolve(request.result || null);
          };

          transaction.onerror = () => {
            console.error("Transaction error during get:", transaction.error);
            reject(transaction.error);
          };
        } catch (error) {
          console.error("Error creating get transaction:", error);
          reject(error);
        }
      }
    );

    if (!stored) {
      console.warn(`Directory ${dirName} not found in storage`);
      return false;
    }

    const permissionStatus = await (stored.handle as any).queryPermission({
      mode: "read",
    });

    if (permissionStatus !== "granted") {
      const requested = await (stored.handle as any).requestPermission({
        mode: "read",
      });
      console.log(
        `Permission for ${dirName}: ${
          requested === "granted" ? "granted" : "denied"
        }`
      );
      return requested === "granted";
    }

    return true;
  } catch (error) {
    console.error(`Failed to refresh access for directory ${dirName}:`, error);
    return false;
  }
}

export {
  initDB,
  saveDirectoryHandle,
  loadFromStoredDirectories,
  pickAndSaveDirectory,
  removeStoredDirectory,
  isFileSystemAccessSupported,
  getStoredDirectories,
  refreshDirectoryAccess,
};
