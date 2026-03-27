import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { logger } from '../utils/logger';

// ─── Local Strategy (email + password) ──────────────────────────────────────
passport.use(
  new LocalStrategy(
    { usernameField: 'email', passwordField: 'password', session: false },
    async (email, password, done) => {
      try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.password) {
          return done(null, false, { message: 'Invalid email or password' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return done(null, false, { message: 'Invalid email or password' });
        }
        if (!user.emailVerified) {
          return done(null, false, { message: 'Please verify your email before logging in' });
        }
        return done(null, user);
      } catch (err) {
        logger.error('Local strategy error', err);
        return done(err);
      }
    }
  )
);

// ─── Google OAuth2 Strategy ───────────────────────────────────────────────────
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      callbackURL:
        process.env.GOOGLE_CALLBACK_URL || 'http://localhost:4000/api/v1/auth/google/callback',
      scope: ['profile', 'email'],
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) {
          return done(new Error('No email returned from Google'), undefined);
        }

        // Upsert: find by googleId or email, then link/create
        let user = await prisma.user.findFirst({
          where: { OR: [{ googleId: profile.id }, { email }] },
        });

        if (user) {
          // Link Google if not already linked
          if (!user.googleId) {
            user = await prisma.user.update({
              where: { id: user.id },
              data: {
                googleId: profile.id,
                avatar: user.avatar || profile.photos?.[0]?.value,
                emailVerified: true,
              },
            });
          }
        } else {
          // New user via Google
          user = await prisma.user.create({
            data: {
              email,
              name: profile.displayName || email.split('@')[0],
              googleId: profile.id,
              avatar: profile.photos?.[0]?.value,
              emailVerified: true,
            },
          });
        }

        return done(null, user);
      } catch (err) {
        logger.error('Google strategy error', err);
        return done(err as Error, undefined);
      }
    }
  )
);

export default passport;
