import Image from 'next/image';

export function Brand({ href = '/' }: { href?: string }) {
  return (
    <a href={href} className="wordmark brand">
      <Image src="/varsha-logo.webp" alt="" width={44} height={44} unoptimized loading="eager" />
      <span className="brand-name">Varsha <span className="brand-metal">Silver</span></span>
    </a>
  );
}
