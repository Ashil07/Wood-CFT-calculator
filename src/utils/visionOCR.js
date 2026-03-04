// Simple wrapper to call Google Cloud Vision API for TEXT_DETECTION
// Note: For production, prefer a server-side proxy (Cloud Function) to avoid exposing API key in the client.

export async function ocrImage(file) {
  if (!file) throw new Error('No file provided for OCR')

  // Read file as base64
  const base64 = await fileToBase64(file)
  const apiKey = import.meta.env.VITE_GOOGLE_VISION_API_KEY
  if (!apiKey) throw new Error('VITE_GOOGLE_VISION_API_KEY is not set in environment')

  const url = `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`

  const body = {
    requests: [
      {
        image: { content: base64.replace(/^data:\w+\/[a-zA-Z+.-]+;base64,/, '') },
        features: [{ type: 'TEXT_DETECTION', maxResults: 1 }]
      }
    ]
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Vision API error: ${res.status} ${text}`)
  }

  const data = await res.json()
  try {
    const annotation = data.responses?.[0]?.fullTextAnnotation
    if (annotation && annotation.text) return annotation.text
    const alt = data.responses?.[0]?.textAnnotations?.[0]?.description
    return alt || ''
  } catch (err) {
    throw new Error('Unexpected Vision API response: ' + err.message)
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = (err) => reject(err)
    reader.readAsDataURL(file)
  })
}
