import type { UploadedFile } from '../types'

interface FilePreviewProps {
  files: UploadedFile[]
  onRemove: (index: number) => void
  disabled: boolean
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function FilePreview({ files, onRemove, disabled }: FilePreviewProps) {
  if (files.length === 0) return null

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {files.map((f, i) => (
        <div key={i} className="relative group bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          <img src={f.preview} alt={f.file.name} className="w-full h-24 object-cover" />
          <div className="p-2">
            <p className="text-xs font-medium text-gray-700 truncate" title={f.file.name}>{f.file.name}</p>
            <p className="text-xs text-gray-400">
              {formatSize(f.file.size)}
              {f.dimensions && ` \u00B7 ${f.dimensions.width}\u00D7${f.dimensions.height}`}
            </p>
          </div>
          {!disabled && (
            <button
              onClick={() => onRemove(i)}
              className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label={`Remove ${f.file.name}`}
            >
              &times;
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
