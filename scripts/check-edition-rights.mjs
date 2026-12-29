// Even direct deployments of an existing dist directory must check the edition.
import { requirePublishableEdition } from "./verified-snapshot.mjs";

requirePublishableEdition();
