export interface UploadedFile {
  file: File
  preview: string
  dimensions?: { width: number; height: number }
}

export interface ConvertedFile {
  file_id: string
  filename: string
  original_filename: string
  download_url: string
  original_format: string
  target_format: string
  original_dimensions: { width: number; height: number }
  new_dimensions: { width: number; height: number }
  new_size_bytes: number
}

export interface ConvertResponse {
  success: boolean
  files: ConvertedFile[]
}

export type TargetFormat = 'png' | 'jpeg' | 'webp' | 'avif' | 'tiff'
