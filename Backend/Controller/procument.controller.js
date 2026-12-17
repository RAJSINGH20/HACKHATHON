// Controller/procument.controller.js

import Booking from "../models/Booking.js";
import Procurement from "../models/procument.model.js";
import { predictCropPrice } from "../Services/pricePrediction.service.js";

// ======================================================
// SLOT CONFIGURATION
// ======================================================

const SLOT_MINUTES = 30;

const getFixedRatePerKg = (crop) =>
  predictCropPrice(crop, new Date().getFullYear())?.predicted_price_per_kg;

const SHIFTS = [
  {
    startHour: 10,
    startMinute: 0,
    endHour: 14,
    endMinute: 0,
  },
  {
    startHour: 16,
    startMinute: 0,
    endHour: 20,
    endMinute: 0,
  },
];

// ======================================================
// BUILD DAILY SLOTS
// ======================================================

const buildDaySlots = (date) => {
  const slots = [];

  for (const shift of SHIFTS) {
    const current = new Date(date);

    current.setHours(
      shift.startHour,
      shift.startMinute,
      0,
      0
    );

    const end = new Date(date);

    end.setHours(
      shift.endHour,
      shift.endMinute,
      0,
      0
    );

    while (current < end) {
      const start = new Date(current);

      const finish = new Date(
        current.getTime() +
          SLOT_MINUTES * 60 * 1000
      );

      slots.push({
        start,
        end: finish,
      });

      current.setTime(finish.getTime());
    }
  }

  return slots;
};

// ======================================================
// FIND NEXT AVAILABLE SLOT
// ======================================================

const findAvailableSlot = (
  procurementCenter,
  fromDate = new Date()
) => {
  for (let day = 0; day < 30; day++) {
    const date = new Date(fromDate);

    date.setDate(
      date.getDate() + day
    );

    const slots = buildDaySlots(date);

    for (const slot of slots) {
      const count =
        procurementCenter.bookings.filter(
          (booking) => {
            if (!booking.slotStart) {
              return false;
            }

            return (
              new Date(
                booking.slotStart
              ).getTime() ===
              slot.start.getTime()
            );
          }
        ).length;

      if (
        count <
        procurementCenter.capacityPerSlot
      ) {
        return slot;
      }
    }
  }

  return null;
};

const getExistingProcurementBookings = async () => {
  const centres = await Procurement.find({
    "bookings.0": { $exists: true },
  }).lean();
  const bookingIds = [
    ...new Set(
      centres
        .flatMap((centre) =>
          centre.bookings.map((booking) => booking.bookingId?.toString())
        )
        .filter(Boolean)
    ),
  ];
  const existingBookings = await Booking.find({
    _id: { $in: bookingIds },
  }).select("_id").lean();
  const existingBookingIds = new Set(
    existingBookings.map((booking) => booking._id.toString())
  );
  const seenBookingIds = new Set();
  const records = [];

  for (const centre of centres) {
    for (const booking of centre.bookings) {
      const bookingId = booking.bookingId?.toString();
      if (
        !bookingId ||
        !existingBookingIds.has(bookingId) ||
        seenBookingIds.has(bookingId)
      ) {
        continue;
      }

      seenBookingIds.add(bookingId);
      records.push({ centre, booking });
    }
  }

  return records;
};

// ======================================================
// 1. CREATE PROCUREMENT RECORD
// Called AFTER farmer creates booking
// POST /api/procurement/assign/:bookingId
// ======================================================

