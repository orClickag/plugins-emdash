import { c as MediaUserLike, o as MediaMiddlewareOptions, t as EmDashMediaRuntimeLike } from "../types-CnntxURz.mjs";
import { MiddlewareHandler } from "astro";

//#region packages/media-orclick/src/middleware.d.ts
interface MediaMiddlewareContextLike {
  request: Request;
  url: URL;
  cache?: {
    enabled?: boolean;
    invalidate?: (opts: {
      tags: string[];
    }) => Promise<void>;
  };
  locals: {
    emdash?: EmDashMediaRuntimeLike;
    user?: MediaUserLike;
  };
}
declare function createMediaHandler(options?: MediaMiddlewareOptions): (context: MediaMiddlewareContextLike, next: () => Promise<Response>) => Promise<Response>;
declare function createMediaMiddleware(options?: MediaMiddlewareOptions): MiddlewareHandler;
//#endregion
export { type MediaMiddlewareContextLike, createMediaHandler, createMediaMiddleware };