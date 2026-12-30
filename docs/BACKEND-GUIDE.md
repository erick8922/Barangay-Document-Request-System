# Gabay sa Backend: Barangay Document Request System

## 1. Ano ang backend?

Ang backend (`server/`) ang "utak" ng system. Tumatanggap ito ng **request**, tine-check kung tama at kung may pahintulot, kumukuha o nagse-save sa database, at nagbabalik ng **JSON**.

```
Thunder Client / React  →  Express API (server)  →  Prisma  →  MySQL (XAMPP)
                        ←        JSON response   ←
```

## 2. Mga folder at file

```
server/
├── .env                 mga sikreto at settings (HINDI ina-upload sa GitHub)
├── .env.example         halimbawa ng .env, walang totoong sikreto
├── package.json         listahan ng libraries at commands
├── tsconfig.json        settings ng TypeScript
├── prisma/
│   ├── schema.prisma    disenyo ng mga table
│   ├── migrations/      history ng pagbabago sa database
│   └── seed.ts          panimulang data (document types at admin)
└── src/
    ├── index.ts         pinapaandar ang server
    ├── app.ts           binubuo ang Express app
    ├── config/          env.ts (settings), prisma.ts (koneksyon sa database)
    ├── routes/          anong URL ang pupunta sa anong function
    ├── middleware/      bantay: login, role, 404, errors
    ├── validators/      rules ng tamang input (Zod)
    ├── controllers/     tumatanggap ng request at nagpapadala ng response
    ├── services/        mga rule ng system at database queries
    ├── types/           hugis ng data sa TypeScript
    └── utils/           AppError.ts, validate.ts
```

**Para madaling tandaan:**

| Folder | Parang sa barangay hall |
|---|---|
| routes | Nagtuturo kung saang window pupunta |
| middleware | Guard na nagche-check ng ID |
| validators | Tumitingin kung kumpleto ang form |
| controllers | Staff sa window na kumakausap sa iyo |
| services | Staff sa likod na gumagawa ng trabaho |
| Prisma + MySQL | Filing cabinet |

## 3. Ano ang nangyayari sa `npm run dev`

1. Pinapatakbo ng `tsx` ang `src/index.ts` at nagre-restart kapag may binago ka.
2. Nilo-load ang `app.ts` at ang mga ginagamit nito.
3. Binabasa at tine-check ng `config/env.ts` ang `.env`. Kapag may mali, hihinto agad ang server.
4. Inaayos ng `app.ts` ang pagkakasunod-sunod:
   - `cors` (payagan ang React na tumawag)
   - `express.json()` (basahin ang JSON na ipinadala)
   - mga route sa `/api`
   - `notFound` (walang tumugmang route)
   - `errorHandler` (huli sa lahat, sumasalo ng errors)
5. Nakikinig na ang server sa port 5000.

## 4. Halimbawa: pag-register ng resident

`POST /api/residents` na may token at JSON ng resident.

| Hakbang | File | Ginagawa |
|---|---|---|
| 1 | `app.ts` | Binabasa ang JSON body |
| 2 | `routes/index.ts` | Nakita ang `/residents`, kaya dadaan muna sa `authenticate` |
| 3 | `middleware/auth.middleware.ts` | Tine-check ang token. Kung wala o mali: **401** |
| 4 | `routes/resident.routes.ts` | `POST /` papunta sa `createResident` |
| 5 | `controllers/resident.controller.ts` | Tinatawag ang `validate()` |
| 6 | `validators/resident.validator.ts` | Mga rule ng Zod. Kung mali: **400** |
| 7 | `services/resident.service.ts` | `prisma.resident.create()` |
| 8 | MySQL | Sine-save. Kung duplicate: **400** |
| 9 | controller | Nagbabalik ng **201** at ng data |

Ganito rin ang daloy ng document types, requests at users.

## 5. Paano gumagana ang login

1. `POST /api/auth/login` na may username at password.
2. Hinahanap ang user sa database.
3. Kinukumpara ng `bcrypt` ang password sa naka-save na **hash**. Hindi naka-save ang totoong password.
4. Kapag tama, gumagawa ng **JWT token** na may expiry (8 oras).
5. Ipinapadala mo ang token sa bawat request: `Authorization: Bearer <token>`.
6. Ang `authenticate` ang tumitingin kung **sino** ka. Ang `authorize` ang tumitingin kung **ano ang puwede** mo.

