# Ellie Coburn Photography

The website for Ellie Coburn Photography, San Diego: portfolio, pricing, and online booking.

Built with Next.js. Bookings are stored in Postgres, retainers are paid through Stripe Checkout, and confirmation emails go out through Resend.

## How booking works

| Session kind | How it's booked |
| --- | --- |
| Family, love, engagement, maternity, senior | One evening slot a day, starting 75 minutes before that day's San Diego sunset (worked out in `lib/sun.ts`, no API) |
| Newborn, studio, branding, headshots, cake smash | Fixed daytime start times |
| Births | By due month, two births a month |
| Weddings, elopements, homecomings | By date; one wedding a month, and an event takes the whole day |

1. The client picks a session, then a date the calendar shows as open.
2. The date is held for 30 minutes while they pay the retainer on Stripe.
3. Stripe confirms the payment (webhook, or the return page, whichever is first), the booking becomes **confirmed**, and both the client and Ellie get an email.
4. If they back out of checkout, the hold is released.

Without a Stripe key, the same form sends Ellie an unpaid booking request instead.

A unique database index stops two people holding the same slot at once.

## Where to change things

- **Prices, collections, FAQs, retainers:** `lib/content.ts`
- **Working days, times, monthly limits, how long before sunset:** `lib/schedule.ts`
- **Story categories and gallery order:** `lib/stories.ts`
- **Photo descriptions (alt text):** `lib/photos.ts`
- **Days off and the booking list:** `/admin` on the live site (password is `ADMIN_PASSWORD`)

## Running it

```bash
npm install
npm run dev
```

With no environment variables set, it runs locally: bookings are saved to `.data/store.json` and emails are printed to the terminal.

## Going live

1. Copy `.env.example` to your host's environment settings and fill it in.
2. Create the tables: `DATABASE_URL=... npm run db:schema`
3. In Stripe, add a webhook to `https://<your-domain>/api/stripe/webhook` for `checkout.session.completed` and `checkout.session.expired`, and put its signing secret in `STRIPE_WEBHOOK_SECRET`.
4. Deploy (Vercel works without extra setup).

Old Squarespace links (`/investment`, `/meet-ellie`, `/birthphotography`, `/family-stories`, and so on) redirect to their new pages, so existing links and search results keep working.

## Type and color

- Schibsted Grotesk throughout, self-hosted.
- Sand `#DFD8CE` (the old site's background), ink `#2B2320`, and the logo's mustard `#A07A2C` and bronze `#8C714A`.
- The logo in `public/logo.svg` and `components/logo-paths.ts` was traced from the original artwork.
