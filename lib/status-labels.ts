export function formatCustomerPaymentStatus(status: string): string {
  switch (status) {
    case "COD_PENDING":
      return "Cash on Delivery (Pay on Handover)";
    case "PENDING_UPI_VERIFICATION":
      return "Awaiting UPI Verification";
    case "PAID":
      return "Payment Verified";
    case "PENDING":
      return "Payment Pending";
    case "FAILED":
      return "Payment Failed";
    case "REFUNDED":
      return "Refunded";
    default:
      return status;
  }
}

export function formatCustomerPaymentMethod(method: string): string {
  switch (method) {
    case "UPI_MANUAL":
    case "UPI":
      return "UPI";
    case "COD":
      return "Cash on Delivery";
    default:
      return method;
  }
}
