import { useEffect, useState } from 'react'
import { Upload, X } from 'lucide-react'
import { Input } from '@/components/common/Input'
import type { MediaKind } from '@/services/cloudinary/upload'

interface MediaFieldProps {
  label: string
  kind: MediaKind
  /** Link already saved or pasted by hand */
  value: string
  onChange: (value: string) => void
  /** File picked from this computer; uploaded when the form is saved */
  file: File | null
  onFile: (file: File | null) => void
  /** Upload percentage while saving */
  progress?: number
}

export function MediaField({ label, kind, value, onChange, file, onFile, progress }: MediaFieldProps) {
  const [localUrl, setLocalUrl] = useState('')

  useEffect(() => {
    if (!file) return setLocalUrl('')
    const url = URL.createObjectURL(file)
    setLocalUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const src = localUrl || value

  return (
    <div className="space-y-2">
      <p className="text-body-sm font-medium text-text-secondary">{label}</p>

      {file ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface-overlay px-4 py-2">
          <span className="truncate text-body-sm text-text-primary">{file.name}</span>
          <button type="button" aria-label={`Remove ${file.name}`} onClick={() => onFile(null)} className="text-text-tertiary hover:text-brand-red">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border-default px-4 py-4 text-body-sm text-text-secondary hover:border-brand-green hover:text-brand-green transition-colors focus-within:border-brand-green">
          <Upload className="h-4 w-4" />
          Choose {kind === 'audio' ? 'an audio file' : 'an image'}
          <input
            type="file"
            aria-label={`${label} file`}
            accept={`${kind}/*`}
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          />
        </label>
      )}

      {!file && (
        <Input type="url" aria-label={`${label} link`} value={value} onChange={(e) => onChange(e.target.value.trim())} placeholder="or paste a link: https://..." />
      )}

      {progress !== undefined && (
        <div className="h-2 overflow-hidden rounded-full bg-surface-highlight" role="progressbar" aria-valuenow={progress}>
          <div className="h-full bg-brand-green transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      {src && kind === 'image' && <img src={src} alt="" className="h-24 w-24 rounded-xl border border-border-subtle object-cover" />}
      {src && kind === 'audio' && <audio src={src} controls className="w-full" />}
    </div>
  )
}
