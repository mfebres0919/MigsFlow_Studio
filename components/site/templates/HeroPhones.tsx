import Image from "next/image";
import PictureShortcut from "@/components/site/home/PictureShortcut";

// The four designs floating around the words of the Templates page, each as it
// looks on a phone (Miguelle, 2026-12-24: phones where the little laptops
// were). Real screenshots in a phone's proportions, no drawn device.
//
// - Computers: two on each side of the words (one above the other until
//   1400px, then side by side). Phones and tablets: a row under the words.
// - Nothing is cropped and no phone covers another, so every design shows its
//   whole first screen (Miguelle). The two on a side lean the same way for
//   that reason. Pictures: 520 x 1127.
// - They move like the homepage's laptops: they pop in, bob for a moment, lean
//   after the mouse (data-float) and drift as the page scrolls
//   (components/motion/ScrollMotion.tsx). Still with reduced motion.
// - Pressing a finished design opens it. That is a shortcut for mouse and
//   touch; the cards below have the real buttons, so screen readers skip this.

const phones = [
  {
    src: "/images/templates/cleaning-clearline/hero-phone.webp",
    href: "/preview/template/cleaning-clearline",
    place: "-rotate-6 lg:top-12 lg:left-[2.5%] min-[87.5rem]:top-16 min-[87.5rem]:left-[1.5%]",
    float: "1.1",
    speed: "0.2",
    wait: "[animation-delay:0.5s,1.1s]",
  },
  {
    src: "/images/templates/coming/landscaping-hero-phone.webp",
    place: "rotate-3 lg:top-[22rem] lg:left-[5%] min-[87.5rem]:top-[17rem] min-[87.5rem]:left-[15%]",
    float: "0.8",
    speed: "0.25",
    wait: "[animation-delay:0.7s,1.3s]",
  },
  {
    src: "/images/templates/coming/moving-hero-phone.webp",
    place: "-rotate-3 lg:top-[22rem] lg:right-[5%] min-[87.5rem]:top-[17rem] min-[87.5rem]:right-[15%]",
    float: "-0.8",
    speed: "0.25",
    wait: "[animation-delay:0.8s,1.4s]",
  },
  {
    src: "/images/templates/cleaning-brighthaven/hero-phone.webp",
    href: "/preview/template/cleaning-brighthaven",
    place: "rotate-6 lg:top-12 lg:right-[2.5%] min-[87.5rem]:top-16 min-[87.5rem]:right-[1.5%]",
    float: "-1.1",
    speed: "0.2",
    wait: "[animation-delay:0.6s,1.2s]",
  },
];

export default function HeroPhones() {
  return (
    <div aria-hidden="true" className="-mx-2 mt-10 flex justify-center gap-[2%] sm:mt-14 lg:mt-0 lg:contents">
      {phones.map((phone) => {
        const picture = (
          <Image
            src={phone.src}
            alt=""
            width={520}
            height={1127}
            sizes="(min-width: 1400px) 160px, (min-width: 1024px) 130px, 24vw"
            loading="eager"
            className="block h-auto w-full"
          />
        );
        return (
          <div key={phone.src} className={`w-[22.5%] max-w-40 shrink-0 lg:absolute lg:w-32 min-[87.5rem]:w-[9.75rem] ${phone.place}`}>
            <div data-scrub="drift" data-speed={phone.speed}>
              <div data-float={phone.float}>
                <div className={`float-bob showcase-frame overflow-hidden rounded-xl bg-white xl:rounded-2xl ${phone.wait}`}>
                  {phone.href ? <PictureShortcut href={phone.href} className="">{picture}</PictureShortcut> : picture}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
