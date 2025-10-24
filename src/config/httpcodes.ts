export const httpcodes = {
  /* Informational */
  Continue: 100,
  /* Success */
  Ok: 200,
  Created: 201,
  "No Content": 204,
  "Already Reported": 208,
  /* Redirection */
  "Moved Permanently": 301,
  Found: 302,
  "Not Modified": 304,
  /* Client Errors */
  "Bad Request": 400,
  Unauthorized: 401,
  Forbidden: 403,
  "Not Found": 404,
  "Method Not Allowed": 405,
  Conflict: 409,
  "Unprocessable Entity": 422,
  "Unsupported Media Type": 415,
  "Too Many Requests": 429,
  /* Server Errors */
  "Internal Server Error": 500,
  "Not Implemented": 501,
  "Bad Gateway": 502,
  "Service Unavailable": 503,
  "Gateway Timeout": 504,
};
