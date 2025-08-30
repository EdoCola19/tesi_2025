import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { z } from 'zod';
import { Prisma } from '@prisma/client';

const productSchema = z.object({
  name: z.string().min(1, 'Nome obbligatorio').max(120, 'Nome troppo lungo'),
  sku: z.string().min(1, 'SKU obbligatorio').max(32, 'SKU troppo lungo'),
  price: z.number().positive('Prezzo deve essere positivo'),
  stock: z.number().int().min(0, 'Stock non può essere negativo'),
});

const querySchema = z.object({
  q: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(10),
});

export class ProductController {
  static async index(req: Request, res: Response) {
    try {
      const { q, minPrice, maxPrice, page, perPage } = querySchema.parse(req.query);

      // Build where conditions
      const where: Prisma.ProductWhereInput = {};

      if (q) {
        where.OR = [
          { name: { contains: q } },
          { sku: { contains: q } },
        ];
      }

      if (minPrice !== undefined || maxPrice !== undefined) {
        where.price = {};
        if (minPrice !== undefined) where.price.gte = minPrice;
        if (maxPrice !== undefined) where.price.lte = maxPrice;
      }

      // Get total count for pagination
      const totalItems = await prisma.product.count({ where });

      // Get products with pagination
      const products = await prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
      });

      const totalPages = Math.ceil(totalItems / perPage);

      res.json({
        data: products,
        pagination: {
          page,
          perPage,
          totalItems,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: 'Parametri query non validi',
          errors: error.flatten().fieldErrors,
        });
      }

      console.error('Products index error:', error);
      res.status(500).json({
        message: 'Errore interno del server',
        errors: {}
      });
    }
  }

  static async show(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({
          message: 'ID prodotto non valido',
          errors: {}
        });
      }

      const product = await prisma.product.findUnique({
        where: { id },
      });

      if (!product) {
        return res.status(404).json({
          message: 'Prodotto non trovato',
          errors: {}
        });
      }

      res.json({ data: product });
    } catch (error) {
      console.error('Product show error:', error);
      res.status(500).json({
        message: 'Errore interno del server',
        errors: {}
      });
    }
  }

  static async store(req: Request, res: Response) {
    try {
      const data = productSchema.parse(req.body);

      const product = await prisma.product.create({
        data,
      });

      res.status(201).json({
        message: 'Prodotto creato con successo',
        data: product,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: 'Dati non validi',
          errors: error.flatten().fieldErrors,
        });
      }

      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          return res.status(409).json({
            message: 'SKU già esistente',
            errors: { sku: ['Questo SKU è già utilizzato'] }
          });
        }
      }

      console.error('Product store error:', error);
      res.status(500).json({
        message: 'Errore interno del server',
        errors: {}
      });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({
          message: 'ID prodotto non valido',
          errors: {}
        });
      }

      const data = productSchema.parse(req.body);

      const product = await prisma.product.update({
        where: { id },
        data,
      });

      res.json({
        message: 'Prodotto aggiornato con successo',
        data: product,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: 'Dati non validi',
          errors: error.flatten().fieldErrors,
        });
      }

      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          return res.status(409).json({
            message: 'SKU già esistente',
            errors: { sku: ['Questo SKU è già utilizzato'] }
          });
        }
        if (error.code === 'P2025') {
          return res.status(404).json({
            message: 'Prodotto non trovato',
            errors: {}
          });
        }
      }

      console.error('Product update error:', error);
      res.status(500).json({
        message: 'Errore interno del server',
        errors: {}
      });
    }
  }

  static async destroy(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({
          message: 'ID prodotto non valido',
          errors: {}
        });
      }

      await prisma.product.delete({
        where: { id },
      });

      res.json({
        message: 'Prodotto eliminato con successo',
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          return res.status(404).json({
            message: 'Prodotto non trovato',
            errors: {}
          });
        }
      }

      console.error('Product destroy error:', error);
      res.status(500).json({
        message: 'Errore interno del server',
        errors: {}
      });
    }
  }
}