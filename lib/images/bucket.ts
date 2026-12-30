// Read at build time by next.config.ts and at request time by the server.
// Neither value is secret. Set the variables only to use another bucket.
export const MEDIA_BUCKET = process.env.S3_BUCKET || "amzn-s3-bigdaddyputter";
export const MEDIA_REGION = process.env.S3_REGION || "us-east-1";
export const MEDIA_ORIGIN = `https://${MEDIA_BUCKET}.s3.${MEDIA_REGION}.amazonaws.com`;
