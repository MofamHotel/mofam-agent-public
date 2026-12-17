# mofam-hotel-cli

Command line interface for Mofam Hotel & Apartments in Osogbo, Osun State, Nigeria.

- npm: https://www.npmjs.com/package/mofam-hotel-cli
- Docs: https://mofamhotelandapartment.com/cli
- Source: https://github.com/MofamHotel/mofam-agent-public/tree/main/cli

## Run

```bash
npx -y mofam-hotel-cli hotel
```

Or from a repository clone:

```bash
node cli/index.js hotel
```

## Commands

```bash
mofam-hotel hotel
mofam-hotel rooms --guests 2 --limit 5
mofam-hotel room standard-room
mofam-hotel availability --checkin 2026-12-20 --checkout 2026-12-22 --guests 2
mofam-hotel book --checkin 2026-12-20 --checkout 2026-12-22 --guests 2
mofam-hotel contact --name "Ada Guest" --email "ada@example.com" --message "Do you have parking?"
mofam-hotel ask "What rooms fit 2 guests?"
mofam-hotel docs
mofam-hotel mcp
```

Use `--json` for compact JSON and `--base-url` or `MOFAM_API_BASE_URL` to target another deployment.

The CLI does not create or confirm reservations and does not send or store messages. Live availability and payment happen on https://mofamhotelandapartment.com/booking or by phone at +234 (706) 920-6935.

- Docs: https://mofamhotelandapartment.com/cli
- REST API: https://mofamhotelandapartment.com/api
- Repository: https://github.com/MofamHotel/mofam-agent-public
