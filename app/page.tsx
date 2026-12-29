import { EditorialEdition } from "@/components/EditorialEdition";
export const metadata = { alternates: {canonical:"https://dukefantasy.com/"} };
export const dynamic = "force-dynamic";
export default function Home() { return <EditorialEdition path="/"/>; }
