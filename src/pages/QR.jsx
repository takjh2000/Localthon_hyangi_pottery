import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';

/* baseUrl 우선순위:
   1. 환경변수 VITE_BASE_URL (Vercel 배포 후 설정)
   2. 현재 브라우저 origin (로컬 테스트용) */
const BASE = import.meta.env.VITE_BASE_URL ?? window.location.origin;

const qrItems = [
  {
    label: '기본 QR',
    labelEn: 'Main QR',
    desc: '웹사이트 메인 화면',
    descEn: 'Website main page',
    path: '/',
    badge: 'MAIN',
  },
  {
    label: '홍보용 QR',
    labelEn: 'Promo QR',
    desc: '도자기 유형 테스트',
    descEn: 'Ceramic type test',
    path: '/test',
    badge: 'MBTI',
  },
];

function QRCard({ item, lang }) {
  const url = BASE + item.path;
  const L = (ko, en) => lang === 'ko' ? ko : en;

  const download = () => {
    const svg = document.getElementById(`qr-${item.badge}`);
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `hyangi-qr-${item.badge.toLowerCase()}.svg`;
    a.click();
  };

  return (
    <div className="flex flex-col items-center bg-card border border-subtle rounded-sm p-8 gap-6">
      {/* Badge */}
      <span className="font-en text-[10px] tracking-[0.35em] text-gold/60 border border-gold/20
        px-3 py-1 rounded-full">
        {item.badge}
      </span>

      {/* QR code — white background required for scanning */}
      <div className="bg-white p-5 rounded-sm">
        <QRCodeSVG
          id={`qr-${item.badge}`}
          value={url}
          size={180}
          bgColor="#ffffff"
          fgColor="#1a1a1a"
          level="M"
        />
      </div>

      {/* Labels */}
      <div className="text-center">
        <p className="font-myeongjo text-lg text-ptext mb-1">
          {L(item.label, item.labelEn)}
        </p>
        <p className="text-[12px] text-stext mb-3">
          {L(item.desc, item.descEn)}
        </p>
        {/* URL display */}
        <p className="font-en text-[11px] text-gold/50 break-all px-2">
          {url}
        </p>
      </div>

      {/* Download button */}
      <button
        onClick={download}
        className="border border-subtle text-mtext text-[12px] tracking-wider px-5 py-2
          rounded-sm hover:border-gold/30 hover:text-gold transition-colors
          cursor-pointer bg-transparent"
      >
        SVG 다운로드
      </button>
    </div>
  );
}

export default function QRPage({ lang }) {
  const [origin, setOrigin] = useState(BASE);
  useEffect(() => { setOrigin(BASE); }, []);

  const L = (ko, en) => lang === 'ko' ? ko : en;
  const isLocal = origin.includes('localhost') || origin.includes('127.0.0.1') || origin.match(/192\.|10\.|172\./);

  return (
    <main className="min-h-svh bg-base text-ptext pt-[96px]">
      <div className="max-w-3xl mx-auto px-6 py-16">

        <p className="font-en text-[10px] tracking-[0.4em] uppercase text-gold/50 mb-4">
          QR Codes
        </p>
        <h1 className="font-myeongjo text-4xl font-normal text-ptext mb-4">
          {L('QR 코드', 'QR Codes')}
        </h1>
        <p className="text-[14px] text-mtext leading-relaxed mb-3">
          {L(
            '아래 두 개의 QR 코드를 인쇄하거나 다운로드해 사용하세요.',
            'Print or download the two QR codes below.'
          )}
        </p>

        {/* Warning if localhost */}
        {isLocal && (
          <div className="border border-gold/20 bg-gold/5 rounded-sm px-5 py-4 mb-10 text-[13px] text-mtext">
            <p className="mb-1">
              <span className="text-gold font-medium">
                {L('현재 로컬 주소로 생성되었습니다.', 'QR codes are using a local address.')}
              </span>
            </p>
            <p className="text-stext">
              {L(
                '같은 와이파이에 연결된 기기에서만 스캔 가능합니다. Vercel 배포 후 영구 URL로 업데이트하세요.',
                'Only scannable on devices connected to the same Wi-Fi. Update to a permanent URL after Vercel deployment.'
              )}
            </p>
          </div>
        )}

        {/* QR grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
          {qrItems.map(item => (
            <QRCard key={item.badge} item={item} lang={lang} />
          ))}
        </div>

        {/* Base URL info */}
        <div className="border-t border-subtle pt-8">
          <p className="font-en text-[10px] tracking-[0.3em] uppercase text-stext mb-3">
            Current Base URL
          </p>
          <p className="font-en text-sm text-gold/60 break-all mb-6">{origin}</p>

          <p className="text-[13px] text-stext leading-relaxed">
            {L(
              'Vercel 배포 완료 후 URL이 자동으로 업데이트됩니다. 배포 전에는 같은 와이파이 내 기기에서만 스캔 가능합니다.',
              'After Vercel deployment, the URL updates automatically. Before deployment, only scannable on the same Wi-Fi network.'
            )}
          </p>
        </div>

        {/* Print button */}
        <div className="mt-8">
          <button
            onClick={() => window.print()}
            className="border border-gold/30 text-gold text-sm tracking-wider px-8 py-3
              rounded-sm hover:bg-gold/10 transition-colors cursor-pointer bg-transparent"
          >
            {L('인쇄하기', 'Print')}
          </button>
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          header, footer, button { display: none !important; }
          body { background: white !important; color: black !important; }
          .bg-card { background: white !important; border-color: #ddd !important; }
          .text-ptext { color: #111 !important; }
          .text-mtext, .text-stext { color: #555 !important; }
          .font-myeongjo, p, span { color: inherit !important; }
        }
      `}</style>
    </main>
  );
}
