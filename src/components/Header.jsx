export default function Header() {
  return (
    <header className="bg-white border-b border-[#CBD5E1] sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <svg
            className="w-8 h-8 flex-shrink-0"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="FileSure logo"
          >
            <path d="M18 4L32 11.5L18 19L4 11.5L18 4Z" fill="#2563EB" />
            <path
              d="M4 17.5L18 25L32 17.5"
              stroke="#1D4ED8"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M4 23.5L18 31L32 23.5"
              stroke="#1E40AF"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="flex items-center gap-2.5">
            <span className="text-xl font-semibold tracking-tight text-[#0F172A]">FileSure</span>
            <span className="h-4 w-px bg-[#CBD5E1]" />
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
              CIN Checker
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
