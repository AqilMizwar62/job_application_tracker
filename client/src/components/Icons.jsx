function BaseIcon({ children, size = 16, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function KanbanIcon(props) {
  return (
    <BaseIcon {...props}>
      <rect x="2" y="2.5" width="3" height="11" />
      <rect x="6.5" y="2.5" width="3" height="7.5" />
      <rect x="11" y="2.5" width="3" height="9.5" />
    </BaseIcon>
  );
}

export function TableIcon(props) {
  return (
    <BaseIcon {...props}>
      <rect x="2" y="2.5" width="12" height="11" />
      <line x1="2" y1="6" x2="14" y2="6" />
      <line x1="2" y1="9.75" x2="14" y2="9.75" />
      <line x1="6.5" y1="6" x2="6.5" y2="13.5" />
    </BaseIcon>
  );
}

export function PlusIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="8" y1="2.5" x2="8" y2="13.5" />
      <line x1="2.5" y1="8" x2="13.5" y2="8" />
    </BaseIcon>
  );
}

export function SearchIcon(props) {
  return (
    <BaseIcon {...props}>
      <circle cx="7" cy="7" r="4.25" />
      <line x1="10.25" y1="10.25" x2="13.75" y2="13.75" />
    </BaseIcon>
  );
}

export function CloseIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
      <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
    </BaseIcon>
  );
}

export function TransferIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="5" y1="2.5" x2="5" y2="11.5" />
      <polyline points="2.5,5 5,2.5 7.5,5" />
      <line x1="11" y1="13.5" x2="11" y2="4.5" />
      <polyline points="8.5,11 11,13.5 13.5,11" />
    </BaseIcon>
  );
}

export function SunIcon(props) {
  return (
    <BaseIcon {...props}>
      <circle cx="8" cy="8" r="2.75" />
      <line x1="8" y1="1.5" x2="8" y2="3" />
      <line x1="8" y1="13" x2="8" y2="14.5" />
      <line x1="1.5" y1="8" x2="3" y2="8" />
      <line x1="13" y1="8" x2="14.5" y2="8" />
      <line x1="3.4" y1="3.4" x2="4.5" y2="4.5" />
      <line x1="11.5" y1="11.5" x2="12.6" y2="12.6" />
      <line x1="12.6" y1="3.4" x2="11.5" y2="4.5" />
      <line x1="4.5" y1="11.5" x2="3.4" y2="12.6" />
    </BaseIcon>
  );
}

export function MoonIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M12.5 9.8A4.8 4.8 0 0 1 6.2 3.5a4.8 4.8 0 1 0 6.3 6.3Z" />
    </BaseIcon>
  );
}

export function EditIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M10.75 2.5L13.5 5.25L5.75 13H3v-2.75L10.75 2.5Z" />
    </BaseIcon>
  );
}

export function TrashIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="2.5" y1="4.5" x2="13.5" y2="4.5" />
      <path d="M6 4.5V2.75h4V4.5" />
      <path d="M4.25 4.5l.6 8.75h6.3l.6-8.75" />
    </BaseIcon>
  );
}

export function ExternalLinkIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M9.5 2.5h4v4" />
      <line x1="13.25" y1="2.75" x2="7.25" y2="8.75" />
      <path d="M12.5 9.5v4h-10v-10h4" />
    </BaseIcon>
  );
}

export function ChevronLeftIcon(props) {
  return (
    <BaseIcon {...props}>
      <polyline points="10,3 5,8 10,13" />
    </BaseIcon>
  );
}

export function ChevronRightIcon(props) {
  return (
    <BaseIcon {...props}>
      <polyline points="6,3 11,8 6,13" />
    </BaseIcon>
  );
}

export function SortIcon(props) {
  return (
    <BaseIcon {...props}>
      <polyline points="5,6 8,2.75 11,6" />
      <polyline points="5,10 8,13.25 11,10" />
    </BaseIcon>
  );
}

export function DownloadIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="8" y1="2.5" x2="8" y2="10.25" />
      <polyline points="4.75,7.25 8,10.5 11.25,7.25" />
      <path d="M2.5 11.5v2h11v-2" />
    </BaseIcon>
  );
}

export function UploadIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="8" y1="10.5" x2="8" y2="2.75" />
      <polyline points="4.75,5.75 8,2.5 11.25,5.75" />
      <path d="M2.5 11.5v2h11v-2" />
    </BaseIcon>
  );
}

export function AlertIcon(props) {
  return (
    <BaseIcon {...props}>
      <polygon points="8,2.25 14,13.25 2,13.25" />
      <line x1="8" y1="6.5" x2="8" y2="9.5" />
      <line x1="8" y1="11.25" x2="8" y2="11.5" />
    </BaseIcon>
  );
}
