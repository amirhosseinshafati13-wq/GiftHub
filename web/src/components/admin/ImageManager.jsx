import { useRef, useState } from 'react'
import { Star, UploadCloud, X } from 'lucide-react'
import { api } from '../../lib/api.js'

const PRIMARY_STYLE = {
  position: 'absolute',
  insetBlockStart: 'auto',
  insetBlockEnd: 6,
  insetInlineStart: 6,
  width: 24,
  height: 24,
  borderRadius: '50%',
  display: 'grid',
  placeItems: 'center',
  background: 'rgba(8, 8, 8, 0.85)',
  border: '1px solid var(--line)',
  color: 'var(--gold-soft)',
}

export default function ImageManager({
  images = [],
  onChange,
  multiple = true,
  label = 'تصاویر',
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  async function handleFiles(fileList) {
    if (!fileList || fileList.length === 0) return
    setError('')
    setBusy(true)
    try {
      const data = await api.upload(fileList)
      const urls = data?.urls ?? []
      if (!urls.length) throw new Error('آپلود تصویر انجام نشد. دوباره تلاش کنید.')
      if (multiple) {
        onChange([...(images ?? []), ...urls])
      } else {
        onChange([urls[0]])
      }
    } catch (err) {
      setError(err.message || 'آپلود تصویر با خطا مواجه شد.')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function removeAt(index) {
    onChange((images ?? []).filter((_, i) => i !== index))
  }

  function makePrimary(index) {
    const current = images ?? []
    onChange([current[index], ...current.filter((_, i) => i !== index)])
  }

  const list = images ?? []

  return (
    <div className="image-manager">
      <span className="label">{label}</span>
      {error && <p className="error-text">{error}</p>}
      {list.length > 0 && (
        <div className="image-grid">
          {list.map((url, index) => (
            <div className="image-tile" key={`${url}-${index}`}>
              <img src={url} alt={label} loading="lazy" />
              {index === 0 && <span className="image-badge">تصویر اصلی</span>}
              {index !== 0 && multiple && (
                <button
                  type="button"
                  className="image-badge"
                  style={PRIMARY_STYLE}
                  title="قرار دادن به‌عنوان تصویر اصلی"
                  onClick={() => makePrimary(index)}
                >
                  <Star size={12} />
                </button>
              )}
              <button
                type="button"
                className="image-remove"
                title="حذف تصویر"
                onClick={() => removeAt(index)}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
      <label
        className="upload-drop"
        style={busy ? { opacity: 0.6, pointerEvents: 'none' } : undefined}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          if (!busy) handleFiles(event.dataTransfer?.files)
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple={multiple}
          disabled={busy}
          onChange={(event) => handleFiles(event.target.files)}
        />
        {busy ? (
          <>
            <span className="spinner" />
            در حال آپلود تصویر…
          </>
        ) : (
          <>
            <UploadCloud size={22} />
            {multiple ? 'انتخاب یا رها کردن تصاویر (JPG، PNG، WEBP)' : 'انتخاب یا رها کردن تصویر (JPG، PNG، WEBP)'}
          </>
        )}
      </label>
    </div>
  )
}
