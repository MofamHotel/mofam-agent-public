# mofam-hotel-sdk

Official JavaScript SDK for Mofam Hotel & Apartments in Osogbo, Osun State, Nigeria.

- npm: https://www.npmjs.com/package/mofam-hotel-sdk
- Docs: https://mofamhotelandapartment.com/sdk
- Source: https://github.com/MofamHotel/mofam-agent-public/tree/main/sdk

## Install

```bash
npm install mofam-hotel-sdk
```

## Usage

```js
import { MofamClient } from "mofam-hotel-sdk";

const client = new MofamClient();
const hotel = await client.getHotel();
const rooms = await client.listRooms({ guests: 2, limit: 5 });
const availability = await client.checkAvailability({
  checkIn: "2026-12-20",
  checkOut: "2026-12-22",
  guests: 2,
});

console.log(hotel.data.name, rooms.data, availability.bookingUrl);
```

Booking handoff and contact handoff:

```js
const job = await client.createBookingHandoff(
  { checkIn: "2026-12-20", checkOut: "2026-12-22", guests: 2 },
  { idempotencyKey: "stay-2026-12-20-2-guests" }
);

const status = await client.getJob(job.jobId);

const contact = await client.sendContact(
  { name: "Ada Guest", email: "ada@example.com", message: "Do you have parking?" },
  { idempotencyKey: "inquiry-ada-2026-12-16" }
);
```

The SDK does not create or confirm reservations. Live availability and payment happen on https://mofamhotelandapartment.com/booking or by phone at +234 (706) 920-6935.

- Docs: https://mofamhotelandapartment.com/sdk
- REST API: https://mofamhotelandapartment.com/api
- OpenAPI: https://mofamhotelandapartment.com/openapi.json
- Repository: https://github.com/MofamHotel/mofam-agent-public
