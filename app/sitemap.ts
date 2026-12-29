import type {MetadataRoute} from "next";
import {editorialPages} from "@/lib/editorial-edition";
export default function sitemap():MetadataRoute.Sitemap {return editorialPages.map(path=>({url:"https://dukefantasy.com"+path}));}
