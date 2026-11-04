# QuickBite — S3-10 Profile / History / Reorder Test Checklist

Run `open profile-history.html` from the repository root. Use invented test details only.

| ID | Test steps | Expected result | Pass/Fail |
|---|---|---|---|
| TC-01 | Open profile-history.html | Profile and Order History sections display | ☐ |
| TC-02 | Leave a profile field empty and click Save Changes | Required-fields error appears | ☐ |
| TC-03 | Enter invalid email `abc` and save | Email error appears | ☐ |
| TC-04 | Enter invalid phone `abc` and save | Phone error appears | ☐ |
| TC-05 | Enter name `Test Student`, email `test@example.com`, phone `5551234567` and save | Profile saved confirmation appears | ☐ |
| TC-06 | Refresh page after saving profile | Saved profile values remain in this browser | ☐ |
| TC-07 | Inspect order history | Three sample orders show ID, date, status, items, and total | ☐ |
| TC-08 | Click Reorder on QB-1024 | Reorder draft shows 2 Chicken Burgers and 1 Fries | ☐ |
| TC-09 | Check QB-1024 reorder draft total | Total is $29.00 | ☐ |
| TC-10 | Click Reorder on QB-1018 | Draft replaces previous selection with pizza and juices, total $23.00 | ☐ |
| TC-11 | Refresh page after reordering | Reorder draft persists in this browser | ☐ |
| TC-12 | Click Clear Draft | Draft disappears and cleared message appears | ☐ |
| TC-13 | View page on narrow/mobile screen | Inputs and order cards remain readable | ☐ |
| TC-14 | Use keyboard Tab and Enter | Fields and buttons are operable | ☐ |

