// Keeps Atlas's strong ETags intact behind Vercel. Vercel compresses responses of about
// 1 KB or more and then rewrites a strong ETag "x" into a weak W/"x", which the Atlas
// client refuses ("The Atlas service returned an unexpected response"). Vercel leaves a
// response alone when it already names a Content-Encoding, so every response that carries
// an ETag and no encoding is marked `identity` (uncompressed). Remove once Atlas accepts
// weak ETags.
"use strict";
const http = require("node:http");
const writeHead = http.ServerResponse.prototype.writeHead;
function named(headers, name) {
  if (!headers || typeof headers !== "object" || Array.isArray(headers)) return false;
  return Object.keys(headers).some((key) => key.toLowerCase() === name);
}
http.ServerResponse.prototype.writeHead = function (statusCode, ...rest) {
  try {
    const headers = rest[rest.length - 1];
    const has = (name) => this.hasHeader(name) || named(headers, name);
    if (!this.headersSent && has("etag") && !has("content-encoding"))
      this.setHeader("Content-Encoding", "identity");
  } catch {
    // Never let the shim break a response.
  }
  return writeHead.call(this, statusCode, ...rest);
};
