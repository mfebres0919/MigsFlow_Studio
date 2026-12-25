import Image from "next/image";

// A website shown on a phone, drawn the way migsflow.com draws its phones
// (the Website Audits page): a thin dark body, a small speaker bar at the
// top, a hairline of light around the edge and a soft blue glow behind.
// (Miguelle, 2026-12-24: the first version looked "cartoonish".)

type PhoneFrameProps = {
  /** A screenshot taken at phone size: 520 x 1125 pixels. */
  src: string;
  /** What the picture shows, for screen readers. Leave empty for a repeat of a picture already described. */
  alt: string;
  /** Tells the browser how wide the picture is shown, so it can pick the right file size. */
  sizes: string;
  /** True for a picture that is on screen as the page opens. */
  preload?: boolean;
};

export default function PhoneFrame({ src, alt, sizes, preload = false }: PhoneFrameProps) {
  return (
    <div className="relative overflow-hidden rounded-[clamp(1.25rem,2.4vw,2rem)] border-[5px] border-[#0d1020] bg-[#0d1020] shadow-[0_0_0_1px_rgb(255_255_255/0.14),0_22px_44px_-12px_rgb(11_16_32/0.4),0_0_36px_rgb(11_60_255/0.16)] sm:border-[6px]">
      {/* The speaker bar. */}
      <span aria-hidden="true" className="absolute top-1.5 left-1/2 z-10 h-[2.2%] w-[30%] -translate-x-1/2 rounded-full bg-[#0d1020]" />
      <Image src={src} alt={alt} width={520} height={1125} sizes={sizes} preload={preload} className="block h-auto w-full" />
    </div>
  );
}
