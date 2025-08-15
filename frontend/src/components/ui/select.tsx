import * as React from "react"

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  value: string
  onValueChange: (value: string) => void
  children: React.ReactNode
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({ value, onValueChange, children, className = "", disabled, ...props }, ref) => (
  <select
    ref={ref}
    value={value}
    onChange={e => onValueChange(e.target.value)}
    disabled={disabled}
    className={
      `block w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed ${className}`
    }
    {...props}
  >
    {children}
  </select>
))
Select.displayName = "Select"

export { Select }
