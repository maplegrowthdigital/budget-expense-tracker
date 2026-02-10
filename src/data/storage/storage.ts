import type { AppData, StorageEngine } from './types'
import { coerceLoadedData, stringifyAppData } from './serialize'
import { idbGet, idbSet } from './indexeddb'

const KEY = 'bet:data'

export class LocalStorageEngine implements StorageEngine {
  async load(): Promise<AppData> {
    return coerceLoadedData(localStorage.getItem(KEY))
  }

  async save(data: AppData): Promise<void> {
    localStorage.setItem(KEY, stringifyAppData(data))
  }
}

export class IndexedDbEngine implements StorageEngine {
  async load(): Promise<AppData> {
    const fromIdb = await idbGet(KEY)
    if (fromIdb) return coerceLoadedData(fromIdb)

    // One-time migration path: if user has data in localStorage, move it to IndexedDB.
    const fromLs = localStorage.getItem(KEY)
    if (fromLs) {
      const data = coerceLoadedData(fromLs)
      await this.save(data)
      return data
    }

    return coerceLoadedData(null)
  }

  async save(data: AppData): Promise<void> {
    await idbSet(KEY, stringifyAppData(data))
  }
}

export function downloadTextFile(filename: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
