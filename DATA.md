# QuickBite shared data

All app data lives in the browser's localStorage. Change a key name or an object field here first, then in code, in one PR.

## localStorage keys

| Key | Type | Written by | Read by |
| --- | --- | --- | --- |
| `quickbiteUsers` | array of user objects | `js/auth.js` (sign up) | `js/auth.js` (login) |
| `currentUser` | string (username) | `js/auth.js` (login) | every page that needs a logged-in user |
| `quickbiteCart` | array of cart items | `js/cart.js` | cart, checkout |
| `quickbiteOrders` | array of order objects | `js/order-data.js` (`createOrder`) | confirmation, track order, order history |

## User

```js
{ fullname: "Jane Doe", email: "jane@example.com", username: "jane", password: "Demo123!" }
```

`username` is unique and is the user's id. The two hardcoded test accounts (`testuser`, `admin`) have only `username` and `password`.

## Cart item

```js
{ id: 3, name: "Margherita Pizza", price: 12.99, quantity: 2 }
```

## Order

Created only through `createOrder()` in `js/order-data.js`.

```js
{
  orderNumber: "QB-482913", // unique, shown on confirmation and used in ?order= links
  username: "jane",         // owner; order history shows only the logged-in user's orders
  items: [ /* cart items */ ],
  total: 25.98,
  type: "delivery",         // "delivery" or "pickup"
  address: "123 Yonge St",  // "" for pickup
  createdAt: 1730563200000, // ms since epoch
  paid: false,              // set to true by the payment step
  last4: null,              // last 4 card digits after payment; never store the full number or CVV
  paidAt: null              // ms since epoch, set by the payment step
}
```

Orders saved before Sprint 3 have no `username` or payment fields. Order history skips orders without a `username`.
