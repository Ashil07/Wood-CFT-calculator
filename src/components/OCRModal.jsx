import { useState } from 'react'
import { ocrImage } from '../utils/visionOCR'

export default function OCRModal({ isOpen, onClose, onInsertPartyName, onInsertWoodType }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleFileChange = (e) => {
    setError('')
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result)
    reader.readAsDataURL(f)
  }

  const handleRunOCR = async () => {
    setError('')
    if (!file) return setError('Please select an image file first.')
    setLoading(true)
    try {
      const extracted = await ocrImage(file)
      setText(extracted || '')
    } catch (err) {
      console.error('OCR error', err)
      setError(err.message || 'OCR failed')
    } finally {
      setLoading(false)
    }
  }

  const handleInsertParty = () => {
    if (onInsertPartyName) onInsertPartyName(text)
  }

  const handleInsertWood = () => {
    if (onInsertWoodType) onInsertWoodType(text)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">OCR (Google Vision)</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Upload Image</label>
            <input type="file" accept="image/*" onChange={handleFileChange} />
            {preview && (
              <div className="mt-3 border rounded p-1">
                <img src={preview} alt="preview" className="max-h-48 object-contain w-full" />
              </div>
            )}
            <div className="mt-3 flex gap-2">
              <button
                onClick={handleRunOCR}
                disabled={loading || !file}
                className="px-3 py-1.5 bg-blue-600 text-white rounded disabled:bg-gray-300"
              >
                {loading ? 'Running OCR...' : 'Run OCR'}
              </button>
              <button onClick={() => { setFile(null); setPreview(null); setText(''); setError('') }} className="px-3 py-1.5 bg-gray-200 rounded">Clear</button>
            </div>
            {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Extracted Text</label>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} className="w-full p-2 border rounded"></textarea>
            <div className="mt-3 flex gap-2">
              <button onClick={handleInsertParty} className="px-3 py-1.5 bg-green-600 text-white rounded">Insert as Party Name</button>
              <button onClick={handleInsertWood} className="px-3 py-1.5 bg-yellow-600 text-white rounded">Insert as Wood Type</button>
              <button onClick={onClose} className="px-3 py-1.5 bg-gray-200 rounded">Close</button>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-3">Tip: For production, store the Google Vision API key in a secure server-side proxy (Cloud Function) and call that instead of directly from the browser.</p>
      </div>
    </div>
  )
}
