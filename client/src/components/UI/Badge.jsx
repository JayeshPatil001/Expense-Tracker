import './Badge.css'

export default function Badge({ children, color, variant = 'soft' }) {
  return (
    <span
      className={`badge badge-${variant}`}
      style={color ? {
        backgroundColor: variant === 'soft' ? `${color}20` : color,
        color: variant === 'soft' ? color : 'white',
        borderColor: `${color}40`,
      } : {}}
    >
      {children}
    </span>
  )
}
