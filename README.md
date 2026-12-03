This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Trackd Community

The community route is authenticated and still uses the existing database access gate. Do not make it public while this work is being verified.

### Run locally

1. Install the dependencies with `npm install`.
2. Configure the same Supabase URL and public key used by the rest of the app.
3. Start the app with `npm run dev`, sign in, and open `/community`.
4. Staff accounts can open `/community/admin` to review reports, restrictions, AutoMod rules, and recent staff actions.

The channel interface uses the room RPCs for refreshed message snapshots, presence, unread counts, the mention inbox, pins, blocking, and staff actions. Existing message sending, editing, deletion, reactions, mention autocomplete, and AutoMod flows remain in place.

### Database migration status

The linked Supabase project was inspected in the Dashboard. Its `trackd_community` schema already contains the presence table and the community database routines used by this interface, including room snapshots, directory/unread data, inbox, pins, blocks, moderation commands, and admin data/commands. No additional SQL needs to be run for this code update. The project migration-history screen is empty, so do not treat it as evidence that manually applied SQL is absent, and do not replay earlier community SQL. Community access remains behind the existing authenticated access gate.

### Verification

`npx tsc --noEmit`, the community ESLint check, and `npm run build` pass. ESLint reports four existing `<img>` optimization warnings in community components. The build verifies the app code; it does not verify a Supabase schema or deployment.
