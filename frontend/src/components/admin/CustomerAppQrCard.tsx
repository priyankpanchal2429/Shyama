'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import QRCode from 'qrcode';
import {
  RiCheckLine,
  RiDownload2Line,
  RiFileCopyLine,
  RiInstagramLine,
  RiPrinterLine,
  RiQrCodeLine,
  RiShareLine,
} from '@remixicon/react';
import { toast } from '@/components/base/toast/toast';
import { cx } from '@/utils/cx';

const QR_TARGETS = [
  { id: 'home', label: 'Customer Home', path: '/?install=1', tagline: 'Install App · Browse & Book' },
  {
    id: 'nails',
    label: 'Nail Studio',
    path: '/nail-studio?install=1',
    tagline: 'Book Private Nail Studio',
  },
  {
    id: 'jewellery',
    label: 'Jewellery',
    path: '/jewellery?install=1',
    tagline: 'Anti-Tarnish & 18K Gold',
  },
  { id: 'popups', label: 'Pop-ups', path: '/pop-ups?install=1', tagline: 'Weekend Pop-up Schedule' },
] as const;

interface CustomerAppQrCardProps {
  baseUrl?: string;
  phoneDisplay?: string;
  instagramHandle?: string;
}

/**
 * Generates an offline-capable, error-correction-H QR code and printable
 * studio standee PNG so admins can hand customers a scannable install link.
 */
