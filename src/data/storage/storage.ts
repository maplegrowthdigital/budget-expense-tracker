import type { AppData, StorageEngine } from './types'
import { coerceLoadedData, stringifyAppData } from './serialize'

const KEY = 'bet:data'

export class LocalStorageEngine implements StorageEngine {
  load(): AppData {
    return coerceLoadedData(localStorage.getItem(KEY))
  }

  save(data: AppData): void {
    localStorage.setItem(KEY, stringifyAppData(data))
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

