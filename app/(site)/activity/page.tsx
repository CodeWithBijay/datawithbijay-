import Site from "@/components/Site";
import { meta } from "@/lib/pages";

export const metadata = meta("/activity");

export default function Page() {
  return <Site page="activity" />;
}
