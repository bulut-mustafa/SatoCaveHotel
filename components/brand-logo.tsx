import { cn } from "@/lib/utils"

// The logo PNG is grey; as a CSS mask it takes the current text color (ink on cream, cream on photos).
// shortcut: PNG mask is soft at large sizes — swap in an SVG logo when the hotel has one.
const SRC = {
  full: { url: "/images/logo-full.png", ratio: "359 / 683" },
  mark: { url: "/images/logo-mark.png", ratio: "359 / 451" },
}

export function BrandLogo({ variant = "full", className }: { variant?: keyof typeof SRC; className?: string }) {
  const { url, ratio } = SRC[variant]
  return (
    <span
      role="img"
      aria-label="Şato Cave Hotel"
      className={cn("inline-block bg-current", className)}
      style={{
        aspectRatio: ratio,
        maskImage: `url(${url})`,
        WebkitMaskImage: `url(${url})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  )
}
