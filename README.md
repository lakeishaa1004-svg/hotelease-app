# HotelEase – Hotel Reservation System

**Student Name:** Lakeishaa Mackender Edward  
**Student ID:** 0139381  
**Project:** HotelEase  
**Hotel:** The Resign Hotel  

---

## Project Overview

HotelEase is a cloud-native hotel reservation system adapted from the original CloudEats application. The original food-ordering domain was redesigned into a hotel reservation domain for The Resign Hotel.

The application allows guests to register, log in, view available hotel rooms and access booking-related functionality. HotelEase uses a microservices architecture where different responsibilities are separated into individual services.

The system also implements Docker containerisation, API Gateway routing, JWT authentication, Role-Based Access Control (RBAC), automated testing, CI/CD, structured logging and performance monitoring.

---

# Step-by-Step Setup Instructions

## STEP 1 – Check the Prerequisites

Before setting up HotelEase, make sure the following software is installed:

- Git
- Docker
- Docker Compose

Check the installations using:

```bash
git --version
docker --version
docker compose version
```

If the commands return their installed versions, continue to the next step.

---

## STEP 2 – Clone the HotelEase Repository

Clone the HotelEase repository from GitHub:

```bash
git clone https://github.com/lakeishaa1004-svg/hotelease-app.git
```

This downloads the HotelEase project to the local machine.

---

## STEP 3 – Enter the Project Directory

Move into the HotelEase project directory:

```bash
cd hotelease-app
```

If the project has already been cloned previously, use:

```bash
cd ~/hotelease-app
```

To retrieve the latest version from GitHub:

```bash
git pull origin main
```

---

## STEP 4 – Configure the Environment Variables

HotelEase uses environment variables for database credentials, JWT configuration and other environment-specific settings.

Create or edit the `.env` file:

```bash
nano .env
```

The environment file requires variables such as:

```env
MYSQL_ROOT_PASSWORD=<your-root-password>
MYSQL_DATABASE=hotelease_db
MYSQL_USER=hotelease_user
MYSQL_PASSWORD=<your-database-password>

JWT_SECRET=<your-jwt-secret>
NODE_ENV=development
```

Replace the placeholder values with the appropriate local configuration.

Actual passwords and JWT secrets are not included in this README for security purposes.

The `.env` file is excluded from Git version control to prevent sensitive credentials from being uploaded to the repository.

Save the file in Nano using:

```text
Ctrl + O
Enter
Ctrl + X
```

---

## STEP 5 – Build the Docker Containers

From the main HotelEase project directory, build the application:

```bash
cd ~/hotelease-app
docker compose build
```

Docker Compose builds the HotelEase frontend, API Gateway and backend microservices using their Dockerfiles.

Wait until the build process has completed before continuing.

---

## STEP 6 – Start HotelEase

Start the complete HotelEase application:

```bash
docker compose up -d
```

The `-d` option starts the containers in detached mode so they continue running in the background.

HotelEase should start the frontend, API Gateway, Guest Service, Room Service, Booking Service and supporting database services.

---

## STEP 7 – Verify That All Containers Are Running

Check the status of the HotelEase containers:

```bash
docker compose ps
```

The following services should be running:

| Service | Port | Purpose |
|---|---:|---|
| Frontend | 8080 | HotelEase web interface |
| API Gateway | 8000 | Central backend entry point |
| Guest Service | 3001 | Registration, login and authentication |
| Room Service | 3002 | Room information and availability |
| Booking Service | 3003 | Hotel reservation operations |
| MySQL | 3306 | Relational application data |
| Redis | 6379 | Cache and temporary data |
| MongoDB | 27018 | Document-oriented data |

MySQL, Redis and MongoDB may also display a `healthy` status.

---

## STEP 8 – Open the HotelEase User Interface

Once all containers are running, open the HotelEase frontend in a web browser:

```text
http://localhost:8080
```

From Ubuntu, the browser can also be opened using:

```bash
xdg-open http://localhost:8080
```

The HotelEase homepage for The Resign Hotel should appear.

The interface displays available hotel rooms such as the Standard Room, Deluxe Room and Executive Suite together with room information and booking-related functionality.

---

## STEP 9 – Test the API Gateway

The HotelEase API Gateway runs on port `8000` and provides the central entry point for backend API requests.

Check the API Gateway health endpoint:

```bash
curl http://localhost:8000/health
```

A successful response confirms that the API Gateway is running.

Room information can also be requested through the gateway:

```bash
curl http://localhost:8000/api/rooms
```

The main API routes are:

```text
/api/auth
/api/rooms
/api/bookings
```

The API Gateway routes these requests to the appropriate HotelEase microservice.

---

## STEP 10 – Test Guest Registration and Login

Guest registration and login are handled by the Guest Service through the API Gateway.

The registration endpoint is:

```text
POST /api/auth/register
```

The login endpoint is:

```text
POST /api/auth/login
```

Guest registration can also be performed through the HotelEase frontend.

After successful registration, the guest can log in using the registered email address and password.

A successful login generates a JSON Web Token (JWT).

---

## STEP 11 – Test JWT Authentication

The HotelEase Booking Service is protected using JWT authentication.

Attempting to access the booking endpoint without a token:

```bash
curl -i http://localhost:8000/api/bookings
```

should return:

```text
401 Unauthorized
```

After logging in, the generated JWT can be supplied in the Authorization header:

```bash
curl -i http://localhost:8000/api/bookings \
  -H "Authorization: Bearer <your-token>"
```

A valid authenticated request should return:

```text
200 OK
```

HotelEase also implements Role-Based Access Control. Administrator-only functionality requires a valid authenticated account with the `admin` role, while normal customer accounts are restricted from administrator routes.

