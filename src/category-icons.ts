import { Briefcase, CalendarDays, Ellipsis, GraduationCap, Heart, Home, Palette } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BusinessCategory } from "./categories";

export const CATEGORY_ICONS: Record<BusinessCategory, LucideIcon> = {
  home: Home,
  professional: Briefcase,
  creative: Palette,
  health: Heart,
  education: GraduationCap,
  events: CalendarDays,
  other: Ellipsis,
};