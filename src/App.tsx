import { type ChangeEvent, useState } from 'react'
import './App.css'

const DEFAULT_CARD_SRC = '/card.jpg'

const NAME_BOX = {
  x: 0.24,
  y: 0.745,
  width: 0.52,
  height: 0.065,
}

function App() {
  const [creatorName, setCreatorName] = useState('')
  const [imageError, setImageError] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

  const displayName = creatorName.trim() || 'اسمك هنا'
  const cardImageSrc = DEFAULT_CARD_SRC

  const handleCreatorNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCreatorName(event.target.value)
  }

  const handleCardImageError = () => {
    setImageError(true)
  }

  const loadImage = (source: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('Failed to load card image'))
      image.crossOrigin = 'anonymous'
      image.src = source
    })

  const downloadCard = async () => {
    if (!cardImageSrc) return
    setIsDownloading(true)

    try {
      await document.fonts.load('300 64px Almarai')

      const image = await loadImage(cardImageSrc)
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')

      if (!context) throw new Error('Canvas context is not available')

      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight

      context.drawImage(image, 0, 0)

      const boxX = canvas.width * NAME_BOX.x
      const boxY = canvas.height * NAME_BOX.y
      const boxWidth = canvas.width * NAME_BOX.width
      const boxHeight = canvas.height * NAME_BOX.height
      let fontSize = Math.round(boxHeight * 0.46)

      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillStyle = '#f8f5ef'
      context.shadowColor = 'rgba(7, 25, 110, 0.45)'
      context.shadowBlur = 24

      while (fontSize > 46) {
        context.font = `300 ${fontSize}px Almarai, sans-serif`
        if (context.measureText(displayName).width <= boxWidth - 90) break
        fontSize -= 4
      }

      context.fillText(displayName, boxX + boxWidth / 2, boxY + boxHeight / 2 + boxHeight * 0.03)

      const downloadUrl = await new Promise<string>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Failed to create image blob'))
            return
          }
          resolve(URL.createObjectURL(blob))
        }, 'image/png')
      })

      const anchor = document.createElement('a')
      anchor.href = downloadUrl
      anchor.download = 'eid-card.png'
      anchor.click()
      URL.revokeObjectURL(downloadUrl)
    } catch {
      setImageError(true)
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="app-shell">
      <div className="app-glow app-glow-primary" />
      <div className="app-glow app-glow-secondary" />

      <main className="app-container">
        <section className="panel intro-panel">
          <div className="panel-heading">
            <h1>بطاقة تهنئة بمناسبة عيد الفطر المبارك</h1>
            <p>اكتب اسمك ليظهر داخل البطاقة، ثم نزّلها مباشرة.</p>
          </div>
        </section>

        <section className="workspace-grid">
          <section className="panel controls-panel">
            <div className="panel-heading">
              <h2>تخصيص البطاقة</h2>
              <p>سيظهر اسمك داخل المستطيل الفارغ في البطاقة.</p>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="creator-name">
                اسمك
              </label>
              <input
                id="creator-name"
                className="name-input"
                type="text"
                dir="rtl"
                placeholder="مثال: أحمد محمد"
                value={creatorName}
                onChange={handleCreatorNameChange}
              />
            </div>

            <div className="actions-row">
              <button
                className="primary-button"
                type="button"
                onClick={downloadCard}
                disabled={isDownloading}
              >
                {isDownloading ? 'جارٍ التجهيز...' : 'تنزيل البطاقة'}
              </button>
              <button className="secondary-button" type="button" onClick={() => setCreatorName('')}>
                مسح الاسم
              </button>
            </div>

            {imageError && (
              <p className="error-message">
                تعذر تحميل صورة البطاقة الافتراضية.
              </p>
            )}
          </section>

          <section className="panel preview-panel">
            <div className="panel-heading preview-heading">
              <div>
                <h2>المعاينة المباشرة</h2>
                <p>يتم وضع اسمك داخل المستطيل الفارغ تلقائيًا.</p>
              </div>
              <span className="preview-pill">بطاقة جاهزة</span>
            </div>

            <div className="card-frame">
              <div className="card-stage">
                <img
                  className="card-image"
                  src={cardImageSrc}
                  alt="Eid Card"
                  onError={handleCardImageError}
                />
                <div className="name-box" style={{
                  left: `${NAME_BOX.x * 100}%`,
                  top: `${NAME_BOX.y * 100}%`,
                  width: `${NAME_BOX.width * 100}%`,
                  height: `${NAME_BOX.height * 100}%`,
                }}>
                  <span>{displayName}</span>
                </div>
              </div>
            </div>
          </section>
        </section>
      </main>
    </div>
  )
}

export default App
