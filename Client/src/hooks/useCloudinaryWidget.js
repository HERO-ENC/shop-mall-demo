import { useCallback, useEffect, useRef, useState } from 'react'

const SCRIPT_URL = 'https://upload-widget.cloudinary.com/global/all.js'

let scriptPromise = null

function loadCloudinaryScript() {
  if (window.cloudinary?.createUploadWidget) {
    return Promise.resolve()
  }

  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SCRIPT_URL}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('Failed to load Cloudinary widget.')))
      return
    }

    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Cloudinary widget.'))
    document.body.appendChild(script)
  })

  return scriptPromise
}

export function useCloudinaryWidget(onUpload) {
  const widgetRef = useRef(null)
  const onUploadRef = useRef(onUpload)
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState(null)

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
  const configured = Boolean(cloudName && uploadPreset)

  onUploadRef.current = onUpload

  useEffect(() => {
    if (!configured) return

    let active = true
    loadCloudinaryScript()
      .then(() => {
        if (active) setReady(true)
      })
      .catch((err) => {
        if (active) setLoadError(err.message)
      })

    return () => {
      active = false
    }
  }, [configured])

  const openWidget = useCallback(() => {
    if (!configured || !ready || !window.cloudinary) return

    if (!widgetRef.current) {
      widgetRef.current = window.cloudinary.createUploadWidget(
        {
          cloudName,
          uploadPreset,
          sources: ['local', 'url', 'camera'],
          multiple: false,
          maxFiles: 1,
          folder: import.meta.env.VITE_CLOUDINARY_FOLDER || 'shop-mall/products',
          clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
          cropping: true,
          showAdvancedOptions: false,
        },
        (error, result) => {
          if (error) return
          if (result.event === 'success') {
            onUploadRef.current?.(result.info.secure_url)
          }
        }
      )
    }

    widgetRef.current.open()
  }, [cloudName, uploadPreset, configured, ready])

  return { openWidget, ready, configured, loadError, cloudName }
}
