# MediSlot – Set B

## Setup
1. Start MongoDB locally or create an Atlas database.
2. In `backend`, copy `.env.example` to `.env`, set MONGO_URI and a private JWT_SECRET. Run `npm install` then `npm start`.
3. In `frontend`, copy `.env.example` to `.env`, run `npm install` then `npm run dev`.
4. Seed at least three Doctor documents in MongoDB Compass. Example fields: name, specialization, consultationFee, isAvailable.
5. Create a doctor account manually in the User collection with a bcrypt-hashed password and role `doctor`; create the corresponding Doctor record.

## API
Base URL: `/api/v1`. Register: POST `/auth/register`; login: POST `/auth/login`; doctors: GET `/doctors`; booking: POST `/appointments`; my bookings: GET `/appointments/my`; cancellation: PATCH `/appointments/:id/cancel`; doctor availability: PATCH `/doctors/:id`; visit status: PATCH `/appointments/:id/status`.

## Richardson Maturity Model
Level 2: the API uses resource-based URLs and standard HTTP methods/status codes. It does not implement hypermedia controls, so it does not reach Level 3.

## Lazy-loading bundle measurement
| Build | Main JS bundle size |
|---|---:|
| Before lazy loading | Record from your own baseline build |
| After lazy loading | Record from `npm run build`; DoctorPanel should be a separate chunk |

## Cache response-time measurement
| Request | MISS 1 | MISS 2 | MISS 3 | Average |
|---|---:|---:|---:|---:|
| GET /doctors | Fill from Postman | | | |
| Request | HIT 1 | HIT 2 | HIT 3 | Average |
|---|---:|---:|---:|---:|
| GET /doctors | Fill from Postman | | | |
Interpretation: HIT requests should generally be faster because the response is served from memory rather than MongoDB.

## Scaling analysis
With three instances, each node-cache is separate, so instances can serve stale or inconsistent doctor lists; use Redis shared cache with invalidation. In-process EventEmitters are also instance-local, so use a shared message broker/queue such as RabbitMQ or Redis Streams for reminders. Two instances can both pass the slot-clash read before either inserts; enforce a database-level unique booking strategy/transaction or atomic reservation lock. Stateless API instances should keep shared state in external services, not process memory.

## Evidence to capture
Capture your own Postman 201 and 409 responses, X-Cache MISS/HIT headers and timings, browser build output with DoctorPanel chunk, Slow 3G Network tab, appointment card filters, reminder logs, and a saved MongoDB Appointment document. Do not invent measurement values or screenshots.

# MediSlot – Set B

## Setup
1. Start MongoDB locally or create an Atlas database.
2. In `backend`, copy `.env.example` to `.env`, set MONGO_URI and a private JWT_SECRET. Run `npm install` then `npm start`.
3. In `frontend`, copy `.env.example` to `.env`, run `npm install` then `npm run dev`.
4. Seed at least three Doctor documents in MongoDB Compass. Example fields: name, specialization, consultationFee, isAvailable.
5. Create a doctor account manually in the User collection with a bcrypt-hashed password and role `doctor`; create the corresponding Doctor record.

## API
Base URL: `/api/v1`. Register: POST `/auth/register`; login: POST `/auth/login`; doctors: GET `/doctors`; booking: POST `/appointments`; my bookings: GET `/appointments/my`; cancellation: PATCH `/appointments/:id/cancel`; doctor availability: PATCH `/doctors/:id`; visit status: PATCH `/appointments/:id/status`.

## Richardson Maturity Model
Level 2: the API uses resource-based URLs and standard HTTP methods/status codes. It does not implement hypermedia controls, so it does not reach Level 3.

## Lazy-loading bundle measurement
| Build | Main JS bundle size |
|---|---:|
| Before lazy loading | Record from your own baseline build |
| After lazy loading | Record from `npm run build`; DoctorPanel should be a separate chunk |

## Cache response-time measurement
| Request | MISS 1 | MISS 2 | MISS 3 | Average |
|---|---:|---:|---:|---:|
| GET /doctors | Fill from Postman | | | |
| Request | HIT 1 | HIT 2 | HIT 3 | Average |
|---|---:|---:|---:|---:|
| GET /doctors | Fill from Postman | | | |
Interpretation: HIT requests should generally be faster because the response is served from memory rather than MongoDB.

## Scaling analysis
With three instances, each node-cache is separate, so instances can serve stale or inconsistent doctor lists; use Redis shared cache with invalidation. In-process EventEmitters are also instance-local, so use a shared message broker/queue such as RabbitMQ or Redis Streams for reminders. Two instances can both pass the slot-clash read before either inserts; enforce a database-level unique booking strategy/transaction or atomic reservation lock. Stateless API instances should keep shared state in external services, not process memory.

## Evidence to capture
Capture your own Postman 201 and 409 responses, X-Cache MISS/HIT headers and timings, browser build output with DoctorPanel chunk, Slow 3G Network tab, appointment card filters, reminder logs, and a saved MongoDB Appointment document. Do not invent measurement values or screenshots.
