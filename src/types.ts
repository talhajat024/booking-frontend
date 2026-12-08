import type { BusinessCategory } from './categories';

export type PriceUnit = 'hour' | 'project' | 'session' | 'visit';

export type ServiceListItem = {
    id:number;
    name:string;
    durationMinutes:number;
    price:number;
    priceUnit: PriceUnit;
     isFeatured: boolean;
    businessId : number;
    businessName:string;
    businessCategory:BusinessCategory;
     businessCity: string | null;
     businessVerified: boolean;
    avgRating: number | null;
    reviewCount: number;
    imageUrl: string | null;
}

export type ServicePage = {
  items: ServiceListItem[];
  total: number;
  page: number;
  limit: number;
};

export type ServiceDetail = ServiceListItem & {
  businessDescription: string | null;
};