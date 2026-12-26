import type { FastifyReply } from 'fastify';
import { SignJWT, jwtVerify } from 'jose';
import type { AppEnv } from '../config/env';
import { AppError } from '../errors/app-error';

export type SessionAudience = 'customer' | 'admin';

export interface VerifiedSessionToken {
  sub: string;
  aud: SessionAudience;
}

/**
 * Signs and verifies audience-isolated session JWTs paired with dedicated HTTP-only cookies.
 * Customer tokens are cryptographically rejected on Admin endpoints and vice versa.
 */
export class TokenService {
  private readonly secretKey: Uint8Array;
  private readonly env: AppEnv;

  constructor(env: AppEnv) {
    this.env = env;
    this.secretKey = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
  }

  async signSessionToken(subjectId: string, audience: SessionAudience): Promise<string> {
    return new SignJWT({ scope: audience })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(subjectId)
      .setIssuer('shyama-api')
      .setAudience(audience)
      .setIssuedAt()
      .setExpirationTime(`${this.env.SESSION_TTL_SECONDS}s`)
      .sign(this.secretKey);
  }

  async verifySessionToken(
    token: string | undefined,
    expectedAudience: SessionAudience
  ): Promise<VerifiedSessionToken> {
    if (!token) {
      throw AppError.unauthorized('Authentication session is missing');
    }

    try {
      const { payload } = await jwtVerify(token, this.secretKey, {
        issuer: 'shyama-api',
        audience: expectedAudience,
      });

      if (!payload.sub || typeof payload.sub !== 'string') {
        throw AppError.unauthorized('Invalid authentication session');
      }

      return {
        sub: payload.sub,
        aud: expectedAudience,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw AppError.unauthorized('Session expired or invalid');
    }
  }

  setSessionCookie(reply: FastifyReply, audience: SessionAudience, token: string): void {
    const cookieName =
      audience === 'customer'
        ? this.env.CUSTOMER_SESSION_COOKIE_NAME
        : this.env.ADMIN_SESSION_COOKIE_NAME;

    void reply.setCookie(cookieName, token, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: this.env.NODE_ENV === 'production',
      maxAge: this.env.SESSION_TTL_SECONDS,
      ...(this.env.COOKIE_DOMAIN ? { domain: this.env.COOKIE_DOMAIN } : {}),
    });
  }

  clearSessionCookie(reply: FastifyReply, audience: SessionAudience): void {
    const cookieName =
      audience === 'customer'
        ? this.env.CUSTOMER_SESSION_COOKIE_NAME
        : this.env.ADMIN_SESSION_COOKIE_NAME;

    void reply.clearCookie(cookieName, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: this.env.NODE_ENV === 'production',
      ...(this.env.COOKIE_DOMAIN ? { domain: this.env.COOKIE_DOMAIN } : {}),
    });
  }
}
