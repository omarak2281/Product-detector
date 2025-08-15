import { motion } from 'framer-motion'
import UploadDropzone from '@/components/UploadDropzone'
import CanvasStage from '@/components/CanvasStage'
import ControlsPanel from '@/components/ControlsPanel'
import BackgroundPicker from '@/components/BackgroundPicker'

export default function CreatePage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Create Product Shot</h1>
        <p className="text-muted-foreground">
          Upload product images, remove backgrounds, and compose with beautiful templates
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel - Upload & Actions */}
        <div className="lg:col-span-3 space-y-6">
          <UploadDropzone />
        </div>

        {/* Center - Canvas */}
        <div className="lg:col-span-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Canvas</h2>
              <div className="text-sm text-muted-foreground">
                Drag to move • Scroll to zoom • Ctrl+R to rotate
              </div>
            </div>
            <CanvasStage />
          </div>
        </div>

        {/* Right Panel - Controls & Backgrounds */}
        <div className="lg:col-span-3 space-y-6">
          <ControlsPanel />
          <BackgroundPicker />
        </div>
      </div>
    </motion.div>
  )
}
