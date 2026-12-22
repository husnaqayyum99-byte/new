export function BrandLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <img
      src="/assets/apna-wakeel-emblem.png"
      alt="Apna Wakeel emblem"
      className={`${className} shrink-0 rounded-full object-cover select-none`}
      draggable={false}
    />
  );
}
