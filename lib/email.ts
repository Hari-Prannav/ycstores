import nodemailer from "nodemailer";
import { BRAND } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/config";
import type { OrderRecord } from "@/lib/orders-store";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://ycstores.in").replace(
    /\/+$/,
    ""
  );
}

function buildOrderEmailContent(order: OrderRecord) {
  const cleanPhone = order.phone.replace(/\D/g, "").slice(-10);
  const waLink = `https://wa.me/91${cleanPhone}`;
  const adminUrl = `${getSiteUrl()}/admin`;

  const itemsText = order.items
    .map(
      (i) =>
        `• ${i.productName} × ${i.quantity} — ₹${(i.unitPriceInr * i.quantity).toLocaleString("en-IN")}`
    )
    .join("\n");

  const itemsHtml = order.items
    .map(
      (i) =>
        `<li><strong>${escapeHtml(i.productName)}</strong> × ${i.quantity} — ₹${(i.unitPriceInr * i.quantity).toLocaleString("en-IN")}</li>`
    )
    .join("");

  const textBody = [
    `New Order Alert: ${order.orderNumber}`,
    `Customer: ${order.customerName}`,
    `Phone / WhatsApp: +91 ${cleanPhone} (${waLink})`,
    `Delivery Address: ${order.addressLine}, ${order.city}, ${order.state} - ${order.pincode}`,
    ``,
    `Ordered Items:`,
    itemsText,
    ``,
    `Subtotal: ₹${order.subtotalInr.toLocaleString("en-IN")}`,
    `Delivery Fee: ₹${order.shippingInr.toLocaleString("en-IN")}`,
    order.codFeeInr > 0
      ? `COD Fee: ₹${order.codFeeInr.toLocaleString("en-IN")}`
      : null,
    `Total Amount: ₹${order.totalInr.toLocaleString("en-IN")}`,
    `Payment Method: ${order.paymentMethod} (${order.paymentStatus})`,
    order.upiTransactionRef
      ? `UPI UTR Reference: ${order.upiTransactionRef}`
      : null,
    ``,
    `Manage Order in Admin: ${adminUrl}`,
    `Dispatch SLA: ${BRAND.dispatchLabel}`,
  ]
    .filter(Boolean)
    .join("\n");

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; color: #1c1c19; max-width: 600px; line-height: 1.5;">
      <h2 style="color: #94451f; margin-bottom: 4px;">New ${escapeHtml(STORE_CONFIG.STORE_NAME)} Order: ${escapeHtml(order.orderNumber)}</h2>
      <p style="margin-top: 0; color: #55433c;">Payment: <strong>${escapeHtml(order.paymentMethod)}</strong> (${escapeHtml(order.paymentStatus)})</p>
      <hr style="border: none; border-top: 1px solid #e5e2dd;" />
      <p>
        <strong>Customer:</strong> ${escapeHtml(order.customerName)}<br />
        <strong>Phone / WhatsApp:</strong> <a href="${waLink}" style="color: #94451f;">+91 ${escapeHtml(cleanPhone)} (Chat on WhatsApp)</a><br />
        <strong>Delivery Address:</strong> ${escapeHtml(order.addressLine)}, ${escapeHtml(order.city)}, ${escapeHtml(order.state)} – ${escapeHtml(order.pincode)}
      </p>
      ${
        order.upiTransactionRef
          ? `<p style="background: #f6f3ee; padding: 8px 12px; border-radius: 6px;"><strong>UPI UTR Reference:</strong> <code>${escapeHtml(order.upiTransactionRef)}</code></p>`
          : ""
      }
      <h3 style="margin-bottom: 6px;">Ordered Items</h3>
      <ul style="padding-left: 18px; margin-top: 0;">${itemsHtml}</ul>
      <p>
        Subtotal: ₹${order.subtotalInr.toLocaleString("en-IN")}<br />
        Delivery Fee: ₹${order.shippingInr.toLocaleString("en-IN")}<br />
        ${order.codFeeInr > 0 ? `COD Fee: ₹${order.codFeeInr.toLocaleString("en-IN")}<br />` : ""}
        <strong>Total Amount: ₹${order.totalInr.toLocaleString("en-IN")}</strong>
      </p>
      <p style="margin-top: 16px;">
        <a href="${adminUrl}" style="display: inline-block; background: #94451f; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: bold;">Open Admin Desk</a>
      </p>
    </div>
  `.trim();

  return {
    subject: `[YCSTORES] New Order ${order.orderNumber} — ₹${order.totalInr.toLocaleString("en-IN")} (${order.paymentMethod})`,
    textBody,
    htmlBody,
  };
}

export async function sendOrderEmail(order: OrderRecord): Promise<void> {
  const adminEmail = STORE_CONFIG.SUPPORT_EMAIL;
  const recipients: string[] = [adminEmail];
  if (order.email && order.email.toLowerCase() !== adminEmail.toLowerCase()) {
    recipients.push(order.email);
  }

  const { subject, textBody, htmlBody } = buildOrderEmailContent(order);

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "YCSTORES <orders@ycstores.in>",
          to: recipients,
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      return;
    } catch {
      // Fall through to SMTP if configured, otherwise fail silently
    }
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"${STORE_CONFIG.STORE_NAME}" <${smtpUser}>`,
        to: recipients.join(", "),
        subject,
        text: textBody,
        html: htmlBody,
      });
    } catch {
      // Non-blocking: never fail checkout if SMTP fails
    }
  }
}