| Role | Puwede |
|---|---|
| STAFF | Residents, requests, tumingin ng document types |
| ADMIN | Lahat, kasama ang users at pagbabago ng document types |

## 6. Database at relationships

```
residents (1) ───── (many) document_requests (many) ───── (1) document_types

users  (para sa login)
```

- Ang isang resident ay puwedeng may **maraming** request.
- Ang isang document type ay puwedeng gamitin sa **maraming** request.
- Magkakakonekta sila gamit ang foreign keys na `residentId` at `documentTypeId`.
- `onDelete: Restrict`: hindi mabubura ang resident o document type na may request.

## 7. Status ng request

```
PENDING → APPROVED → RELEASED
PENDING → REJECTED   (kailangan ng dahilan)
```

Ang `PENDING` lang ang puwedeng i-edit o burahin. Nasa `services/request.service.ts` ang mga rule na ito.

Ang `requestNo` (halimbawa `DR-2026-0001`) ay hindi naka-save sa database. Binubuo ito mula sa taon at `id`.

## 8. Mga status code

| Code | Ibig sabihin | Halimbawa |
|---|---|---|
| 200 | OK | Nakuha o na-update |
| 201 | Nagawa | Bagong resident |
| 204 | Tagumpay, walang ibabalik | Nabura |
| 400 | Mali ang input o bawal sa rule | Kulang ang pangalan |
| 401 | Hindi naka-login | Walang token |
| 403 | Naka-login pero bawal | Staff sa `/users` |
| 404 | Wala | Maling id o URL |
| 500 | Error sa server | Hindi inaasahang problema |
| 503 | Hindi available | Naka-off ang MySQL (health check) |

## 9. Listahan ng endpoints

| Endpoint | Methods |
|---|---|
| `/api/health` | GET |
| `/api/auth/login` | POST |
| `/api/auth/me` | GET |
| `/api/residents`, `/api/residents/:id` | GET, POST, PUT, DELETE |
| `/api/document-types`, `/api/document-types/:id` | GET, POST, PUT, DELETE |
| `/api/requests`, `/api/requests/:id` | GET, POST, PUT, DELETE |
| `/api/requests/:id/status` | PATCH |
| `/api/users`, `/api/users/:id` | GET, POST, PUT, DELETE |

POST ay sa listahan (`/api/residents`); PUT at DELETE ay sa may `:id`.

## 10. Mga posibleng tanong sa defense

**Bakit TypeScript?** Nahuhuli ang maling uri ng data bago pa patakbuhin ang code.

**Ano ang mangyayari kung mali ang type ng isang field?** Ang Zod ang tumatanggi habang tumatakbo at nagbabalik ng 400. Ang TypeScript naman ay tumutulong habang nagsusulat ng code.

**Bakit hiwalay ang controller at service?** Ang controller ay para sa request at response. Ang service ay para sa rules at database. Mas madaling hanapin at ayusin.

**Saan ang server-side search at pagination?** Sa `list...` functions sa services, gamit ang query na `?search=&page=&limit=`.

**Ano ang migration?** Record ng pagbabago sa database, para magawa rin ng ka-group mo ang parehong tables.

## 11. Practice: baguhin ang code nang live

**Halimbawa:** gawing minimum na 10 characters ang purpose.

1. Buksan ang `src/validators/request.validator.ts`.
2. Sa `purpose`, palitan ang `.min(5, ...)` ng `.min(10, "Purpose must be at least 10 characters")`.
3. I-save, mag-POST ng maikling purpose, at dapat **400**.
4. Ibalik sa dati pagkatapos.

## 12. Mga madalas na command (sa `server` folder)

| Command | Gamit |
|---|---|
| `npm run dev` | Paandarin habang gumagawa |
| `npm run typecheck` | Hanapin ang TypeScript errors |
| `npm run build` at `npm start` | I-compile at patakbuhin |
| `npm run db:migrate` | I-apply ang pagbabago sa schema |
| `npm run db:seed` | Maglagay ng panimulang data |
| `npm run db:studio` | Tingnan ang database sa browser |

Bago patakbuhin ang system, siguraduhing naka-**Start** ang MySQL sa XAMPP.
