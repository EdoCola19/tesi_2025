import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/prisma';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Email formato non valido'),
  password: z.string().min(8, 'Password deve essere almeno 8 caratteri'),
});

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = loginSchema.parse(req.body);

      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return res.status(401).json({
          message: 'Credenziali non valide',
          errors: {}
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        return res.status(401).json({
          message: 'Credenziali non valide',
          errors: {}
        });
      }

      // Generate JWT
      const token = jwt.sign(
        {
          userId: user.id,
          email: user.email,
          name: user.name
        },
        process.env.JWT_SECRET!,
        { expiresIn: '24h' }
      );

      res.json({
        message: 'Login effettuato con successo',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: 'Dati non validi',
          errors: error.flatten().fieldErrors,
        });
      }

      console.error('Login error:', error);
      res.status(500).json({
        message: 'Errore interno del server',
        errors: {}
      });
    }
  }

  static async logout(req: Request, res: Response) {
    // Con JWT, logout è principalmente client-side
    // Qui possiamo loggare l'evento o invalidare il token in una blacklist
    res.json({
      message: 'Logout effettuato con successo'
    });
  }

  static async me(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          message: 'Utente non trovato',
          errors: {}
        });
      }

      res.json({
        user,
      });
    } catch (error) {
      console.error('Me error:', error);
      res.status(500).json({
        message: 'Errore interno del server',
        errors: {}
      });
    }
  }
}