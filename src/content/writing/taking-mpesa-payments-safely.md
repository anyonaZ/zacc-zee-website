---
title: "Taking M-Pesa payments safely: never trust a payment until M-Pesa confirms it"
summary: "How an app should check M-Pesa payments before it delivers anything, handle lost and repeated confirmations, and match every shilling against the statement."
date: 2026-11-18T08:00:00Z
topic: building
tags: [M-Pesa, Payments]
---

Adding M-Pesa to an app looks simple. You send the customer a payment prompt, they enter their PIN, and the money arrives. Most of the trouble starts after that: a confirmation that never reaches your server, the same confirmation arriving twice, a customer showing a screenshot of a payment that was never made, or a wrong amount that nobody noticed.

This article covers the checks every app should make before it treats a payment as real. It is written for business owners who are having an app built, and for developers building one. It uses Safaricom's Daraja API, which most Kenyan apps use to take M-Pesa payments directly.

## How a payment prompt works

The most common way to take a payment in an app is the M-Pesa Express prompt, also called STK Push:

1. Your server asks M-Pesa to send a payment prompt to the customer's phone, for an amount and an account reference.
2. M-Pesa answers with a request number, the `CheckoutRequestID`. Your server should save it against the order straight away.
3. The customer enters their PIN, cancels, or ignores the prompt.
4. M-Pesa sends the result to an address on your server, the callback URL. A result code of `0` means the payment went through. The message also carries the M-Pesa receipt number, the amount and the phone number.

The result is the only part that counts. Everything before it is a request.

## Rule 1: trust only M-Pesa's confirmation

A customer's screen, an SMS, or a screenshot sent on WhatsApp is not proof of payment. Messages can be faked and screenshots can be edited. An app should deliver goods, release a booking or mark an invoice paid only when its own server has a confirmed result from M-Pesa for that exact order.

The same goes for the app itself. If the payment page in the customer's browser says "paid", that is a message from the browser, which anyone can change. The decision must be made on the server.

## Rule 2: treat each confirmation as a claim, and check it

M-Pesa's confirmations do not carry a digital signature, so your server cannot prove by cryptography where a message came from. Anyone who learns the callback address could send a fake "payment successful" message to it. So check every confirmation before you act on it:

- **Keep the address hard to guess.** Put a long random value in the callback URL, and reject any message that does not carry it. Use HTTPS only.
- **Accept messages only from Safaricom.** Ask Safaricom for the addresses their confirmations come from, and refuse messages from anywhere else. Lists of these addresses circulate online, but they can change, so confirm them.
- **Match it to an order you created.** The `CheckoutRequestID` must belong to a prompt your server sent. A confirmation for a request you never made is a warning sign, not a payment.
- **Check the amount and the account.** The amount paid must equal the amount owed for that order, and the account reference must match.
- **Keep the receipt number.** Every successful M-Pesa payment has one. It is what you will use to match the payment against your statement later.

<aside><strong>Side note.</strong> Store every confirmation exactly as it arrived, before you process it. When something goes wrong months later, the raw message is the evidence.</aside>

## Rule 3: expect repeats and gaps

Two things will happen sooner or later.

**The same confirmation arrives twice.** If your app adds the money each time, the customer is credited twice. Make your app *idempotent*: processing the same message twice must give the same result as processing it once. The simplest way is to make the receipt number unique in your database, so a second copy is recognised and ignored.

**A confirmation never arrives.** Your server may have been down for a minute, or the network may have dropped the message. If the customer ignores the prompt, M-Pesa sends a timeout result instead. So never leave a payment waiting forever. If no result has arrived within a minute or two, ask M-Pesa directly with the status query for that `CheckoutRequestID`, and run a background job that checks every payment still pending.

Here is the shape of a confirmation handler that follows these rules, in TypeScript:

```ts
// The callback for M-Pesa Express (STK Push) results
export async function onMpesaResult(req: Request): Promise<Response> {
  if (!isFromSafaricom(req) || !hasOurSecret(req)) return new Response("No", { status: 403 });

  const raw = await req.text();
  await saveRawMessage(raw); // keep the evidence first

  const result = JSON.parse(raw).Body.stkCallback;
  const order = await findOrderByCheckoutId(result.CheckoutRequestID);
  if (!order) return ok(); // not ours: record it and look into it, but never credit it

  if (result.ResultCode !== 0) {
    await markPaymentFailed(order, result.ResultCode); // cancelled, timed out or failed
    return ok();
  }

  const item = (name: string) => result.CallbackMetadata.Item.find((i: { Name: string }) => i.Name === name)?.Value;
  if (Number(item("Amount")) !== order.amountDue) {
    await flagForReview(order, "amount does not match");
    return ok();
  }

  // The receipt number is unique in the ledger, so a repeated message changes nothing
  await recordPaymentOnce(order, String(item("MpesaReceiptNumber")), Number(item("Amount")));
  return ok();
}

const ok = () => Response.json({ ResultCode: 0, ResultDesc: "Accepted" });
```

## Rule 4: keep a ledger, not a "paid" switch

Many apps store a single "paid: yes or no" on each order. That works until there is a partial payment, a refund, a reversal or a payout to a seller. Then nobody can say where the money went.

A ledger records every movement of money as its own line, and lines are added, never edited. A payment is a line. A refund is another line. A payout to a seller is another. The balance of an order, a customer or a seller is the sum of its lines. When something looks wrong, you can trace every shilling back to the M-Pesa receipt that caused it.

## Rule 5: match the statement every day

Your app's records and your M-Pesa statement should agree. Once a day, download the statement from the M-Pesa business portal and match each line against the ledger by receipt number. Every difference needs an answer:

- a payment on the statement that is missing from your app: a lost confirmation, so credit the customer after checking
- a payment in your app that is missing from the statement: a fake or a mistake, so stop and investigate
- the same receipt twice in your app: a repeat that slipped through, so reverse it

Done every day, this takes minutes. Done once a month, it takes days, and some customers will already have gone.

## Rule 6: guard the money going out

Payouts to customers, sellers or staff are where the largest losses happen. Treat them with more care than payments in:

- Keep the M-Pesa keys and the password that authorises payouts in a secrets store, never in the code. Change them when someone who had access leaves.
- Set limits on how much can be paid out per payout and per day.
- Require a second person to approve payouts above a set amount.
- Pay out from the ledger balance, never from a number typed into a form.

If your app holds customers' money for a while before passing it on, as a marketplace does when it waits for the buyer to confirm receipt before paying the seller, ask a lawyer whether you need a licence or a licensed partner for that. The answer depends on how the money moves.

## A short checklist

Before an app with M-Pesa goes live, it should be able to answer yes to each of these:

- Goods are released only after the server has a confirmed result from M-Pesa.
- Every confirmation is checked for origin, order, amount and account before it is used.
- A repeated confirmation cannot credit anyone twice.
- Payments with no result are queried, not left pending.
- Money is recorded in a ledger, and the ledger is matched to the M-Pesa statement every day.
- Payouts have limits, approvals and keys kept out of the code.

The same ideas run through our own work. [i12farm](/work/i12farm), a farm marketplace, holds each buyer's M-Pesa payment until they confirm receipt, then pays farmers in batches that an admin approves. A [field-sales CRM](/work/field-sales-crm) we built for a payments company keeps one ledger for every disbursement, with its full history of reversals.