export const assignProcurementSlot =
  async (req, res) => {
    try {
      const { bookingId } = req.params;

      // ------------------------------------------
      // Find booking
      // ------------------------------------------

      const booking =
        await Booking.findById(
          bookingId
        );

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found",
        });
      }

      // ------------------------------------------
      // Check if already assigned
      // ------------------------------------------

      const existing =
        await Procurement.findOne({
          "bookings.bookingId":
            booking._id,
        });

      if (existing) {
        const existingBooking =
          existing.bookings.find(
            (item) =>
              item.bookingId.toString() ===
              booking._id.toString()
          );

        return res.status(200).json({
          success: true,
          message:
            "Booking already assigned",
          procurementCenter: {
            id: existing._id,
            officeName:
              existing.officeName,
            address:
              existing.address,
            contactPhone:
              existing.contactPhone,
          },
          slot: {
            start:
              existingBooking?.slotStart,
            end:
              existingBooking?.slotEnd,
          },
        });
      }

      // ------------------------------------------
      // Find active centres accepting this crop
      // ------------------------------------------

      const centres =
        await Procurement.find({
          isActive: true,
          productsAccepted:
            booking.product,
        }).sort({
          createdAt: 1,
        });

      if (!centres.length) {
        return res.status(404).json({
          success: false,
          message:
            "No procurement centre available for this product",
        });
      }

      // ------------------------------------------
      // Find centre + slot
      // ------------------------------------------

      let selectedCentre = null;
      let selectedSlot = null;

      for (const centre of centres) {
        const slot =
          findAvailableSlot(
            centre
          );

        if (slot) {
          selectedCentre = centre;
          selectedSlot = slot;
          break;
        }
      }

      if (
        !selectedCentre ||
        !selectedSlot
      ) {
        return res.status(409).json({
          success: false,
          message:
            "No procurement slot available",
        });
      }

      // ------------------------------------------
      // Add booking to Procurement document
      // ------------------------------------------

      selectedCentre.bookings.push({
        bookingId:
          booking._id,

        farmerId:
          booking.farmerId || null,

        farmerName:
          `${booking.firstName} ${booking.lastName}`,

        farmerPhone:
          booking.phone,

        product:
          booking.product,

        offeredQuantity:
          Number(booking.weight),

        verifiedQuantity:
          0,

        qualityGrade:
          null,

        ratePerKg:
          0,

        procurementAmount:
          0,

        decision:
          "Pending",

        rejectionReason:
          "",

        paymentStatus:
          "Pending",

        slotStart:
          selectedSlot.start,

        slotEnd:
          selectedSlot.end,
      });

      await selectedCentre.save();

      // ------------------------------------------
      // Update original booking
      // ------------------------------------------

      booking.assignedSlotStart =
        selectedSlot.start;

      booking.assignedSlotEnd =
        selectedSlot.end;

      booking.status =
        "Confirmed";

      await booking.save();

      return res.status(201).json({
        success: true,
        message:
          "Procurement centre and slot assigned successfully",

        booking: {
          id: booking._id,
          farmer:
            `${booking.firstName} ${booking.lastName}`,
          product:
            booking.product,
          weight:
            booking.weight,
          status:
            booking.status,
        },

        procurementCenter: {
          id:
            selectedCentre._id,
          officeName:
            selectedCentre.officeName,
          address:
            selectedCentre.address,
          contactPhone:
            selectedCentre.contactPhone,
        },

        slot: {
          start:
            selectedSlot.start,
          end:
            selectedSlot.end,
        },
      });
    } catch (error) {
      console.error(
        "ASSIGN PROCUREMENT SLOT ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to assign procurement slot",
        error:
          error.message,
      });
    }
  };

// ======================================================
// 2. GET ALL PROCUREMENT BOOKINGS
// GET /api/procurement/bookings
// ======================================================

export const getProcurementBookings =
  async (req, res) => {
    try {
      const bookings = [];

      for (const { centre, booking } of await getExistingProcurementBookings()) {
        bookings.push({
          procurementId: centre._id,
          procurementCenter: centre.officeName,
          address: centre.address,
          contactPhone: centre.contactPhone,
          bookingId: booking.bookingId,
          farmerId: booking.farmerId,
          farmerName: booking.farmerName,
          farmerPhone: booking.farmerPhone,
          product: booking.product,
          offeredQuantity: booking.offeredQuantity,
          verifiedQuantity: booking.verifiedQuantity,
          qualityGrade: booking.qualityGrade,
          ratePerKg: booking.ratePerKg,
          procurementAmount: booking.procurementAmount,
          decision: booking.decision,
          rejectionReason: booking.rejectionReason,
          paymentStatus: booking.paymentStatus,
          slotStart: booking.slotStart,
          slotEnd: booking.slotEnd,
          checkedAt: booking.checkedAt,
          createdAt: booking.createdAt,
        });
      }

      bookings.sort(
        (a, b) =>
          new Date(a.slotStart) -
          new Date(b.slotStart)
      );

      return res.status(200).json({
        success: true,
        count:
          bookings.length,
        bookings,
      });
    } catch (error) {
      console.error(
        "GET PROCUREMENT BOOKINGS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch procurement bookings",
      });
    }
  };

