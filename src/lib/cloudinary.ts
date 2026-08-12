const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'xxan7uyw'
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'whitenight_uploads'

export const isCloudinaryConfigured = true

export interface CloudinaryUploadResult {
  secure_url: string
  public_id: string
  format: string
  bytes: number
}

export async function uploadToCloudinary(file: File): Promise<string | null> {
  if (!isCloudinaryConfigured) {
    console.warn('Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.')
    return null
  }

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', uploadPreset)

  try {
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('Cloudinary upload failed:', error)
      return null
    }

    const data: CloudinaryUploadResult = await response.json()
    return data.secure_url
  } catch (err) {
    console.error('Cloudinary upload exception:', err)
    return null
  }
}
