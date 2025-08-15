import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useStore } from '@/store/useStore'

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val))
}

export default function CanvasStage() {
  const {
    productImages,
    selectedProductId,
    backgrounds,
    selectedBackgroundId,
    selectedBackgroundUrl,
    canvas,
    updateCanvas,
  } = useStore((s) => ({
    productImages: s.productImages,
    selectedProductId: s.selectedProductId,
    backgrounds: s.backgrounds,
    selectedBackgroundId: s.selectedBackgroundId,
    selectedBackgroundUrl: s.selectedBackgroundUrl,
    canvas: s.canvas,
    updateCanvas: s.updateCanvas,
  }))

  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const [dragging, setDragging] = useState(false)
  const [resizing, setResizing] = useState(false)
  const [hoverResize, setHoverResize] = useState(false)
  const dragStart = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null)
  const resizeStart = useRef<{ x: number; y: number; scale: number; width: number; height: number } | null>(null)
  const productRef = useRef<HTMLImageElement | null>(null)

  // Resolve product image URL - now using Cloudinary URLs directly
  const selectedProduct = productImages.find((p) => p.id === selectedProductId)
  const productUrl = selectedProduct
    ? selectedProduct.selectedVariant === 'processed'
      ? selectedProduct.processedUrl || ''
      : selectedProduct.url
    : ''

  // Resolve background URL - now using Cloudinary URLs directly
  let bgUrl: string | null = null
  if (selectedBackgroundUrl) {
    bgUrl = selectedBackgroundUrl
  } else if (selectedBackgroundId) {
    const bg = backgrounds.find((b) => b.id === selectedBackgroundId)
    bgUrl = bg?.processed_url || bg?.original_url || null
  }

  // Drag to move
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (!wrapperRef.current) return
    // If cursor indicates resize, start resizing instead of dragging
    if (hoverResize && productRef.current) {
      const rect = productRef.current.getBoundingClientRect()
      setResizing(true)
      resizeStart.current = {
        x: e.clientX,
        y: e.clientY,
        scale: canvas.scale,
        width: rect.width,
        height: rect.height,
      }
      return
    }
    setDragging(true)
    dragStart.current = { x: e.clientX, y: e.clientY, cx: canvas.x, cy: canvas.y }
  }, [canvas.x, canvas.y, hoverResize])

  const onMouseMove = useCallback((e: MouseEvent) => {
    // Handle dragging to move
    if (dragging && dragStart.current) {
      const dx = e.clientX - dragStart.current.x
      const dy = e.clientY - dragStart.current.y
      updateCanvas({ x: dragStart.current.cx + dx, y: dragStart.current.cy + dy })
      return
    }
    // Handle resizing to scale
    if (resizing && resizeStart.current) {
      const dx = e.clientX - resizeStart.current.x
      const dy = e.clientY - resizeStart.current.y
      // Use the larger delta for intuitive uniform scaling
      const delta = Math.max(dx, dy)
      const base = Math.max(resizeStart.current.width, resizeStart.current.height)
      const factor = 1 + delta / Math.max(80, base) // sensitivity
      const newScale = clamp(resizeStart.current.scale * factor, 0.1, 5)
      updateCanvas({ scale: newScale })
      return
    }
    // Update hover state for resize when near the product outline
    if (productRef.current) {
      const rect = productRef.current.getBoundingClientRect()
      const pad = 8
      const nearRight = Math.abs(e.clientX - rect.right) <= pad
      const nearBottom = Math.abs(e.clientY - rect.bottom) <= pad
      const insideX = e.clientX >= rect.left - pad && e.clientX <= rect.right + pad
      const insideY = e.clientY >= rect.top - pad && e.clientY <= rect.bottom + pad
      const shouldResize = insideX && insideY && (nearRight || nearBottom)
      setHoverResize(shouldResize)
      if (wrapperRef.current) {
        wrapperRef.current.style.cursor = shouldResize ? 'nwse-resize' : 'grab'
      }
    }
  }, [dragging, resizing, updateCanvas])

  const onMouseUp = useCallback(() => {
    setDragging(false)
    setResizing(false)
    dragStart.current = null
    resizeStart.current = null
  }, [])

  useEffect(() => {
    if (!dragging) return
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [dragging, onMouseMove, onMouseUp])

  // Wheel to zoom
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const delta = -e.deltaY
    const factor = delta > 0 ? 1.05 : 0.95
    const newScale = clamp(canvas.scale * factor, 0.1, 5)
    updateCanvas({ scale: newScale })
  }, [canvas.scale, updateCanvas])

  // Disable keyboard rotation to keep UX simple (bigger/smaller + move only)

  // Styles
  const panelStyle: React.CSSProperties = {
    width: '100%',
    background: '#f8fafc',
    borderRadius: 16,
    padding: 24,
    boxShadow: '0 10px 30px rgba(0,0,0,0.06)'
  }

  const containerStyle: React.CSSProperties = {
    width: '100%',
    aspectRatio: `${canvas.width} / ${canvas.height}`,
    backgroundColor: '#ffffff',
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    border: '1px solid rgba(0,0,0,0.08)'
  }

  const bgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    objectFit: 'cover',
    width: '100%',
    height: '100%'
  }

  const productStyle: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    margin: 'auto',
    transform: `translate(${canvas.x}px, ${canvas.y}px) rotate(${canvas.rotation}deg) scale(${canvas.scale})`,
    transformOrigin: 'center center',
    maxWidth: '90%',
    maxHeight: '90%',
    pointerEvents: 'none',
    // Visualize shadow settings in the editor preview
    filter: `drop-shadow(${canvas.shadow.offset}px ${canvas.shadow.offset}px ${canvas.shadow.blur}px rgba(0,0,0, ${canvas.shadow.opacity}))`,
    willChange: 'transform, filter'
  }

  return (
    <div style={panelStyle}>
      <div
        ref={wrapperRef}
        style={containerStyle}
        onMouseDown={onMouseDown}
        onWheel={onWheel}
      >
        {bgUrl && (
          <img src={bgUrl} alt="Background" style={bgStyle} />
        )}

        {productUrl ? (
          <img
            ref={productRef}
            src={productUrl}
            alt="Product"
            style={{
              ...productStyle,
              outline: '3px solid #2563eb', // blue selection outline
              borderRadius: 2
            }}
          />
        ) : (!bgUrl ? (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 14 }}>
            Upload a product image to start
          </div>
        ) : null)}
      </div>
    </div>
  )
}
