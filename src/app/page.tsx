import type { Metadata } from "next";
import { Landing } from "@/components/Landing";

const title = "Harcamalar: ortak masrafların tek listesi";
const description =
  "Ev, tatil veya kişisel masraflarını listelerde topla, email ile paylaş, paranın nereye gittiğini grafikte gör.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "tr_TR", siteName: "Harcamalar" },
  twitter: { card: "summary_large_image", title, description },
};

/** Public landing page; the middleware sends signed-in users straight to `/lists`. */
export default function RootPage() {
  return <Landing />;
}
