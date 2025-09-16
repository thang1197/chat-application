import jwt, { JwtPayload } from "jsonwebtoken";
import { jwtVerify } from "jose";

const SECRET_KEY = process.env.JWT_AUTH_SECRET || "your_secret_key"; // Store this in environment variables

export type JwtDecoded = {
    username: string,
    role: string,
    iat: number,
    exp: number,
    token: string
};

export type PayloadJwt = {
    username: string,
    role: string
};

export const generateToken = (payload: PayloadJwt, expiresIn: number = 3600): string => {
    return jwt.sign(payload, SECRET_KEY, { expiresIn });
  };

export const verifyToken = (token: string): JwtDecoded | null => {
  try {
    const decoded : JwtPayload | string= jwt.verify(token, SECRET_KEY);
    const JwtDecoded : JwtDecoded = {
      username: (decoded as JwtPayload).username,
      role: (decoded as JwtPayload).role,
      iat: (decoded as JwtPayload).iat ?? 0,
      exp: (decoded as JwtPayload).exp ?? 0,
      token: token
    };
    return JwtDecoded;
  } catch (error) {
    console.log("Error Verify Token: ", error);
    // throw new Error("Invalid or expired token");
    return null
  }
};

export async function verifyTokenEdgeRuntime(token: string): Promise<object | null> {
    try {
        const secret = new TextEncoder().encode(SECRET_KEY);
        const { payload } = await jwtVerify(token, secret);
        return payload;
    } catch (error) {
        console.error("Invalid Token:", error);
        return null;
    }
}