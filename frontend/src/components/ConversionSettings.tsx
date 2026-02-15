import type { TargetFormat } from '../types'

interface ConversionSettingsProps {
  targetFormat: TargetFormat
  setTargetFormat: (f: TargetFormat) => void
  quality: number
  setQuality: (q: number) => void
  resizeWidth: string
  setResizeWidth: (w: string) => void
  resizeHeight: string
  setResizeHeight: (h: string) => void
  preserveMetadata: boolean
  setPreserveMetadata: (p: boolean) => void
  disabled: boolean
}

const FORMATS: { value: TargetFormat; label: string }[] = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'webp', label: 'WebP' },
  { value: 'avif', label: 'AVIF' },
  { value: 'tiff', label: 'TIFF' },
]

export default function ConversionSettings(props: ConversionSettingsProps) {
  const { targetFormat, setTargetFormat, quality, setQuality, resizeWidth, setResizeWidth, resizeHeight, setResizeHeight, preserveMetadata, setPreserveMetadata, disabled } = props

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <div className="flex-1 min-w-[140px]">
          <label htmlFor="format-select" className="block text-sm font-medium text-gray-700 mb-1">Target Format</label>
          <select
            id="format-select"
            value={targetFormat}
            onChange={(e) => setTargetFormat(e.target.value as TargetFormat)}
            disabled={disabled}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            aria-label="Select target image format"
          >
            {FORMATS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[180px]">
          <label htmlFor="quality-slider" className="block text-sm font-medium text-gray-700 mb-1">
            Quality: {quality}%
          </label>
          <input
            id="quality-slider"
            type="range"
            min={1}
            max={100}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            disabled={disabled}
            className="w-full accent-blue-600"
            aria-label="Image quality"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="flex-1 min-w-[120px]">
          <label htmlFor="resize-width" className="block text-sm font-medium text-gray-700 mb-1">Resize Width (px)</label>
          <input
            id="resize-width"
            type="number"
            min={1}
            placeholder="Auto"
            value={resizeWidth}
            onChange={(e) => setResizeWidth(e.target.value)}
            disabled={disabled}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex-1 min-w-[120px]">
          <label htmlFor="resize-height" className="block text-sm font-medium text-gray-700 mb-1">Resize Height (px)</label>
          <input
            id="resize-height"
            type="number"
            min={1}
            placeholder="Auto"
            value={resizeHeight}
            onChange={(e) => setResizeHeight(e.target.value)}
            disabled={disabled}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={preserveMetadata}
              onChange={(e) => setPreserveMetadata(e.target.checked)}
              disabled={disabled}
              className="w-4 h-4 accent-blue-600"
            />
            <span className="text-sm text-gray-700">Preserve metadata</span>
          </label>
        </div>
      </div>
    </div>
  )
}
