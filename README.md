# QuickBite - Online Food Ordering System

## Problem Scope

Online Food Ordering System is a project that focuses on the customer facing user experience. This system will let the customer register and login, browse an available restaurant menu of their choice, add selected items to the cart, place an order, and receive an order confirmation after the payment has been successful. The customer will be able to track their order status and can also view and if they want can reorder their past order history through the profile page. The scope of the project is currently limited to the customer side of the interface and does not include the restaurant side platform such as menu management, complete/pending order dashboard, delivery logistics or driver tracking. The third party integration of the payment gateway is excluded and the payment demonstration will be done as a simulation. The system is developed with an intention of demonstrating the core functionality of e-commerce and online ordering workflows.

## Project Vision

For working customers and students who want a convenient method to order food without any hassle of waiting in line during the rush hours, the Online Food Ordering System is a fast, hassle-free web based food ordering platform where the user can view the menu, place orders and track their status in real time all while sitting and completely their work stress free. Unlike waiting in line and thinking of what to order, this system gives the users a complete view at different menus to compare and order a meal from start to finish at their own time, decreasing the wait time.

## Running the App

QuickBite has two parts that must both be running: the Spring Boot backend (orders) and the HTML/JavaScript frontend.

**Requirements:** Java 17 or later, Maven 3.9 or later, and VS Code with the Live Server extension.

1. **Start the backend.** From the project folder:

   ```
   cd backend
   mvn spring-boot:run
   ```

   Wait for `Started BackendApplication`. The API is then at `http://localhost:8080/api`.

2. **Start the frontend.** Open the project folder in VS Code, right-click `login.html` and choose **Open with Live Server**. It must run on port 5500 (Live Server's default); the backend only accepts requests from `localhost:5500` or `127.0.0.1:5500`.

3. **Log in** with a test account or sign up. `testuser` / `Test123!` is a customer; `admin` / `Admin123!` is restaurant staff and opens the staff dashboard (`staff-orders.html`), with a link to the staff menu page (`staff-menu.html`).

If checkout shows "Could not place order. Is the backend running?", the backend is not running or the frontend is not on port 5500.

Orders are kept in an in-memory database, so they are cleared every time the backend restarts.

## API and Data

- [API.md](API.md): the order endpoints, request and response formats, errors and status timings.
- [DATA.md](DATA.md): what is stored in the browser's localStorage and the order object.

## Tests

- Backend unit tests: `cd backend && mvn test` (37 JUnit test methods).
- Manual test checklist for the full order flow and profile pages: [TEST-CHECKLIST.md](TEST-CHECKLIST.md).
