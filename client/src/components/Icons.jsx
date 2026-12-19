function BaseIcon({ children, size = 16, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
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
      <rect x="2" y="2.5" width="3" height="11" rx="0.8" />
      <rect x="6.5" y="2.5" width="3" height="7.5" rx="0.8" />
      <rect x="11" y="2.5" width="3" height="9.5" rx="0.8" />
    </BaseIcon>
  );
}

export function TableIcon(props) {
  return (
    <BaseIcon {...props}>
      <rect x="2" y="2.5" width="12" height="11" rx="1.2" />
      <line x1="2" y1="6.25" x2="14" y2="6.25" />
      <line x1="2" y1="9.75" x2="14" y2="9.75" />
      <line x1="6.5" y1="6.25" x2="6.5" y2="13.5" />
    </BaseIcon>
  );
}

export function PlusIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="8" y1="3" x2="8" y2="13" />
      <line x1="3" y1="8" x2="13" y2="8" />
    </BaseIcon>
  );
}

export function SearchIcon(props) {
  return (
    <BaseIcon {...props}>
      <circle cx="7" cy="7" r="4.25" />
      <line x1="10.25" y1="10.25" x2="13.5" y2="13.5" />
    </BaseIcon>
  );
}

export function CloseIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="4" y1="4" x2="12" y2="12" />
      <line x1="12" y1="4" x2="4" y2="12" />
    </BaseIcon>
  );
}

export function TransferIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="5" y1="2.75" x2="5" y2="11.5" />
      <polyline points="2.75,5 5,2.75 7.25,5" />
      <line x1="11" y1="13.25" x2="11" y2="4.5" />
      <polyline points="8.75,11 11,13.25 13.25,11" />
    </BaseIcon>
  );
}

export function SunIcon(props) {
  return (
    <BaseIcon {...props}>
      <circle cx="8" cy="8" r="2.75" />
      <line x1="8" y1="1.75" x2="8" y2="3" />
      <line x1="8" y1="13" x2="8" y2="14.25" />
      <line x1="1.75" y1="8" x2="3" y2="8" />
      <line x1="13" y1="8" x2="14.25" y2="8" />
      <line x1="3.5" y1="3.5" x2="4.5" y2="4.5" />
      <line x1="11.5" y1="11.5" x2="12.5" y2="12.5" />
      <line x1="12.5" y1="3.5" x2="11.5" y2="4.5" />
      <line x1="4.5" y1="11.5" x2="3.5" y2="12.5" />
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
      <path d="M10.75 2.75L13.25 5.25L5.75 12.75H3.25v-2.5L10.75 2.75Z" />
    </BaseIcon>
  );
}

export function TrashIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="2.75" y1="4.5" x2="13.25" y2="4.5" />
      <path d="M6 4.5V3a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5v1.5" />
      <path d="M4.25 4.5l.55 8.2a1 1 0 0 0 1 .93h4.4a1 1 0 0 0 1-.93l.55-8.2" />
    </BaseIcon>
  );
}

export function ExternalLinkIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M9.5 2.75h3.75V6.5" />
      <line x1="13" y1="3" x2="7.25" y2="8.75" />
      <path d="M12.5 9.5v2.75a1 1 0 0 1-1 1h-7.75a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1H6.5" />
    </BaseIcon>
  );
}

export function ChevronLeftIcon(props) {
  return (
    <BaseIcon {...props}>
      <polyline points="9.75,3.25 5.25,8 9.75,12.75" />
    </BaseIcon>
  );
}

export function ChevronRightIcon(props) {
  return (
    <BaseIcon {...props}>
      <polyline points="6.25,3.25 10.75,8 6.25,12.75" />
    </BaseIcon>
  );
}

export function SortIcon(props) {
  return (
    <BaseIcon {...props}>
      <polyline points="5.25,6 8,3 10.75,6" />
      <polyline points="5.25,10 8,13 10.75,10" />
    </BaseIcon>
  );
}

export function DownloadIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="8" y1="2.5" x2="8" y2="10.25" />
      <polyline points="4.75,7.25 8,10.5 11.25,7.25" />
      <path d="M2.75 11.5v1a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-1" />
    </BaseIcon>
  );
}

export function UploadIcon(props) {
  return (
    <BaseIcon {...props}>
      <line x1="8" y1="10.5" x2="8" y2="2.75" />
      <polyline points="4.75,5.75 8,2.5 11.25,5.75" />
      <path d="M2.75 11.5v1a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-1" />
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

export function PaperclipIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M10.5 5.25 6.2 9.55a1.5 1.5 0 0 0 2.12 2.12l4.6-4.6a2.8 2.8 0 0 0-3.96-3.96l-4.95 4.95a4 4 0 0 0 5.66 5.66l4.03-4.03" />
    </BaseIcon>
  );
}

export function FileIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M4.25 2.5h5l3 3v8h-8v-11Z" />
      <polyline points="9.25,2.5 9.25,5.5 12.25,5.5" />
    </BaseIcon>
  );
}

export function BriefcaseLogo({ size = 26, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M9.2 2.6h5.6c1 0 1.7.7 1.7 1.7v1.3h-1.8V4.4H9.3v1.2H7.5V4.3c0-1 .7-1.7 1.7-1.7Z" />
      <path d="M3 5.6h18c.8 0 1.4.6 1.4 1.4v1.7c0 1.3-.9 2.3-2.2 2.4h-6.1V10.4c0-.4-.3-.7-.7-.7h-2.8c-.4 0-.7.3-.7.7v.7H3.8c-1.3-.1-2.2-1.1-2.2-2.4V7c0-.8.6-1.4 1.4-1.4Z" />
      <path d="M1.6 10.6c.6.8 1.5 1.3 2.5 1.3h5.8v.6c0 .4.3.7.7.7h2.8c.4 0 .7-.3.7-.7v-.6h5.8c1 0 1.9-.5 2.5-1.3v9.2c0 .9-.7 1.6-1.6 1.6H3.2c-.9 0-1.6-.7-1.6-1.6v-9.2Z" />
    </svg>
  );
}
