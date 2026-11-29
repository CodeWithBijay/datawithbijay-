import { meta } from "@/lib/pages";
import { CasePage } from "@/lib/casePage";

export const metadata = meta("/work/fraud");

export default function Page() {
  return <CasePage slug="fraud" />;
}
