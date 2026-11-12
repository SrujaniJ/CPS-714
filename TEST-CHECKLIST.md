# QuickBite Sprint 3 Test Checklist

Covers S3-05 (full order flow, including payment) and S3-10 (profile, order history, reorder).

- **Tested:** 4 Nov 2026, Google Chrome on desktop, plus 375px mobile width for TC-10-17
- **Build:** `main` after PR #23 (S3-04), plus the tracking fix in this PR
- **Result:** 35 of 35 passed. One defect was found (D1); it was fixed in this PR and retested.
- **Test data:** test account `testuser` / `Test123!`, a new sign-up `student1` / `Demo123!`, and invented card numbers only. Clear localStorage before a full run (DevTools > Application > Local Storage > Clear).

## S3-05: Full order flow

| ID | Steps | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| TC-05-01 | Log out, open `checkout.html` | Redirected to login | Redirected to login.html | Pass |
| TC-05-02 | Log in as `testuser` with a wrong password | Stays on login with an error | "Invalid username or password." | Pass |
| TC-05-03 | Log in as `testuser` / `Test123!` | Home page opens | Landed on home.html | Pass |
| TC-05-04 | Bella Tavola menu: add Bruschetta once and Margherita Pizza twice, open cart | 3 items, subtotal $35.97 | 3 items, $35.97 | Pass |
| TC-05-05 | Checkout, choose Delivery, leave address empty, Place Order | Address error, no order saved | "Please enter a delivery address.", 0 orders saved | Pass |
| TC-05-06 | Enter address "350 Victoria St", Place Order | Payment page opens showing the order number and $35.97 | Payment page shows QB-xxxxxx and $35.97 | Pass |
| TC-05-07 | After placing the order, check the cart | Cart is empty | Cart cleared | Pass |
| TC-05-08 | On payment, enter name blank, card "42", expiry "13/99", CVV "1", Pay Now | An error under each of the 4 fields, stays on payment | All 4 errors shown | Pass |
| TC-05-09 | Valid card, expiry "10/26" | Expired-card error | "This card has expired." | Pass |
| TC-05-10 | Card "4000 1234 5678 9010", expiry "12/28", CVV "123", Pay Now | Confirmation opens, payment shows last 4 digits | "Paid, card ending 9010" | Pass |
| TC-05-11 | Check the confirmation for the delivery order | Delivery address shown | "350 Victoria St" | Pass |
| TC-05-12 | DevTools: inspect `quickbiteOrders` | `paid: true`, `last4: "9010"`, `paidAt` set; no full card number or CVV stored | As expected; card number and CVV not in storage | Pass |
| TC-05-13 | Open `payment.html?order=<the paid order>` | Sent to confirmation; card form not shown again | Redirected to confirmation | Pass |
| TC-05-14 | On confirmation, click Track your order | Track page for that order at "Order Placed" | "Order Placed" | Pass |
| TC-05-15 | Track a paid pickup order paid 7 minutes ago | "Ready for Pickup" | "Ready for Pickup" | Pass |
| TC-05-16 | Place a pickup order, leave payment, open its confirmation | "Payment needed", "Not paid", Pay now shown, Track hidden, no address row | As expected | Pass |
| TC-05-17 | Track an unpaid order placed 7 minutes ago | Stays at step 1, says it is waiting for payment, offers Pay now | "Awaiting payment" with a Pay now link (failed before the D1 fix: showed "Ready for Pickup") | Pass after fix |
| TC-05-18 | Track an order placed 30 minutes ago but paid 1 minute ago | Status timer starts at payment: "Order Placed" | "Order Placed" | Pass |

## S3-10: Profile, order history, reorder