export function CustomerAppQrCard({
  baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://shyama-theta.vercel.app',
  phoneDisplay = '+91 97121 21627',
  instagramHandle = '@shyama_nails_and_jewels',
}: CustomerAppQrCardProps) {
  const [selectedId, setSelectedId] = useState<(typeof QR_TARGETS)[number]['id']>('home');
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const activeTarget = useMemo(
    () => QR_TARGETS.find((item) => item.id === selectedId) ?? QR_TARGETS[0],
    [selectedId]
  );
  const targetUrl = `${normalizedBase}${activeTarget.path}`;

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(targetUrl, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 480,
      color: {
        dark: '#143125',
        light: '#F8F5EF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    if (canvasRef.current) {
      void QRCode.toCanvas(canvasRef.current, targetUrl, {
        errorCorrectionLevel: 'H',
        margin: 2,
        width: 320,
        color: {
          dark: '#143125',
          light: '#F8F5EF',
        },
      });
    }

    return () => {
      active = false;
    };
  }, [targetUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      toast.success('Customer install link copied');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Unable to copy automatically — copy URL manually');
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Shyama by Krishna Panchal',
          text: `Open & install the Shyama app (${activeTarget.label}):`,
          url: targetUrl,
        });
        return;
      } catch {
        // User cancelled native share or unavailable — fall back to WhatsApp share
      }
    }
    const shareText = encodeURIComponent(
      `Open & install the Shyama app (${activeTarget.label}): ${targetUrl}`
    );
    window.open(`https://wa.me/?text=${shareText}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadStandee = async () => {
    if (!qrDataUrl) return;

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1420;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep Forest Green luxury standee ground
    ctx.fillStyle = '#143125';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle Warm Gold border frame
    ctx.strokeStyle = 'rgba(197, 160, 89, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    // Header Wordmark
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 96px Georgia, "Times New Roman", serif';
    ctx.fillText('Shyama', canvas.width / 2, 165);

    ctx.fillStyle = '#DFC78F';
    ctx.font = '500 30px sans-serif';
    ctx.fillText('BY KRISHNA PANCHAL', canvas.width / 2, 215);

    // Soft Cream QR Frame
    const boxSize = 640;
    const boxX = (canvas.width - boxSize) / 2;
    const boxY = 290;
    ctx.fillStyle = '#F8F5EF';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxSize, boxSize, 48);
    ctx.fill();

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new window.Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    try {
      const [qrImg, crestImg] = await Promise.all([
        loadImg(qrDataUrl),
        loadImg('/brand/customer/icon-192.png'),
      ]);
      ctx.drawImage(qrImg, boxX + 32, boxY + 32, boxSize - 64, boxSize - 64);

      // Center crest medallion
      const badgeSize = 112;
      const bx = canvas.width / 2 - badgeSize / 2;
      const by = boxY + boxSize / 2 - badgeSize / 2;
      ctx.fillStyle = '#F8F5EF';
      ctx.beginPath();
      ctx.roundRect(bx - 8, by - 8, badgeSize + 16, badgeSize + 16, 26);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx, by, badgeSize, badgeSize, 20);
      ctx.clip();
      ctx.drawImage(crestImg, bx, by, badgeSize, badgeSize);
      ctx.restore();
    } catch {
      toast.error('Could not render downloadable standee image');
      return;
    }

    // Instructions & Contacts
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 40px sans-serif';
    ctx.fillText(activeTarget.tagline, canvas.width / 2, 1020);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = '400 28px sans-serif';
    ctx.fillText('Scan camera · iPhone: Share → Add to Home Screen', canvas.width / 2, 1075);

    ctx.fillStyle = '#DFC78F';
    ctx.font = '500 30px sans-serif';
    ctx.fillText(`${phoneDisplay}  ·  ${instagramHandle}`, canvas.width / 2, 1185);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.font = '400 24px sans-serif';
    ctx.fillText('Design & Developed by Priyank Panchal', canvas.width / 2, 1320);

    const link = document.createElement('a');
    link.download = `shyama-customer-qr-${activeTarget.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast.success('Studio QR card downloaded');
  };

  return (
    <section
      id="customer-qr"
      className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs sm:p-6"
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
        {/* Left Controls */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-background-secondary-default text-brand-gold-ink">
              <RiQrCodeLine className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-title-3-semibold text-text-primary">
                Customer App Install QR Code
              </h2>
              <p className="text-caption-1-regular text-text-secondary">
                Share in studio, pop-up stalls, or WhatsApp so clients install Shyama cleanly.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-caption-1-semibold text-text-secondary">Destination Route</p>
            <div className="flex flex-wrap gap-2">
              {QR_TARGETS.map((item) => {
                const active = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={cx(
                      'h-9 cursor-pointer rounded-full border px-3.5 text-caption-1-medium transition-colors duration-150 active:brightness-95',
                      active
                        ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                        : 'border-separator-border bg-background-secondary-default text-text-primary'
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 py-2.5">
            <span className="truncate font-mono text-caption-1-regular text-text-primary">
              {targetUrl}
            </span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-brand-forest px-3 text-xs font-semibold text-brand-forest-ink transition-all duration-150 active:brightness-95"
            >
              {copied ? (
                <RiCheckLine className="size-3.5" aria-hidden="true" />
              ) : (
                <RiFileCopyLine className="size-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void handleDownloadStandee()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-brand-forest px-4 text-caption-1-semibold text-brand-forest-ink transition-all duration-150 hover:brightness-110 active:brightness-95"
            >
              <RiDownload2Line className="size-4" aria-hidden="true" />
              <span>Download QR Card PNG</span>
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border-button-default bg-background-secondary-default px-4 text-caption-1-medium text-text-primary transition-colors duration-150 hover:bg-background-primary-default active:brightness-95"
            >
              <RiShareLine className="size-4" aria-hidden="true" />
              <span>Share</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden h-10 cursor-pointer items-center gap-2 rounded-full border border-border-button-default bg-background-secondary-default px-4 text-caption-1-medium text-text-primary transition-colors duration-150 hover:bg-background-primary-default active:brightness-95 sm:inline-flex"
            >
              <RiPrinterLine className="size-4" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Right Luxury Branded QR Standee Preview */}
        <div className="flex justify-center lg:col-span-5">
          <div className="w-full max-w-[300px] space-y-3.5 rounded-[28px] border border-brand-gold/45 bg-brand-forest p-5 text-center text-brand-forest-ink shadow-md">
            <div className="leading-none">
              <p className="font-serif text-2xl font-semibold text-white">Shyama</p>
              <p className="mt-1 text-[10.5px] font-medium tracking-[0.06em] text-[#DFC78F]">
                by Krishna Panchal
              </p>
            </div>

            <div className="relative mx-auto flex size-48 items-center justify-center rounded-3xl bg-[#F8F5EF] p-3 shadow-inner">
              <canvas
                ref={canvasRef}
                className="h-full w-full rounded-xl"
                aria-label={`QR code for ${targetUrl}`}
              />
              <div className="pointer-events-none absolute size-10 overflow-hidden rounded-xl shadow-md ring-2 ring-[#F8F5EF]">
                <Image
                  src="/brand/customer/icon-192.png"
                  alt="Shyama crest"
                  width={40}
                  height={40}
                  className="size-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-0.5">
              <p className="text-caption-1-semibold text-white">{activeTarget.tagline}</p>
              <p className="text-[11px] text-white/75">
                Scan camera · iPhone: Share → Add to Home Screen
              </p>
            </div>

            <div className="space-y-1 border-t border-white/15 pt-2.5 text-[11px] text-white/85">
              <p className="inline-flex items-center justify-center gap-1.5">
                <RiInstagramLine className="size-3.5 text-[#DFC78F]" aria-hidden="true" />
                <span>
                  {phoneDisplay} · {instagramHandle}
                </span>
              </p>
              <p className="text-[10px] text-white/60">Design &amp; Developed by Priyank Panchal</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
