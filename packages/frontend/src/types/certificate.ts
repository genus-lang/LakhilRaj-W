export interface Certificate {
  id?: string;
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
  status?: 'VALID' | 'REVOKED' | string;
  photo?: string;
  founderName?: string;
  techSignatory?: string;
  founderSignature?: string;
  techSignature?: string;
}
