export const downloadPurchaseReceipt = async (booking) => {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;
  const valueX = 77;
  let y = 62;

  const bookingId = booking.id || booking.bookingId;
  const purchaseDate = booking.checkedAt || booking.date || booking.createdAt;
  const farmerName =
    booking.name || booking.farmerName || booking.userName || "Farmer";
  const farmerPhone = booking.phone || booking.farmerPhone || booking.mobile;
  const procurementCenter =
    booking.procurementCenter || "Government procurement centre";

  pdf.setFillColor(12, 82, 45);
  pdf.rect(0, 0, pageWidth, 43, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text("FASAL SETU", pageWidth / 2, 15, { align: "center" });
  pdf.setFontSize(19);
  pdf.text("Farmer Purchase Receipt", pageWidth / 2, 26, {
    align: "center",
  });
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text("Government procurement purchase confirmation", pageWidth / 2, 34, {
    align: "center",
  });

  const addRow = (label, value) => {
    const lines = pdf.splitTextToSize(String(value || "-"), 110);
    pdf.setTextColor(90, 100, 92);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text(label, margin, y);
    pdf.setTextColor(35, 45, 38);
    pdf.setFont("helvetica", "bold");
    pdf.text(lines, valueX, y);
    y += Math.max(8, lines.length * 5) + 3;
    pdf.setDrawColor(225, 231, 226);
    pdf.line(margin, y - 2, pageWidth - margin, y - 2);
  };

  addRow("Receipt / booking ID", bookingId);
  addRow(
    "Purchase date",
    purchaseDate
      ? new Date(purchaseDate).toLocaleString("en-IN")
      : "-"
  );
  addRow("Farmer", farmerName);
  addRow("Mobile", farmerPhone);
  addRow("Crop", booking.product);
  addRow(
    "Verified quantity",
    `${Number(booking.verifiedQuantity || 0).toLocaleString("en-IN")} kg`
  );
  addRow("Quality grade", `Grade ${booking.qualityGrade || "-"}`);
  addRow(
    "Fixed price",
    `INR ${Number(booking.ratePerKg || 0).toLocaleString("en-IN")} per kg`
  );
  addRow("Payment status", booking.paymentStatus);
  addRow("Procurement centre", procurementCenter);

  y += 6;
  pdf.setFillColor(236, 253, 243);
  pdf.setDrawColor(187, 247, 208);
  pdf.roundedRect(margin, y, pageWidth - margin * 2, 25, 3, 3, "FD");
  pdf.setTextColor(20, 83, 45);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text("Total purchase amount", margin + 6, y + 10);
  pdf.setFontSize(16);
  pdf.text(
    `INR ${Number(booking.procurementAmount || 0).toLocaleString("en-IN")}`,
    pageWidth - margin - 6,
    y + 16,
    { align: "right" }
  );

  pdf.setTextColor(100, 110, 102);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text(
    "Keep this receipt as proof of the completed procurement purchase.",
    pageWidth / 2,
    275,
    { align: "center" }
  );

  const safeId = String(bookingId || "purchase").replace(/[^a-zA-Z0-9_-]/g, "");
  pdf.save(`Fasal-Setu-Receipt-${safeId}.pdf`);
};
