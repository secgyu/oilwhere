interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

function base({ size = 24, strokeWidth = 1.8 }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
}

export function HomeIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </svg>
  );
}

export function CompareIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="M5 21V8" />
      <path d="M12 21V4" />
      <path d="M19 21v-9" />
    </svg>
  );
}

export function TrendIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="m3 16 5-5 4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.77l-5.2 2.73.99-5.78-4.21-4.1 5.82-.85L12 3.5Z" />
    </svg>
  );
}

export function StarFilledIcon({ size = 24, color = "currentColor" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.77l-5.2 2.73.99-5.78-4.21-4.1 5.82-.85L12 3.5Z" />
    </svg>
  );
}

export function BoltIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
    </svg>
  );
}

export function DirectionsIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="m12 2 10 10-10 10L2 12 12 2Z" />
      <path d="M9 14v-2.5a2 2 0 0 1 2-2h4" />
      <path d="m13 7 3 2.5-3 2.5" />
    </svg>
  );
}

export function CarIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="M5 17h14" />
      <path d="M4 17v-4l2-6h12l2 6v4" />
      <path d="M4 13h16" />
      <circle cx="7.5" cy="17.5" r="1.5" />
      <circle cx="16.5" cy="17.5" r="1.5" />
    </svg>
  );
}

export function MoreIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </svg>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </svg>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export function FuelPumpIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="M3 21h11" />
      <path d="M5 21V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v15" />
      <path d="M5 11h7" />
      <path d="M14 9l3 3v5a2 2 0 0 0 4 0V9l-3-3" />
    </svg>
  );
}

export function DropletIcon(props: IconProps) {
  return (
    <svg {...base(props)} style={{ color: props.color }}>
      <path d="M12 2.5s6 6.5 6 10.5a6 6 0 0 1-12 0c0-4 6-10.5 6-10.5Z" />
    </svg>
  );
}