---

## STEP 12 – Run the Automated Tests

HotelEase uses automated testing to verify application functionality.

To run the Room Service tests:

```bash
cd ~/hotelease-app/services/room-service
npm install
npm test
```

The automated test suite checks the expected behaviour of the service.

A successful test execution should show that the test suites and test cases have passed.

After testing, return to the main project directory:

```bash
cd ~/hotelease-app
```

---

## STEP 13 – Check Application Logging

HotelEase implements structured application logging in the Guest Service using Winston and Morgan.

Winston records application and business events, while Morgan records HTTP request activity.

To inspect the Guest Service combined log:

```bash
docker exec hotelease-guest-service \
  sh -c 'tail -n 20 logs/combined.log'
```

The log contains information such as timestamps, severity levels, HTTP activity and authentication events.

For example, failed login attempts can be recorded as warning-level events.

Generated log files are excluded from Git version control.

---

## STEP 14 – Check Performance Monitoring

HotelEase uses `prom-client` to expose Prometheus-compatible metrics from the Guest Service.

To view the raw metrics, open:

```text
http://localhost:3001/metrics
```

The endpoint can also be tested using:

```bash
curl http://localhost:3001/metrics
```

HotelEase collects metrics including HTTP request activity, guest registrations and login attempts.

The monitoring dashboard can be opened at:

```text
http://localhost:3001/metrics.html
```

A successful response confirms that the monitoring functionality is available.

---

## STEP 15 – Stop HotelEase Safely

When finished using HotelEase, return to the project directory:

```bash
cd ~/hotelease-app
```

Stop the application using:

```bash
docker compose down
```

This safely stops the Docker Compose services.

To start HotelEase again later:

```bash
docker compose up -d
```

Check the containers again using:

```bash
docker compose ps
```

---

# System Architecture

HotelEase follows a microservices architecture where different application responsibilities are separated into independent services.

The **Guest Service** manages guest registration, login and authentication. The **Room Service** manages hotel room information and availability. The **Booking Service** manages hotel reservation operations.

The **API Gateway** provides a central entry point and routes incoming requests to the correct microservice.

Docker Compose is used to manage the complete application and allows the services to communicate through the HotelEase Docker network.

---

# Database Technologies

HotelEase uses multiple database technologies for different types of application data.

**MySQL** is used for structured relational data such as guest accounts and room-related information.

**MongoDB** provides document-oriented storage within the HotelEase architecture.

**Redis** provides fast temporary or cached data storage.

Using multiple data technologies demonstrates the use of different storage approaches within a cloud-native microservices application.

---

# Authentication and Role-Based Access Control

HotelEase uses JSON Web Tokens (JWT) for authentication.

After a successful login, the Guest Service generates a JWT containing information about the authenticated user. The token is supplied to protected routes using the Bearer authentication scheme.

HotelEase also implements Role-Based Access Control. Normal customer accounts can access permitted hotel functionality, while administrator-only endpoints require the authenticated user to have the `admin` role.

This provides separate authentication and authorization controls within the system.

---

# CI/CD Implementation

HotelEase uses GitHub Actions for Continuous Integration and Continuous Deployment.

When application changes are committed and pushed to the `main` branch, the GitHub Actions workflow automatically executes the required testing process.

The deployment stage uses a self-hosted runner connected to the Ubuntu virtual machine.

The deployment process can pull the latest HotelEase source code, rebuild the required Docker services, deploy the updated containers and perform a health check.

This reduces repetitive manual deployment work and helps ensure that application changes are tested before deployment.

---

# Security Features

HotelEase implements several security practices.

Guest passwords are hashed using bcrypt rather than being stored as plain-text passwords.

JWT authentication protects backend resources, while Role-Based Access Control restricts administrator functionality.

Sensitive configuration is stored using environment variables instead of being permanently hardcoded into the application source code.

The `.env` file is excluded from Git to prevent database passwords and JWT configuration from being uploaded to the repository.

GitHub repository secrets are also used for sensitive CI/CD configuration.

---

# Logging and Monitoring

HotelEase implements both logging and monitoring to improve application observability.

Winston provides structured application logging, while Morgan records HTTP request activity.

The `prom-client` package provides Prometheus-compatible performance metrics. These metrics allow HotelEase to monitor HTTP requests and business-related activity such as guest registrations and login attempts.

Together, logging and monitoring provide information that can be used to identify application errors, authentication failures and runtime behaviour.

---

# Troubleshooting

If HotelEase does not start correctly, first check the container status:

```bash
docker compose ps
```

View recent logs from all services:

```bash
docker compose logs --tail=50
```

To check only the Guest Service:

```bash
docker compose logs --tail=50 guest-service
```

To check the API Gateway:

```bash
docker compose logs --tail=50 api-gateway
```

If application code has been modified but the running container still uses an older version, rebuild the affected service.

For example:

```bash
docker compose build guest-service
docker compose up -d --no-deps guest-service
```

Check the API Gateway health endpoint:

```bash
curl http://localhost:8000/health
```

Check the frontend by opening:

```text
http://localhost:8080
```

---

# Project Summary

HotelEase demonstrates the adaptation of the original CloudEats application into a hotel reservation system for The Resign Hotel.

The application was redesigned using hotel-specific entities, services, APIs, database structures and user-interface elements instead of the original food-ordering domain.

The completed HotelEase system demonstrates microservices architecture, Docker containerisation, API Gateway routing, MySQL, MongoDB, Redis, JWT authentication, Role-Based Access Control, automated testing, CI/CD, structured logging and performance monitoring.

---

## Author

**Lakeishaa Mackender Edward**  
**Student ID: 0139381**
