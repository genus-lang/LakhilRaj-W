import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

// Temporary: use raw SQL for create/fetch so API works without regenerating Prisma client
export const createCertificate = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body || {};
    const fields = [
      'certificateId','fullName','role','department','internshipPeriod','duration','program','contributions','conduct','issueDate','completionDate','verificationUrl','status','photo','founderName','techSignatory','founderSignature','techSignature'
    ];

    const cols: string[] = [];
    const params: any[] = [];

    // Ensure non-null id column (DB doesn't have default) by generating a unique id
    const genId = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    cols.push('"id"');
    params.push(genId);

    fields.forEach((f) => {
      if (Object.prototype.hasOwnProperty.call(body, f) && body[f] !== undefined) {
        cols.push(`"${f}"`);
        params.push(body[f]);
      }
    });

    // Ensure updatedAt exists (DB requires it and has no default)
    cols.push('"updatedAt"');

    if (cols.length === 0) {
      res.status(400).json({ success: false, error: 'No valid fields provided' });
      return;
    }

    // Build placeholders: numbered for params, but use CURRENT_TIMESTAMP for updatedAt
    const placeholdersArr: string[] = params.map((_, i) => `$${i + 1}`);
    placeholdersArr.push('CURRENT_TIMESTAMP');
    const placeholders = placeholdersArr.join(', ');
    const sql = `INSERT INTO "Certificate" (${cols.join(',')}) VALUES (${placeholders}) RETURNING *;`;

    const result = await prisma.$queryRawUnsafe(sql, ...params);
    const created = Array.isArray(result) ? result[0] : result;
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    console.error('createCertificate error', error);
    res.status(500).json({ success: false, error: 'Database creation failed' });
  }
};

export const getCertificates = async (_req: Request, res: Response) => {
  try {
    const rows = await prisma.$queryRawUnsafe('SELECT * FROM "Certificate" ORDER BY "createdAt" DESC;');
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('getCertificates error', error);
    res.status(500).json({ success: false, error: 'Failed to fetch' });
  }
};

export const getCertificateById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const rows = await prisma.$queryRawUnsafe('SELECT * FROM "Certificate" WHERE "certificateId" = $1 LIMIT 1;', id);
    const certificate = Array.isArray(rows) ? rows[0] : rows;
    if (!certificate) {
      res.status(404).json({ success: false, message: 'Not found' });
      return;
    }
    res.status(200).json({ success: true, data: certificate });
  } catch (error) {
    console.error('getCertificateById error', error);
    res.status(500).json({ success: false, error: 'Failed to fetch' });
  }
};

export const deleteCertificate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await prisma.$executeRawUnsafe('DELETE FROM "Certificate" WHERE "certificateId" = $1;', id);
    if (result === 0) {
      res.status(404).json({ success: false, message: 'Not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Certificate deleted successfully' });
  } catch (error) {
    console.error('deleteCertificate error', error);
    res.status(500).json({ success: false, error: 'Failed to delete' });
  }
};
