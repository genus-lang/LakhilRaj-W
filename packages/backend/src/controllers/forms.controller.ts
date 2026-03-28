import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/async-handler';

class FormsController {
  
  submitInternship = asyncHandler(async (req: Request, res: Response) => {
    const data = await prisma.internshipApplication.create({
      data: req.body
    });
    res.status(201).json({ success: true, message: 'Internship application submitted successfully', data });
  });

  submitCampusAmbassador = asyncHandler(async (req: Request, res: Response) => {
    const data = await prisma.campusAmbassadorApplication.create({
      data: req.body
    });
    res.status(201).json({ success: true, message: 'Campus Ambassador application submitted successfully', data });
  });

  submitVolunteer = asyncHandler(async (req: Request, res: Response) => {
    const data = await prisma.volunteerApplication.create({
      data: req.body
    });
    res.status(201).json({ success: true, message: 'Volunteer application submitted successfully', data });
  });

  submitMentor = asyncHandler(async (req: Request, res: Response) => {
    const data = await prisma.mentorApplication.create({
      data: req.body
    });
    res.status(201).json({ success: true, message: 'Mentor application submitted successfully', data });
  });

  submitPartnership = asyncHandler(async (req: Request, res: Response) => {
    const data = await prisma.partnershipRequest.create({
      data: req.body
    });
    res.status(201).json({ success: true, message: 'Partnership request submitted successfully', data });
  });

  submitWorkshop = asyncHandler(async (req: Request, res: Response) => {
    const data = await prisma.workshopRequest.create({
      data: req.body
    });
    res.status(201).json({ success: true, message: 'Workshop request submitted successfully', data });
  });

  submitEventRegistration = asyncHandler(async (req: Request, res: Response) => {
    const data = await prisma.eventRegistration.create({
      data: req.body
    });
    res.status(201).json({ success: true, message: 'Successfully registered for event', data });
  });
}

export const formsController = new FormsController();

