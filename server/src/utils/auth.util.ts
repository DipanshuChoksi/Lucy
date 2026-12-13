import { Response } from "express";
import { getJwtSecret } from "../middlewares/auth.middleware";
import jwt from "jsonwebtoken";
import { EnvVar } from "../constants/env";

export const setTokenCookie = (res: Response, userId: number) => {
  const token = jwt.sign({ userId }, getJwtSecret(), {
    expiresIn: "7d",
    algorithm: "HS256",
  });

  res.cookie("auth_token", token, {
    httpOnly: true,
    secure: EnvVar.NODE_ENV === ("production" as EnvVar.NODE_ENV),
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};
    