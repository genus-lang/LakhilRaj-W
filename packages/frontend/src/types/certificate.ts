export interface Certificate {
  certificateId: string;
  fullName: string;
  role: string;
  department: string;
  internshipPeriod: string;
  duration: string;
  program: string;
  contributions: string;
  conduct: string;
  issueDate: string;
  completionDate: string;
  verificationUrl: string;
  photo?: string;
  founderName?: string;
  techSignatory?: string;
  founderSignature?: string;
  techSignature?: string;
}
