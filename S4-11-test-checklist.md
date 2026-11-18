# QuickBite Sprint 4 — S4-11 Menu Management Test Checklist

**Test environment:** Open pages on the same browser and origin. Use fictional sample items only. Record actual results; these are not pre-passed tests.

| ID | Page(s) | Steps | Expected result | Result (Pass/Fail/Not tested) |
|---|---|---|---|---|
| TC-S4-01 | staff-menu.html | Add an item with valid name and positive price | Item appears in staff menu | Pass |
| TC-S4-02 | staff-menu.html | Try blank name | Error; no item added | Pass |
| TC-S4-03 | staff-menu.html | Try zero/negative price | Error; no item added | Pass |
| TC-S4-04 | staff-menu.html | Edit name and price | Updated values display | Not tested |
| TC-S4-05 | staff-menu.html | Delete an item and confirm | Item disappears | Not tested |
| TC-S4-06 | staff-menu.html | Cancel a delete confirmation | Item remains | Not tested |
| TC-S4-07 | staff-menu.html | Search for a known item | Matching items display | Not tested |
| TC-S4-08 | staff-menu.html | Click Mark sold out | Item status changes to unavailable | Not tested |
| TC-S4-09 | staff-menu.html + customer-menu.html | Mark item sold out; refresh customer menu | Sold out badge and disabled Add to cart | Not tested |
| TC-S4-10 | customer-menu.html | Click Add to cart on available item | Cart quantity increases | Not tested |
| TC-S4-11 | customer-menu.html | Attempt to add sold-out item | Item not added | Not tested |
| TC-S4-12 | staff-menu.html + customer-menu.html | Mark item available again; refresh customer page | Add to cart enabled | Not tested |
| TC-S4-13 | staff-menu.html | Refresh after toggling availability | State persists | Not tested |
| TC-S4-14 | customer-menu.html + order-history.html | Place demo order with available item; open history | Order appears | Not tested |
| TC-S4-15 | staff-menu.html + order-history.html | Mark an ordered item sold out, then reorder | Sold-out item skipped | Not tested |
| TC-S4-16 | order-history.html + customer-menu.html | Reorder an available item, open customer menu | Available item added to cart | Not tested |
| TC-S4-17 | staff-menu.html + customer-menu.html | Delete item, refresh customer page | Item no longer displayed | Not tested |
| TC-S4-18 | signup.html | Submit empty form | Inline required-field errors | Not tested |
| TC-S4-19 | signup.html | Enter malformed email | Inline email error | Not tested |
| TC-S4-20 | signup.html | Enter mismatched confirmation | Inline password mismatch error | Not tested |

## Notes and limitations
- Staff-only access is **not secured** in this frontend demo; authentication and authorization require a backend.
- This uses browser localStorage, not a shared database; other devices will not see staff changes.
- `customer-menu.html` and `order-history.html` are standalone Sprint 4 demo pages. Integrate availability checks into the group's existing `menu.js`, `cart.js`, and reorder implementation before claiming the production customer journey is covered.
- The demo cart does not check out or process payments. Test on the same origin (e.g. a local development server) for consistent localStorage behavior.
