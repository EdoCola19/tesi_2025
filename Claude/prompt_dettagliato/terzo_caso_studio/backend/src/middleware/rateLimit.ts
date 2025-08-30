import rateLimit from 'express-rate-limit';

// Rate limiting per login - 5 tentativi per 15 minuti
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minuti
  max: 5, // limite 5 richieste per finestra
  message: {
    message: 'Troppi tentativi di login. Riprova tra 15 minuti.',
    errors: {}
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  // Skippa rate limiting in test environment
  skip: () => process.env.NODE_ENV === 'test',
});

// Rate limiting generale per API - 100 richieste per 15 minuti
export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minuti
  max: 100, // limite 100 richieste per finestra
  message: {
    message: 'Troppe richieste. Riprova più tardi.',
    errors: {}
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
});