/**
 * Thin email-sending wrapper. Deliberately provider-agnostic — swap the
 * body of sendEmail() for Resend, Postmark, SES, or whatever you use.
 * Nothing else in the codebase should import a specific email provider
 * directly; go through this module so the provider can change in one place.
 */

type EmailPayload = {
  to: string
  subject: string
  html: string
}

async function sendEmail(payload: EmailPayload): Promise<void> {
  // TODO: wire up your real provider here, e.g.:
  //
  //   import { Resend } from "resend"
  //   const resend = new Resend(process.env.RESEND_API_KEY)
  //   await resend.emails.send({ from: "orders@triveniarts.example", ...payload })
  //
  // Left as a console log so the rest of the order flow is fully runnable
  // and testable before a provider is chosen.
  console.log(`[email] Would send to ${payload.to}: "${payload.subject}"`)
}

type OrderForEmail = {
  orderNumber: string
  user: { email: string; name: string | null }
  items: { nameSnapshot: string; quantity: number }[]
  tokenAdvanceAmount: number
}

type ArtisanForEmail = {
  name: string
  phone: string
  email: string
}

function formatRupees(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100)
}

/**
 * Sent immediately after the token advance payment is confirmed. Introduces
 * the customer to the artisan/manufacturer and sets expectations: this was
 * a commitment payment, not the final price, and the final price gets
 * agreed directly with the artisan before the piece is made.
 */
export async function sendOrderWelcomeEmail(
  order: OrderForEmail,
  artisan: ArtisanForEmail
): Promise<void> {
  const itemList = order.items
    .map((i) => `${i.nameSnapshot} × ${i.quantity}`)
    .join(", ")

  const html = `
    <p>Hi ${order.user.name ?? "there"},</p>
    <p>Thank you for your order <strong>${order.orderNumber}</strong> — ${itemList}.</p>
    <p>
      You've paid a token advance of <strong>${formatRupees(order.tokenAdvanceAmount)}</strong>.
      This secures your order with our artisan, but it is <strong>not the final price</strong>
      of your piece. The final price will be agreed directly between you and our
      artisan once they've discussed the exact specifications with you.
    </p>
    <p>
      Please reach out to discuss your piece:<br />
      <strong>${artisan.name}</strong><br />
      Phone: ${artisan.phone}<br />
      Email: ${artisan.email}
    </p>
    <p>
      Once your piece is complete and packed, we'll send you a request for the
      remaining balance. Your order ships as soon as that balance is paid.
    </p>
  `.trim()

  await sendEmail({
    to: order.user.email,
    subject: `Your order ${order.orderNumber} — let's talk with our artisan`,
    html,
  })
}

/**
 * Sent when an order is marked PACKED and the balance is requested. Wire
 * this into requestBalancePayment() in order.actions.ts once you have a
 * real payment-link generator to include in the email.
 */
export async function sendBalancePaymentRequestEmail(
  order: OrderForEmail & { finalTotal: number },
  paymentLink: string
): Promise<void> {
  const balanceDue = order.finalTotal - order.tokenAdvanceAmount

  const html = `
    <p>Hi ${order.user.name ?? "there"},</p>
    <p>
      Great news — your order <strong>${order.orderNumber}</strong> is complete and
      packed. The final agreed price is <strong>${formatRupees(order.finalTotal)}</strong>,
      and with your token advance of ${formatRupees(order.tokenAdvanceAmount)} already paid,
      the remaining balance is <strong>${formatRupees(balanceDue)}</strong>.
    </p>
    <p>Please complete payment to ship your order: <a href="${paymentLink}">${paymentLink}</a></p>
    <p>We're unable to ship cash-on-delivery — your order will ship as soon as the balance is received.</p>
  `.trim()

  await sendEmail({
    to: order.user.email,
    subject: `Balance due for order ${order.orderNumber}`,
    html,
  })
}
