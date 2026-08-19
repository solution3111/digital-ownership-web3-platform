import { PinataSDK } from "pinata";

export function getPinata() {
  const jwt = process.env.PINATA_JWT;
  const gateway = process.env.PINATA_GATEWAY;

  if (!jwt) {
    throw new Error("PINATA_JWT is not configured");
  }

  if (!gateway) {
    throw new Error("PINATA_GATEWAY is not configured");
  }

  return new PinataSDK({
    pinataJwt: jwt,
    pinataGateway: gateway,
  });
}