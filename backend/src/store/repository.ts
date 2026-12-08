import type {
  AdminUserRecord,
  AutoPartProduct,
  BookingStatus,
  CustomerGarageVehicle,
  CustomerProfileRecord,
  GarageBranchId,
  InstallationBookingRecord,
  InventoryLogRecord,
  OrderRecord,
  ProductReviewRecord,
  RestockAlertRecord,
  RestockAlertStatus,
  ReviewStatus,
  SavedBuildRecord,
  VehicleBuildCombo,
  VehicleFitment,
  VoucherRecord,
  WarrantyClaimRecord,
  WarrantyClaimStatus,
} from "../types.ts";

export interface StoredAdminAccount extends AdminUserRecord {
  passwordHash: string;
}

export interface StoredCustomerAccount extends CustomerProfileRecord {
  passwordHash: string;
}

export function toPublicCustomer(account: StoredCustomerAccount): CustomerProfileRecord {
  const { passwordHash: _ignored, ...safe } = account;
  void _ignored;
  return safe;
}

export interface GarageRepository {
  readonly driverName: "postgresql" | "json";
  listFitments(): Promise<VehicleFitment[]>;
  listCombos(): Promise<VehicleBuildCombo[]>;
  listProducts(): Promise<AutoPartProduct[]>;
  findProductBySlugOrId(slugOrId: string): Promise<AutoPartProduct | null>;
  createProduct(product: AutoPartProduct, actor?: string): Promise<AutoPartProduct>;
  updateProduct(
    id: string,
    patch: Partial<AutoPartProduct>,
    actor?: string,
    reason?: string,
  ): Promise<AutoPartProduct | null>;
  deleteProduct(id: string): Promise<boolean>;
  listOrders(limit?: number): Promise<OrderRecord[]>;
  listOrdersByCustomer(customerId: string, phone?: string): Promise<OrderRecord[]>;
  findOrderByCode(orderCode: string): Promise<OrderRecord | null>;
  createOrder(order: OrderRecord): Promise<OrderRecord>;
  updateOrderStatus(
    orderCode: string,
    status: OrderRecord["status"],
  ): Promise<OrderRecord | null>;
  markOrderPaid(orderCode: string, paymentRef: string): Promise<OrderRecord | null>;
  findAdminByUsername(username: string): Promise<StoredAdminAccount | null>;
  upsertAdminUser(
    username: string,
    passwordHash: string,
    displayName: string,
    role?: string,
  ): Promise<AdminUserRecord>;
  countCustomers(): Promise<number>;
  findCustomerByIdentifier(identifier: string): Promise<StoredCustomerAccount | null>;
  findCustomerById(id: string): Promise<StoredCustomerAccount | null>;
  createCustomer(account: StoredCustomerAccount): Promise<CustomerProfileRecord>;
  updateCustomer(
    id: string,
    patch: {
      fullName?: string;
      phone?: string | null;
      email?: string | null;
      shippingAddress?: string | null;
      passwordHash?: string;
      garageVehicles?: CustomerGarageVehicle[];
      redeemedPoints?: number;
      wishlistIds?: string[];
    },
  ): Promise<CustomerProfileRecord | null>;
  listInventoryLogs(limit?: number): Promise<InventoryLogRecord[]>;
  listReviews(filter?: {
    productId?: string;
    status?: ReviewStatus | "all";
  }): Promise<ProductReviewRecord[]>;
  createReview(review: ProductReviewRecord): Promise<ProductReviewRecord>;
  updateReviewStatus(
    id: string,
    status: ReviewStatus,
    adminNote?: string,
  ): Promise<ProductReviewRecord | null>;
  deleteReview(id: string): Promise<boolean>;
  listVouchers(options?: { activeOnly?: boolean }): Promise<VoucherRecord[]>;
  findVoucherByCode(code: string): Promise<VoucherRecord | null>;
  createVoucher(voucher: VoucherRecord): Promise<VoucherRecord>;
  updateVoucher(
    id: string,
    patch: Partial<
      Pick<
        VoucherRecord,
        | "title"
        | "descriptionVi"
        | "discountType"
        | "discountValue"
        | "minOrderVnd"
        | "maxDiscountVnd"
        | "usageLimit"
        | "active"
        | "expiresAt"
      >
    >,
  ): Promise<VoucherRecord | null>;
  incrementVoucherUsage(code: string): Promise<void>;
  deleteVoucher(id: string): Promise<boolean>;
  listBookings(filter?: {
    date?: string;
    branch?: GarageBranchId;
    status?: BookingStatus | "all";
  }): Promise<InstallationBookingRecord[]>;
  listBookingsByCustomer(
    customerId: string,
    phone?: string,
  ): Promise<InstallationBookingRecord[]>;
  findBookingByCode(bookingCode: string): Promise<InstallationBookingRecord | null>;
  createBooking(booking: InstallationBookingRecord): Promise<InstallationBookingRecord>;
  updateBookingStatus(
    bookingCode: string,
    status: BookingStatus,
  ): Promise<InstallationBookingRecord | null>;
  listSavedBuilds(limit?: number): Promise<SavedBuildRecord[]>;
  findSavedBuildByCode(shareCode: string): Promise<SavedBuildRecord | null>;
  createSavedBuild(build: SavedBuildRecord): Promise<SavedBuildRecord>;
  incrementSavedBuildViews(shareCode: string): Promise<void>;
  listWarrantyClaims(filter?: {
    orderCode?: string;
    phone?: string;
    status?: WarrantyClaimStatus | "all";
  }): Promise<WarrantyClaimRecord[]>;
  findWarrantyClaimByCode(claimCode: string): Promise<WarrantyClaimRecord | null>;
  createWarrantyClaim(claim: WarrantyClaimRecord): Promise<WarrantyClaimRecord>;
  updateWarrantyClaim(
    claimCode: string,
    patch: { status?: WarrantyClaimStatus; adminResponse?: string },
  ): Promise<WarrantyClaimRecord | null>;
  listRestockAlerts(filter?: {
    productId?: string;
    status?: RestockAlertStatus | "all";
  }): Promise<RestockAlertRecord[]>;
  createRestockAlert(alert: RestockAlertRecord): Promise<RestockAlertRecord>;
  updateRestockAlertStatus(
    id: string,
    status: RestockAlertStatus,
  ): Promise<RestockAlertRecord | null>;
  close?(): Promise<void>;
}

