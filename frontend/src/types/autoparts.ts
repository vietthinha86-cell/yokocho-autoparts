export type PartCategory =
  | "bi-led"
  | "bi-fog"
  | "tail-light"
  | "chassis-brake"
  | "jdm-aero";

export type StockStatus = "in_stock" | "low_stock" | "jdm_preorder";

export interface TechnicalSpec {
  wattage?: string;
  kelvin?: string[];
  socket?: string;
  lumens?: string;
  voltage?: string;
  warrantyMonths: number;
  origin: string;
}

export interface AutoPartProduct {
  id: string;
  slug: string;
  sku: string;
  oemRef: string;
  nameVi: string;
  nameJp: string;
  kanjiMark?: string;
  brand: string;
  category: PartCategory;
  priceVnd: number;
  originalPriceVnd?: number;
  stockStatus: StockStatus;
  stockQty: number;
  image: string;
  badgeText: string;
  compatibleVehicles: string[];
  specs: TechnicalSpec;
  summaryVi: string;
  highlights: string[];
}

export interface VehicleFitment {
  make: string;
  model: string;
  years: string[];
  recommendedSockets: string[];
}

export interface VehicleBuildCombo {
  id: string;
  vehicleTitle: string;
  jpSubtitle: string;
  driverStyle: string;
  image: string;
  recommendedMode: string;
  descriptionVi: string;
  productIds: string[];
  bundleDiscountPct: number;
}

export interface CartItem {
  product: AutoPartProduct;
  quantity: number;
  selectedKelvin: string;
}

export interface OrderItemRecord {
  productId: string;
  sku: string;
  nameVi: string;
  quantity: number;
  selectedKelvin?: string;
  unitPriceVnd: number;
  lineTotalVnd: number;
}

export interface OrderRecord {
  orderCode: string;
  customerId?: string;
  customerName: string;
  phone: string;
  vehicleInfo: string;
  shippingAddress: string;
  note?: string;
  items: OrderItemRecord[];
  subtotalVnd: number;
  discountVnd?: number;
  voucherCode?: string;
  shippingFeeVnd: number;
  totalVnd: number;
  paymentStatus?: "unpaid" | "paid";
  paymentRef?: string;
  status: "pending_confirm" | "packed" | "shipping" | "completed";
  createdAt: string;
}

export interface CustomerGarageVehicle {
  id: string;
  make: string;
  model: string;
  year: string;
  nickname?: string;
  note?: string;
}

