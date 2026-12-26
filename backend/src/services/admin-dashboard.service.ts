import {
  AppointmentModel,
  EnquiryModel,
  InventoryModel,
  PopUpEventModel,
  ProductModel,
  UserModel,
} from '@shyama/database';
import type { AdminDashboardStatsDto } from '@shyama/shared';

/**
 * Queries real-time operational statistics directly from MongoDB.
 */
export class AdminDashboardService {
  async getDashboardStats(): Promise<AdminDashboardStatsDto> {
    const now = new Date();

    const [
      totalAppointmentRequests,
      pendingAppointments,
      confirmedAppointments,
      upcomingAppointments,
      totalActiveProducts,
      lowStockProducts,
      totalCustomers,
      recentEnquiriesDocs,
      upcomingEventsDocs,
    ] = await Promise.all([
      AppointmentModel.countDocuments({}),
      AppointmentModel.countDocuments({ status: 'Pending' }),
      AppointmentModel.countDocuments({ status: 'Confirmed' }),
      AppointmentModel.countDocuments({
        status: { $in: ['Pending', 'Confirmed', 'Reschedule Requested'] },
        startAt: { $gte: now },
      }),
      ProductModel.countDocuments({ isPublished: true, isArchived: false }),
      InventoryModel.countDocuments({
        $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
      }),
      UserModel.countDocuments({ isActive: true }),
      EnquiryModel.find({}).sort({ createdAt: -1 }).limit(5).lean(),
      PopUpEventModel.find({ status: { $in: ['Upcoming', 'Live'] } })
        .sort({ startDate: 1 })
        .limit(5)
        .lean(),
    ]);

    return {
      totalAppointmentRequests,
      pendingAppointments,
      confirmedAppointments,
      upcomingAppointments,
      totalActiveProducts,
      lowStockProducts,
      totalCustomers,
      recentEnquiries: recentEnquiriesDocs.map((doc) => ({
        id: doc._id.toString(),
        referenceCode: doc.referenceCode,
        ...(doc.customerId ? { customerId: doc.customerId.toString() } : {}),
        ...(doc.customerName ? { customerName: doc.customerName } : {}),
        ...(doc.customerPhone ? { customerPhone: doc.customerPhone } : {}),
        productId: doc.productId.toString(),
        productName: doc.productName,
        sku: doc.sku,
        variantLabel: doc.variantLabel,
        priceInr: doc.priceInr,
        productUrl: doc.productUrl,
        status: doc.status,
        ...(doc.internalNotes ? { internalNotes: doc.internalNotes } : {}),
        createdAt: doc.createdAt.toISOString(),
      })),
      upcomingEvents: upcomingEventsDocs.map((evt) => ({
        id: evt._id.toString(),
        title: evt.title,
        slug: evt.slug,
        startDate: evt.startDate,
        endDate: evt.endDate,
        startTime: evt.startTime,
        endTime: evt.endTime,
        venue: evt.venue,
        address: evt.address,
        googleMapsUrl: evt.googleMapsUrl,
        images: [...evt.images],
        featuredCollections: [...evt.featuredCollections],
        status: evt.status,
        isPublished: evt.isPublished,
      })),
    };
  }
}
