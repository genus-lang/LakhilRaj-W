export interface Campaign {
  id: string;
  title: string;
  description: string;
  goalAmount: number;
  currentAmount: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Donation {
  id: string;
  userId?: string;
  campaignId: string;
  amount: number;
  isAnonymous: boolean;
  message?: string;
  createdAt: Date;
}

export interface CreateDonationDto {
  campaignId: string;
  amount: number;
  isAnonymous?: boolean;
  message?: string;
  userId?: string;
}

export interface CreateCampaignDto {
  title: string;
  description: string;
  goalAmount: number;
  startDate: Date;
  endDate: Date;
}

export interface UpdateCampaignDto {
  title?: string;
  description?: string;
  goalAmount?: number;
  startDate?: Date;
  endDate?: Date;
  isActive?: boolean;
}