export interface CustomerProfile {
  id: string;
  fullName: string;
  phone?: string;
  email?: string;
  shippingAddress?: string;
  garageVehicles: CustomerGarageVehicle[];
  redeemedPoints?: number;
  wishlistIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminProfile {
  id: string;
  username: string;
  displayName: string;
  role: string;
}

export interface AdminOverviewResponse {
  storageDriver: "postgresql" | "json";
  stats: {
    totalProducts: number;
    lowStockProducts: number;
    totalOrders: number;
    pendingOrders: number;
    paidOrders: number;
    totalRevenueVnd: number;
    pendingReviews?: number;
    approvedReviews?: number;
    totalCustomers?: number;
    activeVouchers?: number;
    pendingBookings?: number;
    totalBookings?: number;
    openWarrantyClaims?: number;
  };
  recentNotifications: Array<{
    channel: string;
    event: string;
    orderCode: string;
    message: string;
    sentAt: string;
    delivered: boolean;
  }>;
  recentInventoryLogs: Array<{
    id: string;
    productId: string;
    sku: string;
    deltaQty: number;
    previousQty: number;
    newQty: number;
    reason: string;
    actor: string;
    createdAt: string;
  }>;
}

export type DrivingProfile = "city" | "mountain_rain" | "highway" | "showcar";
export type AiProviderId =
  | "gemini"
  | "openai-compatible"
  | "ollama"
  | "yokocho-local-ai";
export type AiModePreference = "auto" | "gemini" | "openai" | "ollama" | "local";

export interface AiAdviceResponse {
  provider: AiProviderId;
  model: string;
  replyVi: string;
  detectedVehicle?: string;
  detectedSocket?: string;
  recommendedKelvin: string;
  recommendedBeamMode: "3000k" | "4300k" | "6000k" | "combo";
  recommendedProducts: AutoPartProduct[];
  bundleDiscountPct: number;
  bundleTotalVnd: number;
  tipVi: string;
  fallbackReason?: string;
}

export interface AiAdminDraftResponse {
  provider: AiProviderId;
  model?: string;
  skuSuggestion: string;
  nameJp: string;
  kanjiMark: string;
  oemRef: string;
  badgeText: string;
  compatibleVehicles: string[];
  summaryVi: string;
  highlights: string[];
  specs: TechnicalSpec;
}

export interface AiEngineStatus {
  modePreference: AiModePreference;
  activeProvider: AiProviderId;
  activeModel: string;
  realAiReady: boolean;
  visionCapable: boolean;
  geminiConfigured: boolean;
  openaiConfigured: boolean;
  ollamaOnline: boolean;
  ollamaModels: string[];
  lastError?: string;
}

export interface AdminAiConfigResponse extends AiEngineStatus {
  geminiKeyPreview: string;
  geminiModel: string;
  openaiKeyPreview: string;
  openaiBaseUrl: string;
  openaiModel: string;
  ollamaBaseUrl: string;
  ollamaModel: string;
  ollamaVisionModel: string;
}

export type ReviewStatus = "pending" | "approved" | "rejected";
export type BeamModeChoice = "3000k" | "4300k" | "6000k" | "combo";

export interface ProductReviewRecord {
  id: string;
  productId: string;
  customerId?: string;
  customerName: string;
  vehicleInfo: string;
  rating: number;
  title: string;
  comment: string;
  beamMode?: BeamModeChoice;
  photoUrl?: string;
  verifiedPurchase: boolean;
  orderCode?: string;
  status: ReviewStatus;
  adminNote?: string;
  createdAt: string;
}

export interface ReviewsFeedResponse {
  items: ProductReviewRecord[];
  total: number;
  averageRating: number;
  verifiedCount: number;
}

export interface AdminReviewsResponse {
  items: ProductReviewRecord[];
  counts: {
    all: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

export type VoucherDiscountType = "percent" | "fixed";

export interface VoucherRecord {
  id: string;
  code: string;
  title: string;
  descriptionVi: string;
  discountType: VoucherDiscountType;
  discountValue: number;
  minOrderVnd: number;
  maxDiscountVnd?: number;
  usageLimit?: number;
  usedCount: number;
  active: boolean;
  expiresAt?: string;
  createdAt: string;
}

export type GarageBranchId = "hcm_q7" | "hcm_binhthanh" | "hn_caugiay";

export type InstallationServiceType =
  | "bi_led_retrofit"
  | "bi_fog_install"
  | "tail_light_plug"
  | "combo_full_night"
  | "beam_alignment";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_bay"
  | "completed"
  | "cancelled";

export interface InstallationBookingRecord {
  id: string;
  bookingCode: string;
  customerId?: string;
  orderCode?: string;
  customerName: string;
  phone: string;
  vehicleInfo: string;
  garageBranch: GarageBranchId;
  serviceType: InstallationServiceType;
  bookingDate: string;
  timeSlot: string;
  note?: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookingSlotAvailability {
  timeSlot: string;
  bookedCount: number;
  remainingBays: number;
  available: boolean;
}

export interface AdminBookingsResponse {
  items: InstallationBookingRecord[];
  counts: {
    all: number;
    pending: number;
    confirmed: number;
    in_bay: number;
    completed: number;
    cancelled: number;
  };
}

export interface AdminAnalyticsResponse {
  summary: {
    totalRevenueVnd: number;
    paidRevenueVnd: number;
    unpaidRevenueVnd: number;
    avgOrderValueVnd: number;
    totalDiscountGivenVnd: number;
    voucherOrdersCount: number;
    conversionPaidPct: number;
    totalUnitsSold: number;
    totalOrders: number;
    totalCustomers: number;
    totalBookings: number;
    activeVouchers: number;
  };
  revenueByDate: Array<{
    date: string;
    revenueVnd: number;
    paidVnd: number;
    ordersCount: number;
  }>;
  topProducts: Array<{
    productId: string;
    sku: string;
    nameVi: string;
    category: PartCategory;
    unitsSold: number;
    revenueVnd: number;
    stockQty: number;
  }>;
  revenueByCategory: Array<{
    category: PartCategory;
    label: string;
    revenueVnd: number;
    unitsSold: number;
    sharePct: number;
  }>;
  bookingsByBranch: Array<{
    branch: GarageBranchId;
    label: string;
    total: number;
    pending: number;
    confirmedOrDone: number;
  }>;
  orderStatusBreakdown: Array<{
    status: OrderRecord["status"];
    count: number;
  }>;
}

export type BuildSlotKey = "headlight" | "fog" | "rear" | "night_jdm";

export interface BuildSlotSelection {
  productId: string;
  selectedKelvin?: string;
}

export type BuildSlotMap = Partial<Record<BuildSlotKey, BuildSlotSelection>>;

export interface SavedBuildRecord {
  id: string;
  shareCode: string;
  customerId?: string;
  title: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: string;
  drivingStyle: string;
  slots: BuildSlotMap;
  subtotalVnd: number;
  discountPct: number;
  totalVnd: number;
  totalWatts: number;
  totalLumens: number;
  viewCount: number;
  createdAt: string;
}

export interface BuildEvaluationResult {
  equippedCount: number;
  subtotalVnd: number;
  discountPct: number;
  discountVnd: number;
  totalVnd: number;
  totalWatts: number;
  totalLumens: number;
  electricalLoadPct: number;
  freeInstallation: boolean;
  compatibilityStatus: "perfect" | "needs_bracket";
  recommendedSockets: string[];
  warnings: string[];
  slots: Array<{
    slot: BuildSlotKey;
    product: AutoPartProduct;
    selectedKelvin?: string;
    compatible: boolean;
    fitNoteVi: string;
    watts: number;
    lumens: number;
  }>;
}

export type WarrantyIssueType =
  | "led_dim_dead"
  | "condensation_ip68"
  | "fan_noise"
  | "canbus_error"
  | "beam_realign";

export type WarrantyClaimStatus =
  | "received"
  | "inspecting"
  | "replacing"
  | "resolved"
  | "rejected";

export interface WarrantyClaimRecord {
  id: string;
  claimCode: string;
  orderCode: string;
  productId: string;
  productNameVi: string;
  customerId?: string;
  customerName: string;
  phone: string;
  vehicleInfo: string;
  issueType: WarrantyIssueType;
  description: string;
  photoUrl?: string;
  preferredBranch?: GarageBranchId;
  status: WarrantyClaimStatus;
  adminResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WarrantyItemStatus extends OrderItemRecord {
  warrantyMonths: number;
  expiresAt: string;
  daysRemaining: number;
  warrantyActive: boolean;
  warrantyProgressPct: number;
}

export interface WarrantyLookupResponse {
  query: string;
  orders: Array<{
    order: OrderRecord;
    items: WarrantyItemStatus[];
  }>;
  claims: WarrantyClaimRecord[];
}

export interface AdminWarrantyClaimsResponse {
  items: WarrantyClaimRecord[];
  counts: {
    all: number;
    received: number;
    inspecting: number;
    replacing: number;
    resolved: number;
    rejected: number;
  };
}

export type LoyaltyTierId = "tan_binh" | "tho_dem" | "hac_dao";

export interface CustomerLoyaltySummary {
  tierId: LoyaltyTierId;
  tierNameVi: string;
  tierJp: string;
  totalSpentVnd: number;
  earnedPoints: number;
  redeemedPoints: number;
  availablePoints: number;
  nextTierNameVi?: string;
  nextTierTargetVnd?: number;
  progressToNextPct: number;
  perks: string[];
}

export interface LoyaltyRewardPack {
  id: string;
  pointsCost: number;
  discountVnd: number;
  minOrderVnd: number;
  prefix: string;
  title: string;
}

export type RestockAlertStatus = "waiting" | "notified";

export interface RestockAlertRecord {
  id: string;
  productId: string;
  productNameVi: string;
  customerId?: string;
  customerName: string;
  contact: string;
  note?: string;
  status: RestockAlertStatus;
  createdAt: string;
}

export interface AdminRestockAlertsResponse {
  items: RestockAlertRecord[];
  counts: {
    all: number;
    waiting: number;
    notified: number;
  };
}
