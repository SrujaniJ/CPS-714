# QuickBite Order API

The Spring Boot backend in `backend/` stores orders in an H2 database and serves them at `http://localhost:8080/api`. The frontend reaches it only through `js/order-data.js`.

Users, the logged-in user, menu data and the cart are not on the server; they stay in the browser's localStorage (see DATA.md).

## Endpoints

| Method | Path | What it does | Called from |
| --- | --- | --- | --- |
| POST | `/api/orders` | Create an order for a user | `createOrder()` on checkout |
| GET | `/api/orders?username={username}` | List that user's orders, newest first | `readSavedOrders()` on order history |
| GET | `/api/orders/{orderNumber}` | One order plus its current tracking status | `getOrder()` on payment, confirmation, track order |
| POST | `/api/orders/{orderNumber}/pay` | Mark an order as paid | `payOrder()` on payment |
| GET | `/api/orders/queue` | Paid orders staff still have to act on, oldest first | `getStaffQueue()` on the staff dashboard |
| PATCH | `/api/orders/{orderNumber}/status` | Staff move an order to its next status | `updateStaffStatus()` on the staff dashboard |

`{orderNumber}` is the `QB-123456` value used in `?order=` links.

## POST /api/orders

Request:

```json
{
  "username": "testuser",
  "items": [
    { "menuItemId": 3, "name": "Margherita Pizza", "price": 13.99, "quantity": 2 }
  ],
  "total": 27.98,
  "type": "delivery",
  "address": "350 Victoria St"
}
```

- `type` is `"delivery"` or `"pickup"`. For pickup the address is saved as `""`.
- The server generates `orderNumber` and `createdAt`, and starts the order as unpaid.

Response `201 Created`:

```json
{
  "orderNumber": "QB-482913",
  "username": "testuser",
  "items": [
    { "id": 1, "menuItemId": 3, "name": "Margherita Pizza", "price": 13.99, "quantity": 2 }
  ],
  "total": 27.98,
  "type": "delivery",
  "address": "350 Victoria St",
  "createdAt": 1793600000000,
  "paid": false,
  "last4": null,
  "paidAt": null,
  "staffStatus": null
}
```

## GET /api/orders?username={username}

Response `200 OK`: an array of orders in the shape above, newest first. An unknown user gets `[]`.

## GET /api/orders/{orderNumber}

Response `200 OK`:

```json
{
  "order": { "orderNumber": "QB-482913", "paid": true, "last4": "9010", "...": "..." },
  "status": {
    "label": "Preparing",
    "stepIndex": 1,
    "steps": ["Order Placed", "Preparing", "Out for Delivery", "Delivered"],
    "unpaid": false,
    "rejected": false
  }
}
```

The status is worked out on every request from the order's `staffStatus` (set by staff through `PATCH .../status`). A paid order stays on "Order Placed" until staff move it.

| `staffStatus` | Step | Delivery label | Pickup label |
| --- | --- | --- | --- |
| any, order not paid | 0 | Awaiting payment (`unpaid: true`) | Awaiting payment (`unpaid: true`) |
| `null` | 0 | Order Placed | Order Placed |
| `ACCEPTED` | 0 | Order Accepted | Order Accepted |
| `PREPARING` | 1 | Preparing | Preparing |
| `OUT_FOR_DELIVERY` | 2 | Out for Delivery | - |
| `READY_FOR_PICKUP` | 2 | - | Ready for Pickup |
| `DELIVERED` | 3 | Delivered | - |
| `PICKED_UP` | 3 | - | Picked Up |
| `REJECTED` | 0 | Rejected by the restaurant (`rejected: true`) | Rejected by the restaurant (`rejected: true`) |

Steps: delivery `["Order Placed", "Preparing", "Out for Delivery", "Delivered"]`, pickup `["Order Placed", "Preparing", "Ready for Pickup", "Picked Up"]`.

Errors: `404` with `{ "error": "Order QB-000000 was not found." }`.

## POST /api/orders/{orderNumber}/pay

Request: only the last 4 digits of the card.

```json
{ "last4": "9010" }
```

Response `200 OK`: the order with `paid: true`, `last4` and `paidAt` set.

Errors, as JSON `{ "error": "..." }`:

| Status | When |
| --- | --- |
| 400 | Any field other than `last4` is sent (for example `cardNumber` or `cvv`), or `last4` is not exactly 4 digits |
| 404 | No order has that number |
| 409 | The order is already paid |

The full card number and CVV are never sent by the frontend, and the API rejects them if they are.

## GET /api/orders/queue

Used by the staff dashboard. Response `200 OK`: an array of orders in the shape above, oldest `createdAt` first, so staff prepare orders in the order they came in.

- Included: paid orders with `staffStatus` `null`, `ACCEPTED`, `PREPARING`, `OUT_FOR_DELIVERY` or `READY_FOR_PICKUP`.
- Left out: unpaid orders, and orders that are `REJECTED`, `DELIVERED` or `PICKED_UP`.
- Nothing waiting: `[]`.

## PATCH /api/orders/{orderNumber}/status

Used by restaurant staff. Request:

```json
{ "status": "PREPARING" }
```

Response `200 OK`: the order with `staffStatus` set.

A new order has `staffStatus: null` (placed, not yet seen by staff). Staff move it one step at a time:

| Order type | Steps |
| --- | --- |
| Delivery | `null` -> `ACCEPTED` -> `PREPARING` -> `OUT_FOR_DELIVERY` -> `DELIVERED` |
| Pickup | `null` -> `ACCEPTED` -> `PREPARING` -> `READY_FOR_PICKUP` -> `PICKED_UP` |
| Either | `null` -> `REJECTED` |

`REJECTED`, `DELIVERED` and `PICKED_UP` are final. The status name is not case-sensitive.

Errors, as JSON `{ "error": "..." }`:

| Status | When |
| --- | --- |
| 400 | `status` is missing or is not one of the names above |
| 404 | No order has that number |
| 409 | The order is unpaid, the step is skipped or goes backwards, the status belongs to the other order type, the order is already rejected or finished, or an accepted order is rejected |

Each update changes what `GET /api/orders/{orderNumber}` returns as `status` (table above).

## Notes

- CORS allows GET, POST, PUT, PATCH and DELETE requests, only from `http://localhost:5500` and `http://127.0.0.1:5500` (VS Code Live Server). Serving the frontend any other way blocks every order call.
- H2 runs in memory: all orders are lost when the backend restarts. The H2 console is at `http://localhost:8080/h2-console` (JDBC URL `jdbc:h2:mem:quickbite`, user `sa`, no password).
- There is no login on the API; any caller can list a user's orders by username. This is a known limit of the demo.
