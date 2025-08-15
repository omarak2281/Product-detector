import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ProductImage {
  id: string
  url: string
  name: string
  size: number
  processedUrl?: string
  enhancedUrl?: string
  selectedVariant?: 'original' | 'processed'
  productId?: number // Cloudinary product ID from backend
}

export interface CanvasState {
  width: number
  height: number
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

export interface Composition {
  id: string
  productUrl: string
  backgroundId: number
  canvas: CanvasState
  exportFormat: 'png' | 'jpg'
  exportQuality: number
  includeBackground: boolean
  downloadUrl?: string
  createdAt: Date
}

interface AppState {
  // Product images
  productImages: ProductImage[]
  selectedProductId: string | null
  
  // Backgrounds
  backgrounds: Background[]
  selectedBackgroundId: number | null
  selectedBackgroundUrl: string | null
  
  // Canvas
  canvas: CanvasState
  
  // Export settings
  exportFormat: 'png' | 'jpg'
  exportQuality: number
  includeBackground: boolean
  
  // History
  compositions: Composition[]
  
  // Actions
  addProductImage: (image: ProductImage) => void
  removeProductImage: (id: string) => void
  selectProduct: (id: string | null) => void
  updateProductImage: (id: string, updates: Partial<ProductImage>) => void
  
  setBackgrounds: (backgrounds: Background[]) => void
  selectBackground: (id: number | null, url?: string) => void
  
  updateCanvas: (updates: Partial<CanvasState>) => void
  resetCanvas: () => void
  
  setExportFormat: (format: 'png' | 'jpg') => void
  setExportQuality: (quality: number) => void
  setIncludeBackground: (include: boolean) => void
  
  addComposition: (composition: Omit<Composition, 'id' | 'createdAt'>) => void
  clearCompositions: () => void
}

const initialCanvas: CanvasState = {
  width: 1080,
  height: 1080,
  scale: 1.0,
  rotation: 0,
  x: 0,
  y: 0,
  shadow: {
    blur: 10,
    opacity: 0.3,
    offset: 5
  }
}

export const useStore = create<AppState>()(
  persist(
    (set, _get) => ({
      // Initial state
      productImages: [],
      selectedProductId: null,
      backgrounds: [],
      selectedBackgroundId: null,
      selectedBackgroundUrl: null,
      canvas: initialCanvas,
      exportFormat: 'png',
      exportQuality: 95,
      includeBackground: true,
      compositions: [],
      
      // Actions
      addProductImage: (image) => set((state) => ({
        productImages: [...state.productImages, { selectedVariant: 'original', ...image }]
      })),
      
      removeProductImage: (id) => set((state) => ({
        productImages: state.productImages.filter(img => img.id !== id),
        selectedProductId: state.selectedProductId === id ? null : state.selectedProductId
      })),
      
      selectProduct: (id) => set({ selectedProductId: id }),
      
      updateProductImage: (id, updates) => set((state) => ({
        productImages: state.productImages.map(img => 
          img.id === id ? { ...img, ...updates } : img
        )
      })),
      
      setBackgrounds: (backgrounds) => set({ backgrounds }),
      
      selectBackground: (id, url) => set({
        selectedBackgroundId: id,
        selectedBackgroundUrl: url || null
      }),
      
      updateCanvas: (updates) => set((state) => {
        // Lock width/height: ignore any attempts to change them
        const { width: _w, height: _h, ...rest } = updates
        return {
          canvas: { ...state.canvas, ...rest }
        }
      }),
      
      resetCanvas: () => set({ canvas: initialCanvas }),
      
      setExportFormat: (format) => set({ exportFormat: format }),
      
      setExportQuality: (quality) => set({ exportQuality: quality }),
      
      setIncludeBackground: (include) => set({ includeBackground: include }),
      
      addComposition: (composition) => set((state) => ({
        compositions: [
          {
            ...composition,
            id: Date.now().toString(),
            createdAt: new Date()
          },
          ...state.compositions.slice(0, 9) // Keep only last 10
        ]
      })),
      
      clearCompositions: () => set({ compositions: [] })
    }),
    {
      name: 'productshot-studio-storage',
      partialize: (state) => ({
        canvas: state.canvas,
        exportFormat: state.exportFormat,
        exportQuality: state.exportQuality,
        includeBackground: state.includeBackground,
        compositions: state.compositions
      })
    }
  )
)
