import request from 'supertest';
import app from '../../src/app';
import { prisma } from '../../src/utils/prisma';
import bcrypt from 'bcryptjs';

describe('Products Integration Tests', () => {
  let authToken: string;
  let testProduct: any;

  beforeAll(async () => {
    // Create test user and login
    const hashedPassword = await bcrypt.hash('Password!123', 12);
    const user = await prisma.user.create({
      data: {
        email: 'products-test@example.com',
        name: 'Products Test User',
        password: hashedPassword,
      },
    });

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'products-test@example.com',
        password: 'Password!123',
      });

    authToken = loginResponse.body.token;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.product.deleteMany({
      where: {
        sku: { contains: 'TEST' },
      },
    });
    await prisma.user.deleteMany({
      where: {
        email: { contains: 'products-test' },
      },
    });
    await prisma.$disconnect();
  });

  describe('GET /api/products', () => {
    beforeAll(async () => {
      // Create test products
      await prisma.product.createMany({
        data: [
          { name: 'Test Product 1', sku: 'TEST-1', price: 100.00, stock: 10 },
          { name: 'Test Product 2', sku: 'TEST-2', price: 200.00, stock: 20 },
          { name: 'Another Product', sku: 'TEST-3', price: 50.00, stock: 5 },
        ],
      });
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/products')
        .expect(401);

      expect(response.body.message).toBe('Token di accesso richiesto');
    });

    it('should return paginated products', async () => {
      const response = await request(app)
        .get('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data)).toBe(true);

      expect(response.body.pagination).toHaveProperty('page');
      expect(response.body.pagination).toHaveProperty('totalItems');
      expect(response.body.pagination).toHaveProperty('totalPages');
    });

    it('should filter products by search query', async () => {
      const response = await request(app)
        .get('/api/products?q=Test')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.every((p: any) =>
        p.name.includes('Test') || p.sku.includes('TEST')
      )).toBe(true);
    });

    it('should filter products by price range', async () => {
      const response = await request(app)
        .get('/api/products?minPrice=60&maxPrice=150')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.every((p: any) =>
        parseFloat(p.price) >= 60 && parseFloat(p.price) <= 150
      )).toBe(true);
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/products?page=1&perPage=2')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.length).toBeLessThanOrEqual(2);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.perPage).toBe(2);
    });
  });

  describe('POST /api/products', () => {
    it('should create product with valid data', async () => {
      const productData = {
        name: 'New Test Product',
        sku: 'TEST-NEW-1',
        price: 299.99,
        stock: 15,
      };

      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send(productData)
        .expect(201);

      expect(response.body.message).toBe('Prodotto creato con successo');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.name).toBe(productData.name);
      expect(response.body.data.sku).toBe(productData.sku);

      testProduct = response.body.data;
    });

    it('should reject duplicate SKU', async () => {
      const duplicateData = {
        name: 'Duplicate SKU Product',
        sku: 'TEST-NEW-1', // Same as above
        price: 199.99,
        stock: 10,
      };

      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send(duplicateData)
        .expect(409);

      expect(response.body.message).toBe('SKU già esistente');
      expect(response.body.errors).toHaveProperty('sku');
    });

    it('should validate required fields', async () => {
      const invalidData = {
        name: '', // Empty name
        sku: '',  // Empty SKU
        price: -10, // Negative price
        stock: -5,  // Negative stock
      };

      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.message).toBe('Dati non validi');
      expect(response.body.errors).toHaveProperty('name');
      expect(response.body.errors).toHaveProperty('sku');
      expect(response.body.errors).toHaveProperty('price');
      expect(response.body.errors).toHaveProperty('stock');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/products')
        .send({
          name: 'Test Product',
          sku: 'TEST-UNAUTH',
          price: 100,
          stock: 10,
        })
        .expect(401);

      expect(response.body.message).toBe('Token di accesso richiesto');
    });
  });

  describe('PUT /api/products/:id', () => {
    it('should update product with valid data', async () => {
      const updateData = {
        name: 'Updated Test Product',
        sku: 'TEST-UPDATED',
        price: 399.99,
        stock: 25,
      };

      const response = await request(app)
        .put(`/api/products/${testProduct.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.message).toBe('Prodotto aggiornato con successo');
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.sku).toBe(updateData.sku);
    });

    it('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .put('/api/products/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Non-existent',
          sku: 'NON-EXIST',
          price: 100,
          stock: 10,
        })
        .expect(404);

      expect(response.body.message).toBe('Prodotto non trovato');
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('should delete existing product', async () => {
      const response = await request(app)
        .delete(`/api/products/${testProduct.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.message).toBe('Prodotto eliminato con successo');

      // Verify product is deleted
      const getResponse = await request(app)
        .get(`/api/products/${testProduct.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .delete('/api/products/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.message).toBe('Prodotto non trovato');
    });
  });
});