| ID | Steps | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| TC-10-01 | Log out, open `profile.html` | Redirected to login | Redirected to login.html | Pass |
| TC-10-02 | Sign up as "Test Student" / test@example.com / `student1`, log in, open Profile | Name and email from sign-up shown | Test Student, test@example.com | Pass |
| TC-10-03 | Same new user, check Order History | Empty message | "You haven't placed any orders yet." | Pass |
| TC-10-04 | Edit Profile, clear Full Name, Save | Required-field error | "Full name and address are required." | Pass |
| TC-10-05 | Enter phone "abc", Save | Phone error | "Please enter a valid phone number." | Pass |
| TC-10-06 | Address "350 Victoria St", phone "416-555-1234", Save, reload | Values saved and still shown after reload | 350 Victoria St / 416-555-1234 | Pass |
| TC-10-07 | Edit Profile, change address, Cancel, reload | Change discarded | Still 350 Victoria St | Pass |
| TC-10-08 | Log out, log in again as `student1` | Login still works after editing the profile | Logged in | Pass |
| TC-10-09 | Edit profile as `testuser` (built-in account), log out, log in again | Login still works | Logged in | Pass |
| TC-10-10 | `testuser` with 4 own orders, 1 order by `admin`, 1 order from before Sprint 3 | Only `testuser`'s 4 orders, newest first | QB-800003, QB-800004, QB-800001, QB-800005; other two not shown | Pass |
| TC-10-11 | Check a paid and an unpaid order card | Paid shows last 4 digits and no Pay now; unpaid shows "Not paid" and Pay now | As expected | Pass |
| TC-10-12 | Click View, then Track, on an order card | Both open that order | Both opened QB-800001 | Pass |
| TC-10-13 | Reorder an order of 2 Margherita Pizza ($12.99 at the time) + 1 Bruschetta | Cart opens with 3 items at today's prices | 3 items, pizza at $13.99 | Pass |
| TC-10-14 | Reorder an order containing an item no longer on the menu | Other items added; message names the missing item | "Added to cart. No longer on the menu: Discontinued Soup." | Pass |
| TC-10-15 | Reorder an order where no item is on the menu anymore | Message on the card, cart unchanged, stays on profile | "None of these items are on the menu anymore." | Pass |
| TC-10-16 | Click Pay now on an unpaid order, pay with "5555 5555 5555 4444" | Confirmation shows it paid | "Paid, card ending 4444" | Pass |
| TC-10-17 | At 375px width, open profile, payment, checkout and confirmation | No sideways scrolling | All four pages 375px wide | Pass |

## Defects

| ID | Found by | Problem | Fix | Status |
| --- | --- | --- | --- | --- |
| D1 | TC-05-17 | The track page moved unpaid orders through Preparing and Ready, even though the restaurant only starts after payment. The timer also started at order time, not payment time. | `js/track-order.js`: unpaid orders stay at "Awaiting payment" with a Pay now link; the timer starts at `paidAt`. Orders from before Sprint 3 (no `paid` field) behave as before. | Fixed, retested |

## Known limits (accepted, see risk register)

- All data is in this browser's localStorage, so it does not carry across browsers or devices (R11).
- Passwords are stored in plain text for the demo accounts only (R12).
- Order status is a timed simulation until the restaurant dashboard replaces it in Sprint 4 (R2).

## SB-08: Re-run against the backend

The cases above were run on the localStorage version (before SB-01 to SB-07). Re-run them with the backend started as in the README, using the changes below, and fill in the Result column. Cases not listed run unchanged.

| ID | Change for the backend version | Expected | Result |
| --- | --- | --- | --- |
| TC-05-01 to TC-05-11, TC-05-13 to TC-05-16 | None | As above | |
| TC-05-12 | Instead of DevTools localStorage, open `http://localhost:8080/api/orders/<order number>` | `order.paid` is true, `last4` is "9010", `paidAt` is set; no card number or CVV anywhere in the response | |
| TC-05-15, TC-05-17, TC-05-18 | Place real orders instead of seeding localStorage; check tracking at the stated times after paying | Status follows the API.md timing table; unpaid orders show "Awaiting payment" with Pay now | |
| TC-10-01 to TC-10-09, TC-10-17 | None | As above | |
| TC-10-10 | Place orders as `testuser` and as `admin` instead of seeding them | `testuser`'s history shows only `testuser`'s orders, newest first | |
| TC-10-11 to TC-10-16 | Use orders placed through checkout | As above | |
| SB-01 | Stop the backend and try to check out | "Could not place order. Is the backend running?" | |
| SB-05 | Send `POST /api/orders/<number>/pay` with `{"cardNumber":"4242424242424242","last4":"4242"}` (Postman or curl) | 400 with "Only last4 can be sent..." | |
| SB-05 | Pay the same order twice | Second payment returns 409 | |
| SB-04 | Reorder an order placed through checkout | Items added by menu id at today's prices | |
| SB-02 | Restart the backend, then open order history | History is empty (in-memory database) | |

Backend unit tests: run `cd backend && mvn test` and record the "Tests run" line here.

| Run by | Date | Browser | mvn test result | Cases passed | Defects found |
| --- | --- | --- | --- | --- | --- |
| | | | | | |
