import logoAsset from "@/assets/socii-logo-128.png.asset.json";

interface LogoProps {
  className?: string;
}

export function Logo({ className = "" }: LogoProps) {
  return (
    <img
      src={logoAsset.url}
      alt="Socii"
      className={`object-contain ${className}`}
    />
  );
}