// ======================================================
// GET SINGLE PROCUREMENT BOOKING
// GET /api/procurement/bookings/:bookingId
// ======================================================

export const getProcurementBooking =
  async (req, res) => {
    try {
      const { bookingId } = req.params;

      const centre =
        await Procurement.findOne({
          "bookings.bookingId": bookingId,
        }).lean();

      if (!centre) {
        return res.status(404).json({
          success: false,
          message:
            "Procurement booking not found",
        });
      }

      const booking =
        centre.bookings.find(
          (item) =>
            item.bookingId.toString() ===
            bookingId.toString()
        );

      if (!booking) {
        return res.status(404).json({
          success: false,
          message:
            "Booking not found in procurement centre",
        });
      }

      return res.status(200).json({
        success: true,
        booking: {
          procurementId:
            centre._id,
          procurementCenter:
            centre.officeName,
          address:
            centre.address,
          contactPhone:
            centre.contactPhone,
          bookingId:
            booking.bookingId,
          farmerId:
            booking.farmerId,
          farmerName:
            booking.farmerName,
          farmerPhone:
            booking.farmerPhone,
          product:
            booking.product,
          offeredQuantity:
            booking.offeredQuantity,
          verifiedQuantity:
            booking.verifiedQuantity,
          qualityGrade:
            booking.qualityGrade,
          ratePerKg:
            booking.ratePerKg,
          procurementAmount:
            booking.procurementAmount,
          decision:
            booking.decision,
          rejectionReason:
            booking.rejectionReason,
          paymentStatus:
            booking.paymentStatus,
          slotStart:
            booking.slotStart,
          slotEnd:
            booking.slotEnd,
          checkedAt:
            booking.checkedAt,
          createdAt:
            booking.createdAt,
        },
      });
    } catch (error) {
      console.error(
        "GET PROCUREMENT BOOKING ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch procurement booking",
        error:
          error.message,
      });
    }
  };

// ======================================================
// 3. CHECK QUALITY + QUANTITY
// POST /api/procurement/bookings/:bookingId/check
// ======================================================

export const checkProcurement =
  async (req, res) => {
    try {
      const {
        verifiedQuantity,
        qualityGrade,
      } = req.body;

      const quantity =
        Number(verifiedQuantity);

      // ------------------------------------------
      // Find Procurement document
      // ------------------------------------------

      const centre =
        await Procurement.findOne({
          "bookings.bookingId":
            req.params.bookingId,
        });

      if (!centre) {
        return res.status(404).json({
          success: false,
          message:
            "Procurement booking not found",
        });
      }

      // ------------------------------------------
      // Find embedded booking
      // ------------------------------------------

      const procurementBooking =
        centre.bookings.find(
          (item) =>
            item.bookingId.toString() ===
            req.params.bookingId
        );

      if (!procurementBooking) {
        return res.status(404).json({
          success: false,
          message:
            "Booking record not found",
        });
      }

      if (procurementBooking.decision === "Accepted") {
        return res.status(409).json({
          success: false,
          message: "This purchase is already completed and cannot be changed.",
        });
      }

      const rate = getFixedRatePerKg(procurementBooking.product);
      if (!Number.isFinite(rate) || rate <= 0) {
        return res.status(503).json({
          success: false,
          message: "Fixed crop price is unavailable. Please try again later.",
        });
      }

      // ------------------------------------------
      // Validate quantity
      // ------------------------------------------

      if (
        !Number.isFinite(quantity) ||
        quantity < 0 ||
        quantity >
          procurementBooking.offeredQuantity
      ) {
        return res.status(400).json({
          success: false,
          message:
            `Verified quantity must be between 0 and ${procurementBooking.offeredQuantity} kg`,
        });
      }

      // ------------------------------------------
      // Validate quality
      // ------------------------------------------

      if (
        !["A", "B", "C"].includes(
          qualityGrade
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Quality grade must be A, B or C",
        });
      }

      // ------------------------------------------
      // Calculate amount
      // ------------------------------------------

      const amount =
        quantity * rate;

      // ------------------------------------------
      // Update Procurement DB
      // ------------------------------------------

      procurementBooking.verifiedQuantity =
        quantity;

      procurementBooking.qualityGrade =
        qualityGrade;

      procurementBooking.ratePerKg =
        rate;

      procurementBooking.procurementAmount =
        amount;

      procurementBooking.checkedAt =
        new Date();

      await centre.save();

      // ------------------------------------------
      // Update original Booking
      // ------------------------------------------

      await Booking.findByIdAndUpdate(
        req.params.bookingId,
        {
          verifiedQuantity:
            quantity,

          qualityGrade:
            qualityGrade,

          ratePerKg:
            rate,

          procurementAmount:
            amount,

          checkedAt:
            new Date(),
        }
      );

      return res.status(200).json({
        success: true,

        message:
          "Quality and quantity check saved",

        procurement: {
          bookingId:
            procurementBooking.bookingId,

          farmerName:
            procurementBooking.farmerName,

          product:
            procurementBooking.product,

          offeredQuantity:
            procurementBooking.offeredQuantity,

          verifiedQuantity:
            procurementBooking.verifiedQuantity,

          qualityGrade:
            procurementBooking.qualityGrade,

          ratePerKg:
            procurementBooking.ratePerKg,

          procurementAmount:
            procurementBooking.procurementAmount,
        },
      });
    } catch (error) {
      console.error(
        "CHECK PROCUREMENT ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to save procurement check",
        error:
          error.message,
      });
    }
  };

