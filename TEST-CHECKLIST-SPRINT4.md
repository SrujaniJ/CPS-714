# QuickBite Sprint 4 Test Checklist

Covers S4-11 (Restaurant Menu Management: S4-07 to S4-10, plus S4-12 sign-up validation).

- **Tested:** _date_, _browser_
- **Build:** `main` after PRs #43, #44, #45, #46 and #48
- **Result:** _x of 30 passed_
- **Test data:** staff `admin` / `Admin123!`, customer `testuser` / `Test123!`. Use one browser for staff and customer (the menu is stored per browser). Clear localStorage before a full run (DevTools > Application > Local Storage > Clear).

Fill in **Actual** with what happened and **Result** with Pass or Fail. A Fail goes in the Defects table with the fix and the retest.

## S4-11: Menu management

| ID | Steps | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| TC-11-01 | Clear localStorage, log in as `testuser`, open Bella Tavola | Same 9 items, photos, search and category filters as before Sprint 4; `quickbiteMenu` key now exists | | |
| TC-11-02 | Log in as `testuser`, open `staff-menu.html` directly | Redirected to home | | |
| TC-11-03 | Log out, open `staff-menu.html` | Redirected to login | | |
| TC-11-04 | Log in as `admin`, click **Menu** | Staff menu for Bella Tavola, 9 items under Starters, Mains, Desserts, Drinks | | |
| TC-11-05 | Switch the restaurant to Casa Taquera | Its 9 items are listed | | |
| TC-11-06 | Submit the add form empty | Errors under Name, Price and Category; nothing added | | |
| TC-11-07 | Add with price `0`, then `-3`, then `abc`, then `6.999` | Price error each time; nothing added | | |
| TC-11-08 | Add "margherita pizza" to Bella Tavola | "already has an item with that name" | | |
| TC-11-09 | Add "Garlic Bread", `6.50`, Starters to Bella Tavola | Listed under Starters at $6.50; success message; form clears | | |
| TC-11-10 | Add "Garlic Bread" to Casa Taquera | Added (same name allowed at another restaurant) | | |
| TC-11-11 | As `testuser`, open Bella Tavola | Garlic Bread listed at $6.50 with no photo, no broken image | | |
| TC-11-12 | As `admin`, Edit Margherita Pizza, price `15`, Save changes | Listed at $15.00; form back to "Add a menu item" | | |
| TC-11-13 | Edit Tiramisu, change the name, click Cancel editing | Nothing changed | | |
| TC-11-14 | Edit Tiramisu, rename it to "Bruschetta" | "already has an item with that name" | | |
| TC-11-15 | Delete Bruschetta, click Cancel | Item still listed | | |
| TC-11-16 | Delete Bruschetta, click Yes, delete | Removed; no browser pop-up at any point | | |
| TC-11-17 | As `testuser`, open Bella Tavola | Pizza at $15.00, Bruschetta gone | | |
| TC-11-18 | As `admin`, Mark sold out on Tiramisu | Sold out badge; button says Mark available | | |
| TC-11-19 | As `testuser`, open Bella Tavola | Tiramisu greyed out, button "Sold out" and disabled | | |
| TC-11-20 | Mark Tiramisu available again, reload the customer menu | Add to Cart works again | | |
| TC-11-21 | As `testuser`, add Tiramisu and Margherita Pizza to the cart; as `admin`, mark Tiramisu sold out; open the cart | Tiramisu flagged "Sold out: remove it to check out"; + does nothing on it | | |
| TC-11-22 | Change the pizza price as `admin`, open the cart | Pizza shows the new price | | |
| TC-11-23 | With sold-out Tiramisu still in the cart, go to checkout and Place Order | Error naming Tiramisu; no order created | | |
| TC-11-24 | Remove Tiramisu, Place Order | Order created at the new pizza price | | |
| TC-11-25 | Profile: Reorder an old order that has Tiramisu (sold out) | Other items added; message names Tiramisu as skipped | | |

## S4-12: Sign-up validation

| ID | Steps | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| TC-12-01 | Submit Sign up empty | An error under all 5 fields; cursor on Full name | | |
| TC-12-02 | Email `sru@gmail`, then `sru@gmail.com` | Error, then accepted | | |
| TC-12-03 | Username `ab`, then `sru j`, then `Admin` | Too short; invalid characters; already taken | | |
| TC-12-04 | Password `password`, then `short1` | Needs a number; at least 8 characters | | |
| TC-12-05 | Valid details with mismatched Confirm, then fix it and submit | Mismatch error under Confirm only, then "Account created"; the new account logs in | | |

## Defects

| ID | Found by | Problem | Fix | Status |
| --- | --- | --- | --- | --- |
| | | | | |

## Known limits (accepted)

- The menu is per browser (localStorage): staff edits only reach customers on the same browser. A backend menu table is out of scope (Sprint 4 plan, risk #2).
- Staff-only pages are protected in the browser only; the backend has no login (R21).
