import { receiveLead, type Env } from "../../lib/receiveLead";

export const onRequestPost = ({ request, env }: { request: Request; env: Env }) => receiveLead(request, env);