// ======================================================
// 4. ACCEPT PROCUREMENT
// PATCH /api/procurement/bookings/:bookingId/accept
// ======================================================

export const acceptProcurement =
  async (req, res) => {
    try {
      const {
        verifiedQuantity,
        qualityGrade,
      } = req.body || {};

      const centre =
        await Procurement.findOne({
          "bookings.bookingId":
            req.params.bookingId,
        });

      if (!centre) {
        return res.status(404).json({
          success: false,
          message:
            "Procurement booking not found",
        });
      }

      const procurementBooking =
        centre.bookings.find(
          (item) =>
            item.bookingId.toString() ===
            req.params.bookingId
        );

      if (!procurementBooking) {
        return res.status(404).json({
          success: false,
          message:
            "Booking record not found",
        });
      }

      if (procurementBooking.decision === "Accepted") {
        return res.status(409).json({
          success: false,
          message: "This purchase has already been accepted.",
        });
      }

      const fixedRate = getFixedRatePerKg(procurementBooking.product);
      if (!Number.isFinite(fixedRate) || fixedRate <= 0) {
        return res.status(503).json({
          success: false,
          message: "Fixed crop price is unavailable. Please try again later.",
        });
      }

      // Update from req.body if supplied
      if (verifiedQuantity !== undefined && Number(verifiedQuantity) > 0) {
        procurementBooking.verifiedQuantity = Number(verifiedQuantity);
      }

      if (qualityGrade) {
        procurementBooking.qualityGrade = qualityGrade;
      }

      procurementBooking.ratePerKg = fixedRate;

      // ------------------------------------------
      // Must check quantity first
      // ------------------------------------------

      if (
        !procurementBooking.verifiedQuantity ||
        procurementBooking.verifiedQuantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Verify quantity before accepting",
        });
      }

      // ------------------------------------------
      // Grade C cannot be accepted
      // ------------------------------------------

      if (
        !["A", "B"].includes(
          procurementBooking.qualityGrade
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Only Grade A or Grade B can be accepted",
        });
      }

      // ------------------------------------------
      // Rate required
      // ------------------------------------------

      if (
        !procurementBooking.ratePerKg ||
        procurementBooking.ratePerKg <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Rate per kg is required",
        });
      }

      // ------------------------------------------
      // Calculate final amount
      // ------------------------------------------

      procurementBooking.procurementAmount =
        procurementBooking.verifiedQuantity *
        procurementBooking.ratePerKg;

      procurementBooking.decision =
        "Accepted";

      procurementBooking.paymentStatus =
        "Paid";

      procurementBooking.checkedAt =
        new Date();

      procurementBooking.rejectionReason =
        "";

      await centre.save();

      // ------------------------------------------
      // Update Booking model
      // ------------------------------------------

      await Booking.findByIdAndUpdate(
        req.params.bookingId,
        {
          verifiedQuantity:
            procurementBooking.verifiedQuantity,

          qualityGrade:
            procurementBooking.qualityGrade,

          ratePerKg:
            procurementBooking.ratePerKg,

          procurementAmount:
            procurementBooking.procurementAmount,

          procurementDecision:
            "Accepted",

          paymentStatus:
            "Paid",

          rejectionReason:
            "",

          checkedAt:
            new Date(),
        },
        {
          new: true,
        }
      );

      return res.status(200).json({
        success: true,

        message:
          "Procurement accepted successfully",

        procurement: {
          bookingId:
            procurementBooking.bookingId,

          farmerName:
            procurementBooking.farmerName,

          product:
            procurementBooking.product,

          verifiedQuantity:
            procurementBooking.verifiedQuantity,

          qualityGrade:
            procurementBooking.qualityGrade,

          ratePerKg:
            procurementBooking.ratePerKg,

          procurementAmount:
            procurementBooking.procurementAmount,

          decision:
            procurementBooking.decision,

          paymentStatus:
            procurementBooking.paymentStatus,
        },
      });
    } catch (error) {
      console.error(
        "ACCEPT PROCUREMENT ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to accept procurement",
        error:
          error.message,
      });
    }
  };

