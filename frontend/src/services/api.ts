// Resolve API base URL
// Priority: VITE_API_URL env -> same host on port 8000 -> localhost fallback
export const API_BASE = (() => {
  const envUrl = (import.meta as any).env?.VITE_API_URL
  if (envUrl && typeof envUrl === 'string') return envUrl
  try {
    const loc = window.location
    // Use same protocol/hostname as the frontend, port 8000 for backend
    return `${loc.protocol}//${loc.hostname}:8000`
  } catch {
    return 'http://localhost:8000'
  }
})()

export interface RemoveBgResponse {
  original_image_url: string
  processed_image_url: string
  product_id: number
}

export interface EnhanceResponse {
  enhanced_image_url: string
}

export type BackgroundType = 'template' | 'ai' | 'uploaded'

export interface Background {
  id: number
  name: string
  original_url: string
  processed_url: string
  type: BackgroundType
  tags: string
  created_at: string
}

export interface ProductImage {
  id: number
  name: string
  original_url: string
  removed_bg_url: string
  uploaded_at: string
}

export interface Template {
  id: string
  name: string
  url: string
  type: string
}

export interface ComposeRequest {
  product_image_url: string
  background_id?: number
  background_url?: string
  canvas: {
    w: number
    h: number
    scale: number
    rotation: number
    x: number
    y: number
    shadow: {
      blur: number
      opacity: number
      offset: number
    }
  }
  export: {
    format: 'png' | 'jpg'
    quality?: number
    include_background?: boolean
  }
}

export interface ComposeResponse {
  download_url: string
}

export interface AISuggestRequest {
  prompt: string
  style?: string
}

export interface AISuggestResponse {
  url: string
  prompt_used: string
  background_id: number
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE}${endpoint}`
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }))
        throw new Error(error.detail || `HTTP ${response.status}`)
      }

      return response.json()
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error)
      throw error
    }
  }

  // Background removal
  async removeBackground(file: File): Promise<RemoveBgResponse> {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await fetch(`${API_BASE}/api/process/remove-bg`, { 
      method: 'POST', 
      body: formData 
    })
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }))
      throw new Error(error.detail || `HTTP ${response.status}`)
    }
    
    return response.json()
  }

  // Get uploaded product images
  async getProductImages(): Promise<ProductImage[]> {
    return this.request<ProductImage[]>('/api/product-images')
  }

  // Image enhancement
  async enhanceImage(imageUrl: string, strength: number): Promise<EnhanceResponse> {
    return this.request<EnhanceResponse>('/api/process/enhance', {
      method: 'POST',
      body: JSON.stringify({
        image_url: imageUrl,
        strength,
      }),
    })
  }

  // Get backgrounds
  async getBackgrounds(): Promise<Background[]> {
    return this.request<Background[]>('/api/all-backgrounds')
  }

  // Upload background
  async uploadBackground(
    file: File,
    name?: string,
    tags?: string
  ): Promise<Background> {
    const formData = new FormData()
    formData.append('file', file)
    if (name) formData.append('name', name)
    if (tags) formData.append('tags', tags)

    const response = await fetch(`${API_BASE}/api/backgrounds`, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }))
      throw new Error(error.detail || `HTTP ${response.status}`)
    }

    return response.json()
  }

  // Delete background
  async deleteBackground(id: number): Promise<void> {
    await this.request(`/api/backgrounds/${id}`, {
      method: 'DELETE',
    })
  }

  // Get templates
  async getTemplates(): Promise<Template[]> {
    return this.request<Template[]>('/api/templates')
  }

  // Compose image
  async compose(request: ComposeRequest): Promise<ComposeResponse> {
    return this.request<ComposeResponse>('/api/compose', {
      method: 'POST',
      body: JSON.stringify(request),
    })
  }

  // Export composed image (with option to export without background)
  async exportImage(request: ComposeRequest): Promise<ComposeResponse> {
    return this.request<ComposeResponse>('/api/export', {
      method: 'POST',
      body: JSON.stringify(request),
    })
  }

  // Export presets
  async getExportPresets(): Promise<Record<string, { width: number; height: number }>> {
    return this.request<Record<string, { width: number; height: number }>>('/api/export-presets')
  }

  // AI background suggestions
  async suggestBackgrounds(request: AISuggestRequest): Promise<AISuggestResponse[]> {
    return this.request<AISuggestResponse[]>('/api/ai/suggest-backgrounds', {
      method: 'POST',
      body: JSON.stringify(request),
    })
  }

  // Health check
  async healthCheck(): Promise<{ status: string; service: string; storage: string }> {
    return this.request<{ status: string; service: string; storage: string }>('/health')
  }
}

export const apiService = new ApiService()
