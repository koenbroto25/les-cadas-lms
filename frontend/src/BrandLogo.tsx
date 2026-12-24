type BrandLogoProps = { className?: string };
export default function BrandLogo({ className = '' }: BrandLogoProps) {
  return <img className={['cadas-logo', className].filter(Boolean).join(' ')}
    src="/brand/CADAS%20Cara%20Cerdas%20Logo-1.png"
    alt="CADAS — Cara Cerdas. Bukan sekadar belajar. Belajar menjadi lebih cerdas."
    decoding="async" />;
}