// ======================================================
// 5. REJECT PROCUREMENT
// PATCH /api/procurement/bookings/:bookingId/reject
// ======================================================

export const rejectProcurement =
  async (req, res) => {
    try {
      const {
        qualityGrade,
        rejectionReason,
      } = req.body;

      const centre =
        await Procurement.findOne({
          "bookings.bookingId":
            req.params.bookingId,
        });

      if (!centre) {
        return res.status(404).json({
          success: false,
          message:
            "Procurement booking not found",
        });
      }

      const procurementBooking =
        centre.bookings.find(
          (item) =>
            item.bookingId.toString() ===
            req.params.bookingId
        );

      if (!procurementBooking) {
        return res.status(404).json({
          success: false,
          message:
            "Booking record not found",
        });
      }

      if (procurementBooking.decision === "Accepted") {
        return res.status(409).json({
          success: false,
          message: "This purchase is already completed and cannot be changed.",
        });
      }

      procurementBooking.decision =
        "Rejected";

      procurementBooking.verifiedQuantity =
        0;

      procurementBooking.procurementAmount =
        0;

      procurementBooking.qualityGrade =
        qualityGrade || "C";

      procurementBooking.ratePerKg =
        0;

      procurementBooking.rejectionReason =
        rejectionReason ||
        "Lot rejected after quality/quantity verification";

      procurementBooking.paymentStatus =
        "Pending";

      procurementBooking.checkedAt =
        new Date();

      await centre.save();

      // ------------------------------------------
      // Update Booking model
      // ------------------------------------------

      await Booking.findByIdAndUpdate(
        req.params.bookingId,
        {
          verifiedQuantity:
            0,

          qualityGrade:
            procurementBooking.qualityGrade,

          ratePerKg:
            0,

          procurementAmount:
            0,

          procurementDecision:
            "Rejected",

          paymentStatus:
            "Pending",

          rejectionReason:
            procurementBooking.rejectionReason,

          checkedAt:
            new Date(),
        }
      );

      return res.status(200).json({
        success: true,

        message:
          "Procurement rejected successfully",

        procurement: {
          bookingId:
            procurementBooking.bookingId,

          farmerName:
            procurementBooking.farmerName,

          product:
            procurementBooking.product,

          decision:
            procurementBooking.decision,

          qualityGrade:
            procurementBooking.qualityGrade,

          verifiedQuantity:
            procurementBooking.verifiedQuantity,

          procurementAmount:
            procurementBooking.procurementAmount,

          rejectionReason:
            procurementBooking.rejectionReason,
        },
      });
    } catch (error) {
      console.error(
        "REJECT PROCUREMENT ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to reject procurement",
        error:
          error.message,
      });
    }
  };

