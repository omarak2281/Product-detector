// @ts-nocheck
import { v2 as cloudinary } from 'cloudinary'

// Expect environment variables to be configured in Netlify UI
// CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Input: JSON { imageUrl?: string, public_id?: string }
// Output: { processed_url: string, original_url?: string }
export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' }
  }

  try {
    const body = JSON.parse(event.body || '{}') as { imageUrl?: string; public_id?: string }

    if (!body.imageUrl && !body.public_id) {
      return { statusCode: 400, body: 'imageUrl or public_id is required' }
    }

    // If a remote image URL is provided, upload it first to Cloudinary to work with add-ons
    let publicId = body.public_id
    let originalUrl: string | undefined

    if (!publicId && body.imageUrl) {
      const upload = await cloudinary.uploader.upload(body.imageUrl, {
        folder: process.env.CLOUDINARY_ASSETS_FOLDER_PRODUCTS || 'products',
        overwrite: true,
      })
      publicId = upload.public_id
      originalUrl = upload.secure_url
    }

    // Apply background removal transformation
    // Requires Cloudinary Remove Background add-on enabled on your account
    const transformed = cloudinary.url(publicId as string, {
      transformation: [{ effect: 'background_removal' }],
      sign_url: false,
      secure: true,
    })

    return {
      statusCode: 200,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ processed_url: transformed, original_url: originalUrl }),
    }
  } catch (err: any) {
    console.error('remove-bg error', err)
    return { statusCode: 500, body: err?.message || 'Server error' }
  }
}
