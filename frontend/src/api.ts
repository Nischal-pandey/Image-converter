import type { ConvertResponse, TargetFormat } from './types'

const API_BASE = ''

export async function convertImages(
  files: File[],
  targetFormat: TargetFormat,
  quality: number,
  resizeWidth: number | null,
  resizeHeight: number | null,
  preserveMetadata: boolean,
  onProgress?: (percent: number) => void,
): Promise<ConvertResponse> {
  const formData = new FormData()
  files.forEach((f) => formData.append('files', f))
  formData.append('target_format', targetFormat)
  formData.append('quality', String(quality))
  if (resizeWidth) formData.append('resize_width', String(resizeWidth))
  if (resizeHeight) formData.append('resize_height', String(resizeHeight))
  formData.append('preserve_metadata', String(preserveMetadata))

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_BASE}/api/convert`)

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText))
      } else {
        try {
          const err = JSON.parse(xhr.responseText)
          reject(new Error(err.detail || 'Conversion failed'))
        } catch {
          reject(new Error(`Server error (${xhr.status})`))
        }
      }
    }

    xhr.onerror = () => reject(new Error('Network error'))
    xhr.send(formData)
  })
}

export function getDownloadUrl(fileId: string): string {
  return `${API_BASE}/api/download/${fileId}`
}

export async function downloadZip(fileIds: string[]): Promise<Blob> {
  const res = await fetch(`${API_BASE}/api/download-zip`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fileIds),
  })
  if (!res.ok) throw new Error('Failed to download zip')
  return res.blob()
}
