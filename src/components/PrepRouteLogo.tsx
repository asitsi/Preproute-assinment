interface PrepRouteLogoProps {
  className?: string
  variant?: 'default' | 'light'
}

export function PrepRouteLogo({
  className = '',
  variant = 'default',
}: PrepRouteLogoProps) {
  const color = variant === 'light' ? '#FFFFFF' : '#4B8BF4'
  return (
    <svg
      className={className}
      viewBox="0 0 178 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="PrepRoute"
    >
      <text
        x="0"
        y="32"
        fill={color}
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="30"
        fontWeight="700"
      >
        P
      </text>
      <path
        d="M6 10c4-2.5 8-2.5 12 0"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M4 6c6-3.5 12-3.5 18 0"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
      <text
        x="22"
        y="32"
        fill={color}
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="30"
        fontWeight="700"
      >
        rep
      </text>
      <path
        d="M88 6c18 12 32 12 50 0"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="2.5 5"
        fill="none"
      />
      <text
        x="88"
        y="32"
        fill={color}
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="30"
        fontWeight="700"
      >
        Route
      </text>
    </svg>
  )
}
