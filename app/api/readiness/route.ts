import { editorialDenied } from "@/lib/editorial-edition";
export function GET(request:Request) { return editorialDenied(new URL(request.url).pathname); }
