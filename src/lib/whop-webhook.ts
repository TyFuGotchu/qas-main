import { createHmac, timingSafeEqual } from "crypto";

/** Reject signed webhooks older or newer than this. Whop's documented window. */
const TIMESTAMP_TOLERANCE_SECONDS = 300;

export interface WhopWebhookHeaders {
  webhookId: string | null;
  webhookTimestamp: string | null;
  webhookSignature: string | null;
}

export function readWhopWebhookHeaders(headers: Headers): WhopWebhookHeaders {
  return {
    webhookId: headers.get("webhook-id"),
    webhookTimestamp: headers.get("webhook-timestamp"),
    webhookSignature: headers.get("webhook-signature"),
  };
}

/**
 * Verify a Whop v1 webhook.
 * Signed string is `{webhook-id}.{webhook-timestamp}.{raw body}`.
 * The HMAC key is the literal `ws_` secret as UTF-8. Do not strip the prefix
 * and do not base64-encode or base64-decode it.
 */
export function verifyWhopWebhookSignature(params: {
  rawBody: string;
  headers: WhopWebhookHeaders;
  secret: string;
  nowSeconds?: number;
}): boolean {
  const { rawBody, headers, secret } = params;
  const webhookId = headers.webhookId?.trim();
  const webhookTimestamp = headers.webhookTimestamp?.trim();
  const webhookSignature = headers.webhookSignature?.trim();
  if (!webhookId || !webhookTimestamp || !webhookSignature || !secret) {
    return false;
  }

  if (!/^\d+$/.test(webhookTimestamp)) return false;
  const timestampSeconds = Number(webhookTimestamp);
  const nowSeconds = params.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - timestampSeconds) > TIMESTAMP_TOLERANCE_SECONDS) {
    return false;
  }

  const signed = `${webhookId}.${webhookTimestamp}.${rawBody}`;
  const expected = createHmac("sha256", secret)
    .update(signed, "utf8")
    .digest("base64");
  const expectedBuffer = Buffer.from(expected);

  let matched = false;
  for (const token of webhookSignature.split(/\s+/)) {
    const comma = token.indexOf(",");
    if (comma <= 0) continue;
    const version = token.slice(0, comma);
    const signature = token.slice(comma + 1);
    if (version !== "v1" || !signature) continue;
    const actualBuffer = Buffer.from(signature);
    if (actualBuffer.length !== expectedBuffer.length) continue;
    if (timingSafeEqual(actualBuffer, expectedBuffer)) matched = true;
  }
  return matched;
}
