# QuickBite shared data

Users, the logged-in user, the cart and the menu live in the browser's localStorage. Orders live in the backend (`backend/`, Spring Boot + H2) and are reached only through `js/order-data.js`. Change a key name or an object field here first, then in code, in one PR.

## localStorage keys

| Key | Type | Written by | Read by |
| --- | --- | --- | --- |
| `quickbiteUsers` | array of user objects | `js/auth.js` (sign up) | `js/auth.js` (login) |
| `currentUser` | string (username) | `js/auth.js` (login) | every page that needs a logged-in user |
| `quickbiteCart` | array of cart items | `js/cart.js` | cart, checkout |
| `quickbiteMenu` | `{ version, items }`, items are menu items | `js/menu-data.js` (seed), `js/staff-menu.js` | every page that loads `js/menu-data.js` |

## User

```js
{ fullname: "Jane Doe", email: "jane@example.com", username: "jane", password: "Demo123!" }
```

`username` is unique (ignoring case) and is the user's id. Sign-up rules (S4-12, `validateSignup()` in `js/auth.js`): name 2+ characters, a valid email, username 3 to 20 letters, numbers, `.`, `_` or `-`, password 8+ characters with a number. The two hardcoded test accounts in `js/auth.js` have only `username`, `password` and, for staff, `role`: `testuser` is a customer, `admin` has `role: "staff"` and logs in to the staff dashboard (`staff-orders.html`). Sign-ups are always customers. Staff pages check the role with `isStaffUser(username)` from `js/auth.js`.

## Menu item

```js
{
  id: 3,                    // unique number; cart and order items keep it as menuItemId
  restaurantId: 1,          // 1 Bella Tavola, 2 Casa Taquera, 3 Olive & Thyme
  name: "Margherita Pizza",
  description: "Tomato sauce, fresh mozzarella and basil.",
  price: 13.99,
  category: "Mains",        // Starters, Mains, Desserts, Drinks
  image: "images/item-3.jpg",
  available: true           // false = sold out
}
```

Pages read the menu through `menuItems` and save it with `saveMenuItems(items)`, both from `js/menu-data.js`. Never write `quickbiteMenu` directly. The built-in menu is `defaultMenuItems`; it is copied in on first load, or again when `MENU_DATA_VERSION` changes (which drops staff edits).

## Cart item

```js
{ id: 3, name: "Margherita Pizza", price: 12.99, quantity: 2 }
```

## Order

Stored in the backend. Created only through `createOrder()` in `js/order-data.js`.

| Function in `js/order-data.js` | Endpoint | Used by |
| --- | --- | --- |
| `createOrder(details)` | `POST /api/orders` | checkout |
| `readSavedOrders()` | `GET /api/orders?username=` (newest first) | order history, `latestOrderNumber()` |
| `getOrder(number)` | `GET /api/orders/{number}` returns `{ order, status }` | payment, confirmation, track order |
| `payOrder(number, last4)` | `POST /api/orders/{number}/pay` with `{ last4 }` only | payment |
| `getStaffQueue()` | `GET /api/orders/queue` (paid, not rejected or finished, oldest first) | staff dashboard |
| `updateStaffStatus(number, status)` | `PATCH /api/orders/{number}/status` with `{ status }` | staff dashboard |

`status` is worked out by the backend on each request from the order's `staffStatus`: `{ label, stepIndex, steps, unpaid, rejected }` (see API.md).

```js
{
  orderNumber: "QB-482913", // unique, shown on confirmation and used in ?order= links
  username: "jane",         // owner; order history shows only the logged-in user's orders
  items: [ { menuItemId: 3, name: "Margherita Pizza", price: 13.99, quantity: 2 } ], // menuItemId = cart item id
  total: 25.98,
  type: "delivery",         // "delivery" or "pickup"
  address: "123 Yonge St",  // "" for pickup
  createdAt: 1730563200000, // ms since epoch
  paid: false,              // set to true by POST /pay
  last4: null,              // last 4 card digits; the API rejects a full card number or CVV
  paidAt: null,             // ms since epoch, set by the payment step
  staffStatus: null         // set by staff: ACCEPTED, REJECTED, PREPARING, OUT_FOR_DELIVERY, DELIVERED, READY_FOR_PICKUP, PICKED_UP (see API.md)
}
```

Orders saved in localStorage before the backend (key `quickbiteOrders`) are no longer read anywhere.
