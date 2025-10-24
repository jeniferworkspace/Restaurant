import * as crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { DELIVEROO_CONFIG } from "../config/aggregatorIntegrationConfig";

export const verifyDeliverooSignature = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const signature = req.headers["x-deliveroo-signature"] as string;
    const payload = JSON.stringify(req.body);

    if (!signature) {
      return res.status(401).json({ error: "Missing signature" });
    }

    const computedSignature = crypto
      .createHmac("sha256", DELIVEROO_CONFIG.webhookSecret)
      .update(payload)
      .digest("hex");

    const expectedSignature = `sha256=${computedSignature}`;

    if (signature !== expectedSignature) {
      return res.status(401).json({ error: "Invalid signature" });
    }

    next();
  } catch (error) {
    console.error("Error verifying signature:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
