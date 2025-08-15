// @ts-nocheck
import type { Handler } from '@netlify/functions'
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Input JSON: { prompt: string, base_public_id?: string, width?: number, height?: number }
// Output JSON: { url: string }
export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' }
  }

  try {
    const body = JSON.parse(event.body || '{}') as {
      prompt?: string
      base_public_id?: string
      width?: number
      height?: number
    }

    if (!body.prompt) {
      return { statusCode: 400, body: 'prompt is required' }
    }

    const w = Math.min(Math.max(Number(body.width) || 1080, 256), 2048)
    const h = Math.min(Math.max(Number(body.height) || 1080, 256), 2048)

    // NOTE: Cloudinary Generative features may vary by plan.
    // Here we build a transformation URL that you can adjust per your enabled add-ons.
    // Common approach: apply generative fill (gen_fill) on a solid base or uploaded seed image.
    // If you have a seed image, provide base_public_id; otherwise, we use a 1x1 transparent seed from Cloudinary.

    const basePublicId = body.base_public_id || 'transparent'

    // Build transformation chain. You may need to change 'gen_fill' to the exact effect enabled on your account.
    const url = cloudinary.url(basePublicId, {
      transformation: [
        { width: w, height: h, crop: 'pad', background: 'transparent' },
        // Replace with your enabled AI effect, e.g. { effect: `gen_fill:prompt:${body.prompt}` }
        // Placeholder generic effect (no-op) to keep the function running; update once add-on is confirmed.
      ],
      secure: true,
      sign_url: false,
    })

    return {
      statusCode: 200,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url }),
    }
  } catch (err: any) {
    console.error('generate-bg error', err)
    return { statusCode: 500, body: err?.message || 'Server error' }
  }
}
