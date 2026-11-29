import Site from "@/components/Site";
import { meta } from "@/lib/pages";

export const metadata = meta("/work");

export default function Page() {
  return <Site page="work" />;
}
