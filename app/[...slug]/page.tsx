import { EditorialEdition } from "@/components/EditorialEdition";
export const dynamic = "force-dynamic";
const titles:Record<string,string>={"fantasy-desk":"Fantasy football basics","methodology":"Editorial methodology","data-sources":"Data availability and source policy",about:"About Duke Fantasy",privacy:"Privacy policy",cookies:"Cookies and browser storage",contact:"Contact Duke Fantasy",terms:"Terms of use","affiliate-disclosure":"Affiliate disclosure","responsible-gaming":"Responsible gaming",corrections:"Corrections",newsletter:"Newsletter unavailable"};
export async function generateMetadata({params}:{params:Promise<{slug:string[]}>}) {
 const {slug}=await params;return {title:titles[slug.join("/")]??"Unavailable",robots:{index:false,follow:false}};
}
export default async function Page({params}:{params:Promise<{slug:string[]}>}) {
 const {slug}=await params;
 return <EditorialEdition path={"/"+slug.join("/")}/>;
}
