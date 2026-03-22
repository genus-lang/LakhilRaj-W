import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/v1/admin/settings
export async function getSettings(_req: Request, res: Response) {
  try {
    const settings = await prisma.siteSetting.findMany();
    const obj: Record<string, any> = {};
    for (const s of settings) {
      obj[s.key] = s.value;
    }
    return res.json(obj);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch settings' });
  }
}

// PUT /api/v1/admin/settings
export async function updateSettings(req: Request, res: Response) {
  try {
    const entries = Object.entries(req.body) as [string, any][];
    if (!entries.length) return res.status(400).json({ message: 'No settings provided' });

    const results = await Promise.all(
      entries.map(([key, value]) =>
        prisma.siteSetting.upsert({
          where: { key },
          create: { key, value },
          update: { value },
        })
      )
    );

    return res.json({ message: 'Settings updated', count: results.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update settings' });
  }
}

// GET /api/v1/admin/settings/:key
export async function getSetting(req: Request, res: Response) {
  try {
    const setting = await prisma.siteSetting.findUnique({ where: { key: req.params.key } });
    if (!setting) return res.status(404).json({ message: 'Setting not found' });
    return res.json({ key: setting.key, value: setting.value });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch setting' });
  }
}
