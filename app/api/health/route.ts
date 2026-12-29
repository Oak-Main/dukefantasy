import { buildIdentity } from "@/lib/build-identity";
import { editorialRevision, editorialVersion } from "@/lib/editorial-edition";
export function GET() {return Response.json({status:"ok",service:"Duke Fantasy",dataEnvironment:"editorial",contentVersion:editorialVersion,contentRevision:editorialRevision,liveData:"unavailable",build:buildIdentity},{headers:{"Cache-Control":"no-store"}});}
