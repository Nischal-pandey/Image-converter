import type { ConvertedFile } from '../types'
import { getDownloadUrl, downloadZip } from '../api'

interface ResultsPanelProps {
  results: ConvertedFile[]
  onToast: (msg: string, type: 'success' | 'error') => void
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function ResultsPanel({ results, onToast }: ResultsPanelProps) {
  if (results.length === 0) return null

  const handleDownloadAll = async () => {
    try {
      const blob = await downloadZip(results.map((r) => r.file_id))
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'converted_images.zip'
      a.click()
      URL.revokeObjectURL(url)
      onToast('Zip downloaded!', 'success')
    } catch {
      onToast('Failed to download zip', 'error')
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800">Converted Images</h3>
        {results.length > 1 && (
          <button
            onClick={handleDownloadAll}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            aria-label="Download all converted images as zip"
          >
            Download All (.zip)
          </button>
        )}
      </div>

      <div className="space-y-2">
        {results.map((r) => (
          <div key={r.file_id} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{r.filename}</p>
              <p className="text-xs text-gray-500">
                {r.original_format} &rarr; {r.target_format.toUpperCase()} &middot; {formatSize(r.new_size_bytes)} &middot; {r.new_dimensions.width}&times;{r.new_dimensions.height}
              </p>
            </div>
            <div className="flex gap-2 ml-3">
              <a
                href={getDownloadUrl(r.file_id)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                aria-label={`Open ${r.filename} in new tab`}
              >
                View
              </a>
              <a
                href={getDownloadUrl(r.file_id)}
                download={r.filename}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm font-medium transition-colors"
                aria-label={`Download ${r.filename}`}
              >
                Download
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
