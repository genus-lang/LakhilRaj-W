import { Router } from 'express';
import { createCertificate, getCertificates, getCertificateById, deleteCertificate } from '../controllers/certificate.controller';

const router: import('express').Router = Router();

router.post('/', createCertificate);
router.get('/', getCertificates);
router.get('/:id', getCertificateById);
router.delete('/:id', deleteCertificate);

export default router;
