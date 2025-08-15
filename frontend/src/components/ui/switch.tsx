import * as React from "react"

export interface SwitchProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(({ checked, onCheckedChange, disabled, className = "", ...props }, ref) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    ref={ref}
    tabIndex={0}
    className={
      `relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 ${checked ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-700'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ` + className
    }
    onClick={() => !disabled && onCheckedChange(!checked)}
    {...props}
  >
    <span
      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-1'}`}
    />
  </button>
))
Switch.displayName = "Switch"

export { Switch }
