import { useState, useCallback } from 'react'
import DropZone from './components/DropZone'
import FilePreview from './components/FilePreview'
import ConversionSettings from './components/ConversionSettings'
import ResultsPanel from './components/ResultsPanel'
import Toast from './components/Toast'
import { convertImages } from './api'
import type { UploadedFile, ConvertedFile, TargetFormat } from './types'

function App() {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('png')
  const [quality, setQuality] = useState(85)
  const [resizeWidth, setResizeWidth] = useState('')
  const [resizeHeight, setResizeHeight] = useState('')
  const [preserveMetadata, setPreserveMetadata] = useState(false)
  const [converting, setConverting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState<ConvertedFile[]>([])
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type })
  }, [])

  const handleFiles = useCallback((newFiles: File[]) => {
    const MAX_SIZE = 20 * 1024 * 1024
    const tooBig = newFiles.filter((f) => f.size > MAX_SIZE)
    if (tooBig.length > 0) {
      showToast(`${tooBig.map((f) => f.name).join(', ')} exceeds 20MB limit`, 'error')
    }

    const valid = newFiles.filter((f) => f.size <= MAX_SIZE)
    const uploaded: UploadedFile[] = valid.map((file) => {
      const preview = URL.createObjectURL(file)
      const uf: UploadedFile = { file, preview }

      const img = new window.Image()
      img.onload = () => {
        setFiles((prev) =>
          prev.map((pf) =>
            pf.file === file ? { ...pf, dimensions: { width: img.width, height: img.height } } : pf,
          ),
        )
      }
      img.src = preview

      return uf
    })

    setFiles((prev) => [...prev, ...uploaded])
    setResults([])
  }, [showToast])

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => {
      URL.revokeObjectURL(prev[index].preview)
      return prev.filter((_, i) => i !== index)
    })
  }, [])

  const handleConvert = async () => {
    if (files.length === 0) return
    setConverting(true)
    setProgress(0)
    setResults([])

    try {
      const res = await convertImages(
        files.map((f) => f.file),
        targetFormat,
        quality,
        resizeWidth ? parseInt(resizeWidth) : null,
        resizeHeight ? parseInt(resizeHeight) : null,
        preserveMetadata,
        setProgress,
      )
      setResults(res.files)
      showToast(`Successfully converted ${res.files.length} image(s)!`, 'success')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Conversion failed'
      showToast(msg, 'error')
    } finally {
      setConverting(false)
      setProgress(0)
    }
  }

  const handleReset = () => {
    files.forEach((f) => URL.revokeObjectURL(f.preview))
    setFiles([])
    setResults([])
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 py-8 px-4">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Image Converter</h1>
          <p className="text-gray-500">Convert images between PNG, JPEG, WebP, AVIF, and TIFF formats</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
          <DropZone onFiles={handleFiles} disabled={converting} />

          <FilePreview files={files} onRemove={removeFile} disabled={converting} />

          {files.length > 0 && (
            <>
              <ConversionSettings
                targetFormat={targetFormat} setTargetFormat={setTargetFormat}
                quality={quality} setQuality={setQuality}
                resizeWidth={resizeWidth} setResizeWidth={setResizeWidth}
                resizeHeight={resizeHeight} setResizeHeight={setResizeHeight}
                preserveMetadata={preserveMetadata} setPreserveMetadata={setPreserveMetadata}
                disabled={converting}
              />

              <div className="flex gap-3">
                <button
                  onClick={handleConvert}
                  disabled={converting || files.length === 0}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3 rounded-xl transition-colors"
                  aria-label="Convert images"
                >
                  {converting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Converting... {progress}%
                    </span>
                  ) : (
                    `Convert ${files.length} Image${files.length > 1 ? 's' : ''}`
                  )}
                </button>
                <button
                  onClick={handleReset}
                  disabled={converting}
                  className="px-6 py-3 border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 rounded-xl font-medium transition-colors"
                  aria-label="Clear all images"
                >
                  Clear
                </button>
              </div>

              {converting && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
              )}
            </>
          )}

          <ResultsPanel results={results} onToast={showToast} />
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Max file size: 20MB per image. Supported input: PNG, JPEG, WebP, AVIF, TIFF, BMP, GIF.
        </p>
      </div>
    </div>
  )
}

export default App
