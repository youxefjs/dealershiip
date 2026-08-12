/**
 * Upload existing website images to Cloudinary.
 *
 * Usage:
 *   CLOUD_NAME=xxx UPLOAD_PRESET=xxx node scripts/upload-to-cloudinary.mjs
 *
 * The script scans public/cars and public/sections, uploads each image to
 * Cloudinary using an unsigned upload preset, and prints the mapping of
 * local path -> Cloudinary URL so you can update your data sources.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, extname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const publicDir = join(__dirname, '..', 'public')

const cloudName = process.env.CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || ''
const uploadPreset = process.env.UPLOAD_PRESET || process.env.VITE_CLOUDINARY_UPLOAD_PRESET || ''

if (!cloudName || cloudName === 'your-cloud-name') {
  console.error('Error: Set CLOUD_NAME or VITE_CLOUDINARY_CLOUD_NAME.')
  process.exit(1)
}
if (!uploadPreset || uploadPreset === 'your-upload-preset') {
  console.error('Error: Set UPLOAD_PRESET or VITE_CLOUDINARY_UPLOAD_PRESET.')
  process.exit(1)
}

const imageExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif'])

function findImages(dir, base = dir) {
  const entries = readdirSync(dir)
  const images = []
  for (const entry of entries) {
    const fullPath = join(dir, entry)
    const stat = statSync(fullPath)
    if (stat.isDirectory()) {
      images.push(...findImages(fullPath, base))
    } else if (imageExtensions.has(extname(entry).toLowerCase())) {
      images.push(fullPath)
    }
  }
  return images
}

async function uploadImage(filePath) {
  const fileBuffer = readFileSync(filePath)
  const fileName = filePath.split(/[\\/]/).pop()
  const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`

  const formData = new FormData()
  formData.append('file', new Blob([fileBuffer]), fileName)
  formData.append('upload_preset', uploadPreset)
  formData.append('public_id', fileName.replace(extname(fileName), ''))

  const res = await fetch(url, { method: 'POST', body: formData })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Upload failed for ${fileName}: ${text}`)
  }
  const data = await res.json()
  return data.secure_url
}

async function main() {
  const images = findImages(publicDir)
  console.log(`Found ${images.length} images in public/\n`)

  const mappings = []
  for (const imagePath of images) {
    const localPath = '/' + relative(publicDir, imagePath).replace(/\\/g, '/')
    try {
      const cloudinaryUrl = await uploadImage(imagePath)
      mappings.push({ local: localPath, cloudinary: cloudinaryUrl })
      console.log(`${localPath} -> ${cloudinaryUrl}`)
    } catch (err) {
      console.error(err.message)
    }
  }

  console.log('\n--- JSON mapping ---')
  console.log(JSON.stringify(mappings, null, 2))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
