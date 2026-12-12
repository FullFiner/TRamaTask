export default function Esqueleto({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`esqueleto rounded-md ${className}`} />
}