// ======================================================
// 6. GET PROCUREMENT DASHBOARD
// GET /api/procurement/dashboard
// ======================================================

export const getProcurementDashboard =
  async (req, res) => {
    try {
      const records = await getExistingProcurementBookings();
      const dashboard = records.reduce(
        (totals, { booking }) => {
          totals.totalSlots += 1;

          if (booking.decision === "Pending") {
            totals.pendingChecks += 1;
          } else if (booking.decision === "Accepted") {
            totals.acceptedSlots += 1;
            totals.acceptedQuantity += Number(booking.verifiedQuantity || 0);
            totals.procurementAmount += Number(booking.procurementAmount || 0);

            if (booking.paymentStatus === "Paid") {
              totals.paidAmount += Number(booking.procurementAmount || 0);
            }
          } else if (booking.decision === "Rejected") {
            totals.rejectedSlots += 1;
          }

          return totals;
        },
        {
          totalSlots: 0,
          pendingChecks: 0,
          acceptedSlots: 0,
          rejectedSlots: 0,
          acceptedQuantity: 0,
          procurementAmount: 0,
          paidAmount: 0,
        }
      );

      return res.status(200).json({
        success: true,
        dashboard,
      });
    } catch (error) {
      console.error(
        "GET PROCUREMENT DASHBOARD ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch dashboard data",
      });
    }
  };

// ======================================================
// 7. GET PROCUREMENT STATS (Centre counts + KMS)
// GET /api/procurement/stats
// ======================================================

export const getProcurementStats =
  async (req, res) => {
    try {
      // ------------------------------------------------
      // Import Farmer model dynamically to avoid circular
      // ------------------------------------------------
      const { Farmer } = await import("../models/farmer.model.js");

      // ------------------------------------------------
      // Centre type counts
      // ------------------------------------------------
      const centreTypeCounts = await Procurement.aggregate([
        {
          $group: {
            _id: { $ifNull: ["$centreType", "Centralized"] },
            count: { $sum: 1 },
          },
        },
      ]);

      const centreTypeMap = {
        Centralized: 0,
        Mobile: 0,
        "FPO/FPC": 0,
        SHG: 0,
        Society: 0,
      };

      for (const item of centreTypeCounts) {
        if (centreTypeMap[item._id] !== undefined) {
          centreTypeMap[item._id] = item.count;
        }
      }

      // ------------------------------------------------
      // Registered farmers
      // ------------------------------------------------
      const registeredFarmers = await Farmer.countDocuments();

      const acceptedBookings = (await getExistingProcurementBookings())
        .map(({ booking }) => booking)
        .filter((booking) => booking.decision === "Accepted");
      const beneficiaryKeys = new Set(
        acceptedBookings
          .map((booking) =>
            booking.farmerId?.toString() || booking.farmerPhone?.trim()
          )
          .filter(Boolean)
      );
      const kms = acceptedBookings.reduce(
        (totals, booking) => {
          totals.procuredQuantity += Number(booking.verifiedQuantity || 0);
          totals.totalValue += Number(booking.procurementAmount || 0);
          return totals;
        },
        {
          procuredQuantity: 0,
          totalValue: 0,
        }
      );

      // Procurement quantities are stored in kg; KMS cards display metric tonnes.
      const procuredQuantityMT = kms.procuredQuantity / 1000;
      const dispatchToRiceMillMT = procuredQuantityMT * 0.9;

      return res.status(200).json({
        success: true,
        centreDetails: {
          centralized: centreTypeMap["Centralized"],
          mobile: centreTypeMap["Mobile"],
          fpofpc: centreTypeMap["FPO/FPC"],
          shg: centreTypeMap["SHG"],
          society: centreTypeMap["Society"],
        },
        kms: {
          registeredFarmers,
          procuredQuantity: procuredQuantityMT,
          totalValue: kms.totalValue,
          dispatchToRiceMill: dispatchToRiceMillMT,
          farmersBenefitted: beneficiaryKeys.size,
        },
      });
    } catch (error) {
      console.error("GET PROCUREMENT STATS ERROR:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch procurement stats",
        error: error.message,
      });
    }
  };