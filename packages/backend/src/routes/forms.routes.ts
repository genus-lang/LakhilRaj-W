import { Router } from 'express';
import { formsController } from '../controllers/forms.controller';

const router: import('express').Router = Router();

router.post('/internship', formsController.submitInternship);
router.post('/campus-ambassador', formsController.submitCampusAmbassador);
router.post('/volunteer', formsController.submitVolunteer);
router.post('/mentor', formsController.submitMentor);
router.post('/partnership', formsController.submitPartnership);
router.post('/workshop', formsController.submitWorkshop);


router.post('/event-registration', formsController.submitEventRegistration);

export default router;

