import './Logo.css'

export default function Logo({ size = 'md', showText = true, className = '' }) {
  const sizes = {
    sm: { img: 28, text: 15 },
    md: { img: 36, text: 18 },
    lg: { img: 48, text: 24 },
    xl: { img: 64, text: 32 },
  }
  const s = sizes[size] || sizes.md

  return (
    <div className={`logo-wrapper ${className}`}>
      <img
        src="/logo.svg"
        alt="ExpenseIQ Logo"
        width={s.img}
        height={s.img}
        className="logo-img"
      />
      {showText && (
        <span className="logo-text" style={{ fontSize: s.text }}>
          ExpenseIQ
        </span>
      )}
    </div>
  )
}
