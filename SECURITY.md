# Security Policy

## Authentication

This application uses environment-based authentication with session cookies.

### Credentials Management

- **Never commit** `.env.local` to version control
- Credentials are stored in environment variables (`AUTH_USERNAME`, `AUTH_PASSWORD`)
- Use strong, unique passwords for `AUTH_PASSWORD`
- Change default credentials before deploying to production

### Session Security

- Sessions use HTTP-only cookies to prevent XSS attacks
- Cookies are set with `sameSite: 'lax'` to prevent CSRF
- In production, cookies are served only over HTTPS (`secure: true`)
- Sessions expire after 24 hours

### Production Recommendations

1. **Strong Passwords**: Use passwords with at least 16 characters including uppercase, lowercase, numbers, and symbols

2. **Session Secret**: Generate a secure random secret for `SESSION_SECRET`:
   ```bash
   openssl rand -base64 32
   ```

3. **HTTPS Only**: Always deploy behind HTTPS in production

4. **Environment Variables**: Use your hosting platform's environment variable management (Vercel, Netlify, etc.)

5. **Regular Updates**: Keep all dependencies up to date:
   ```bash
   npm audit
   npm update
   ```

### Future Enhancements

For production applications with multiple users, consider:
- Using a proper authentication service (Auth0, Clerk, NextAuth.js)
- Implementing rate limiting on login attempts
- Adding two-factor authentication (2FA)
- Using JWT with proper signing and encryption
- Implementing password hashing (bcrypt, argon2)
- Adding audit logs for authentication events

## Reporting a Vulnerability

If you discover a security vulnerability, please email the maintainer directly rather than opening a public issue.
