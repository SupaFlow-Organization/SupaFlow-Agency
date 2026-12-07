import { useRef, useState, type PointerEvent } from 'react';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import { Reveal, StaggerReveal, StaggerItem } from '../lib/motion';
import content from '@/data/content.json';

export default function Footer() {
  const { footer, brand } = content;
  const watermarkRef = useRef<HTMLDivElement>(null);
  const [watermarkHovered, setWatermarkHovered] = useState(false);

  const handleWatermarkMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = watermarkRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--wx', `${e.clientX - r.left}px`);
    el.style.setProperty('--wy', `${e.clientY - r.top}px`);
  };

  const watermarkTextClass =
    'text-[19cqw] font-bold tracking-tighter leading-none whitespace-nowrap';

  return (
    <footer className="bg-ink pt-16 sm:pt-20 border-t border-white/5 relative z-10 overflow-hidden">
      <div className="px-5 sm:px-8 lg:px-12">
        <StaggerReveal className="max-w-[82.5rem] mx-auto grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 mb-16 sm:mb-20 relative z-10">
          <StaggerItem className="col-span-2 sm:col-span-2 lg:col-span-1">
            <div className="text-2xl font-semibold tracking-tighter mb-3 sm:mb-4 text-white">{brand.name}<span className="text-pink-500">.</span></div>
            <p className="text-sm text-gray-400 max-w-[15rem] mb-6">
              We launch websites in days.<br />Not months.
            </p>
          </StaggerItem>

          <StaggerItem>
            <nav aria-label="Services" className="col-span-1 flex flex-col gap-2.5 sm:gap-3">
              <div className="font-mono text-[0.6rem] sm:text-xs text-gray-400 uppercase tracking-widest mb-1 sm:mb-2">Services</div>
              {footer.services.map((link) => (
                <Link key={link.label} to={link.href || '/#services'} className={`text-sm font-medium text-gray-300 ${link.hoverColor} transition-[color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:translate-x-0.5 w-fit`}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </StaggerItem>

          <StaggerItem>
            <nav aria-label="Company" className="col-span-1 flex flex-col gap-2.5 sm:gap-3">
              <div className="font-mono text-[0.6rem] sm:text-xs text-gray-400 uppercase tracking-widest mb-1 sm:mb-2">Company</div>
              {footer.company.map((link) => (
                <Link key={link.label} to={link.href} className={`text-sm font-medium text-gray-300 ${link.hoverColor || 'hover:text-white'} transition-[color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:translate-x-0.5 w-fit`}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </StaggerItem>

          <StaggerItem>
            <nav aria-label="Social media" className="col-span-1 flex flex-col gap-2.5 sm:gap-3">
              <div className="font-mono text-[0.6rem] sm:text-xs text-gray-400 uppercase tracking-widest mb-1 sm:mb-2">Connect</div>
              {footer.social.map((link) => (
                <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 text-sm font-medium text-gray-300 ${link.hoverColor || 'hover:text-white'} transition-[color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:translate-x-0.5 w-fit group`}>
                  <Icon icon="solar:arrow-right-linear" width={14} aria-hidden="true" className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-45" />
                  {link.label}
                </a>
              ))}
            </nav>
          </StaggerItem>
        </StaggerReveal>

        <Reveal className="max-w-[82.5rem] mx-auto pt-6 pb-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 relative z-10">
          <div className="text-sm text-gray-400">
            © {new Date().getFullYear()} {brand.name}. All rights reserved.
          </div>
          
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="text-sm text-gray-400 hover:text-white transition-colors duration-150">Privacy Policy</Link>
            <Link to="/terms" className="text-sm text-gray-400 hover:text-white transition-colors duration-150">Terms of Service</Link>
          </div>
        </Reveal>
      </div>

      <div
        ref={watermarkRef}
        onPointerEnter={(e) => {
          handleWatermarkMove(e);
          setWatermarkHovered(true);
        }}
        onPointerMove={handleWatermarkMove}
        onPointerLeave={() => setWatermarkHovered(false)}
        style={{ containerType: 'inline-size' }}
        className="relative w-full overflow-hidden flex justify-center pb-2 z-0 select-none cursor-default"
        aria-hidden="true"
      >
        <span
          className={`${watermarkTextClass} block`}
          style={{
            color: '#1A1A1A',
            WebkitTextStroke: '3px rgba(255, 255, 255, 0.06)',
            paintOrder: 'stroke fill',
          }}
        >
          {brand.footerWatermark}
        </span>

        {/* Brand gradient border reveal across the watermark text on hover */}
        <span
          className={`pointer-events-none absolute inset-0 flex items-start justify-center ${watermarkTextClass} transition-opacity duration-300 ${
            watermarkHovered ? 'opacity-40' : 'opacity-0'
          }`}
          style={{
            color: '#1A1A1A',
            backgroundImage:
              'linear-gradient(90deg, #FF6B35 0%, #FF1F8F 35%, #7B2CBF 70%, #3A86FF 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextStroke: '2.5px transparent',
            paintOrder: 'stroke fill',
          }}
        >
          {brand.footerWatermark}
        </span>

        {/* Focused pointer spotlight boosting border color intensity under cursor */}
        <span
          className={`pointer-events-none absolute inset-0 flex items-start justify-center ${watermarkTextClass} transition-opacity duration-200 ${
            watermarkHovered ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            color: '#1A1A1A',
            backgroundImage:
              'linear-gradient(90deg, #FF6B35 0%, #FF1F8F 35%, #7B2CBF 70%, #3A86FF 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextStroke: '3px transparent',
            paintOrder: 'stroke fill',
            WebkitMaskImage:
              'radial-gradient(260px circle at var(--wx, 50%) var(--wy, 50%), #000 0%, rgba(0,0,0,0.45) 50%, transparent 100%)',
            maskImage:
              'radial-gradient(260px circle at var(--wx, 50%) var(--wy, 50%), #000 0%, rgba(0,0,0,0.45) 50%, transparent 100%)',
          }}
        >
          {brand.footerWatermark}
        </span>
      </div>
    </footer>
  );
}
