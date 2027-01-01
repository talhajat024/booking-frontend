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
  description: string | null;
};

export type Slot = { start: string; end: string };

export type Availability = {
  id: number;
  businessId: number;
  dayOfWeek: number; // 0 = Sunday
  startTime: string; // "HH:MM:SS"
  endTime: string;
};

export type Booking = {
  id: number;
  customerId: number;
  businessId: number;
  serviceId: number;
  price: number;
  priceUnit: PriceUnit;
  startTime: string;
  endTime: string;
  status: string;
  createdAt: string;
  cancellationReason: string | null;
};

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';

export type BookingListItem = {
  id: number;
  startTime: string; // "YYYY-MM-DD HH:MM:SS", local wall-clock
  endTime: string;
  status: BookingStatus;
  canReschedule: boolean;
  serviceId: number;
  serviceName: string;
  price: number;
  priceUnit: PriceUnit;
  imageUrl: string | null;
  businessId: number;
  businessName: string;
  businessCity: string | null;
  businessVerified: boolean;
  reviewed: boolean;
};

export type ReviewListItem = {
  id: number;
  rating: number;
  comment: string | null;
  createdAt: string; // "YYYY-MM-DD HH:MM:SS"
  customerName: string;
};


export type StatValue = { value: number; change: number | null };

export type OwnerStats = {
  days: number;
  upcomingBookings: number;
  totalBookings: StatValue;
  totalEarnings: StatValue;
  totalCustomers: StatValue;
  averageRating: { value: number | null; change: number | null };
};

export type OwnerChartPoint = {
  date:string;
  bookings:number;
  earnings:number;
  customers:number;
  prevBookings:number;
}

export type OwnerChart = {
  days:number;
  bucketDays:number;
  points:OwnerChartPoint[];
}

export type OwnerRecentBookings = {
  id:number;
  serviceName:string;
  imageUrl:string | null;
  customerName: string;
  status:BookingStatus;
  secondsAgo:number;
}

export type OwnerTopService = {
  id: number;
  name: string;
  imageUrl: string | null;
  bookings: number;
};

export type OwnerBusiness = {
  id: number;
  name: string;
  category: BusinessCategory;
};

export type ServiceStatus = 'active' | 'draft' | 'inactive';

export type OwnerService = {
  id: number;
  businessId: number;
  name: string;
  durationMinutes: number;
  price: number;
  priceUnit: PriceUnit;
  imageUrl: string | null;
  status: ServiceStatus;
  createdAt: string;
  description: string | null;
};

export type DescriptionDraft = {
  description: string;
};

export type SearchFilters = {
  q?: string;
  category?: BusinessCategory;
  city?: string;
  maxPrice?: number;
  sort?: 'popular' | 'rating' | 'price_asc' | 'price_desc' | 'newest';
};

export type ReviewSummary = {
  summary: string | null;
};

export type BookingProposal = {
  serviceId: number;
  start: string; // "YYYY-MM-DD HH:MM"
};

export type AssistantReply = {
  reply: string;
  services: ServiceListItem[];
  proposal: BookingProposal | null;
};

export type ChatTurn = {
  from: "user" | "ai";
  text: string;
};

export type OwnerAssistantReply = {
  reply: string;
};

export type OwnerBookingListItem = {
  id: number;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  canReschedule: boolean;
  serviceName: string;
  imageUrl: string | null;
  price: number;
  customerName: string;
  businessName: string;
  businessCity: string | null;
  cancellationReason: string | null;
};