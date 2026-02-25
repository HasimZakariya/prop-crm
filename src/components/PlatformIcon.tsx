import type { Platform } from '../types';

interface Props {
  platform: Platform;
  size?: number;
}

export default function PlatformIcon({ platform, size = 16 }: Props) {
  if (platform === 'telegram') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="transition-transform hover:scale-110">
        <circle cx="12" cy="12" r="12" fill="#229ED9" />
        <path d="M5.5 11.8L17.2 7.1c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-.9.5l-2.5-1.9-1.2 1.1c-.1.1-.3.2-.5.2l.2-2.6 4.9-4.4c.2-.2 0-.3-.3-.1L7.3 13.5 5 12.8c-.5-.2-.5-.5.5-.9z" fill="white" />
      </svg>
    );
  }

  if (platform === 'instagram') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="transition-transform hover:scale-110">
        <defs>
          <radialGradient id="ig-g" cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#fdf497" />
            <stop offset="15%" stopColor="#fd5949" />
            <stop offset="45%" stopColor="#d6249f" />
            <stop offset="75%" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <rect width="24" height="24" rx="6" fill="url(#ig-g)" />
        <circle cx="12" cy="12" r="4" stroke="white" strokeWidth="1.5" fill="none" />
        <circle cx="17" cy="7" r="1" fill="white" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="transition-transform hover:scale-110">
      <circle cx="12" cy="12" r="12" fill="#25D366" />
      <path d="M17.5 6.5C16.2 5.2 14.5 4.4 12.6 4.4c-3.9 0-7 3.1-7 7 0 1.2.3 2.4.9 3.5L6 20l5.3-.5c1 .5 2.1.8 3.3.8 3.9 0 7-3.1 7-7 0-1.9-.7-3.6-2.1-4.8zM12.6 18.4c-1.1 0-2.1-.3-3-.8l-.2-.1-2.2.2.2-2.1-.2-.2c-.6-1-.9-2-.9-3.1 0-3 2.4-5.4 5.4-5.4 1.4 0 2.8.6 3.8 1.6 1 1 1.6 2.4 1.6 3.8-.1 3-2.5 5.1-5.5 5.1zm3-4.1c-.2-.1-1-.5-1.1-.5-.2-.1-.3-.1-.4.1-.1.2-.5.5-.6.7-.1.1-.2.1-.4 0-.2-.1-.8-.3-1.5-.9-.6-.5-.9-1.1-1-1.3-.1-.2 0-.3.1-.4l.3-.3c.1-.1.1-.2.2-.3 0-.1 0-.2 0-.3-.1-.2-.4-.9-.5-1.2-.1-.3-.3-.3-.4-.3h-.4c-.1 0-.3.1-.5.3-.2.2-.7.7-.7 1.6s.7 1.9.8 2 1.4 2.1 3.3 2.9c.5.2.8.3 1.1.4.5.1.9.1 1.3.1.4-.1 1.2-.5 1.4-1s.2-.9.1-1c0-.1-.1-.2-.3-.2z" fill="white" />
    </svg>
  );
}
