import { FaFacebookF, FaInstagram, FaTiktok, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { SiRumble } from "react-icons/si";
import { Globe2 } from "lucide-react";

export function BrandIcon({ name, size = 23 }: { name: string; size?: number }) {
  switch (name) {
    case "youtube": return <FaYoutube size={size} aria-hidden="true" />;
    case "x": return <FaXTwitter size={size} aria-hidden="true" />;
    case "facebook": return <FaFacebookF size={size} aria-hidden="true" />;
    case "instagram": return <FaInstagram size={size} aria-hidden="true" />;
    case "tiktok": return <FaTiktok size={size} aria-hidden="true" />;
    case "rumble": return <SiRumble size={size} aria-hidden="true" />;
    case "truth": return <svg width={size} height={size} viewBox="64 128 896 789" fill="currentColor" aria-hidden="true"><rect x="64" y="128" width="235" height="213"/><rect x="384" y="128" width="576" height="213"/><rect x="384" y="341" width="235" height="576"/><rect x="725" y="704" width="235" height="213"/></svg>;
    default: return <Globe2 size={size} aria-hidden="true" />;
  }
}
