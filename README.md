# Morgonrost

En webbutik för ett påhittat kafferosteri, byggd som portfolioprojekt. Fokus ligger på det en riktig e-handel behöver: filter som går att dela som länk, en varukorg som klarar flikar och omladdningar, en kassa med validering och moms, ett lager som inte kan översäljas, inloggning, tillgänglighet och tester.

**Live:** https://morgonrost.onrender.com (demokonto `demo@morgonrost.test` / `kaffe1234`)

> Det här är en demobutik. Inga betalningar görs och inga varor skickas. Sidan ligger på Renders gratisnivå och kan ta upp till en minut att vakna efter en stunds inaktivitet.

![Startsidan](docs/startsida.png)

| Produktlista med filter | Kassa |
| --- | --- |
| ![Produktlistan](docs/produkter.png) | ![Kassan](docs/kassa.png) |

## Funktioner

**Handla**
- Produktlista med filter för kategori, rostgrad, ursprung, pris och rea, med sortering och sidor. Filtren ligger i URL:en, så en filtrerad lista går att dela och bakåtknappen fungerar. Varje filter visar hur många träffar det ger.
- Sökning med förslag medan man skriver. Den tål accenter och stora bokstäver och går att styra med tangentbordet.
- Produktsidor med bildgalleri, val av storlek och malning, lagerstatus ("Bara 3 kvar"), recensioner och liknande produkter.
- Ljust och mörkt läge. Sidan följer datorns inställning, och en knapp i sidhuvudet byter.
- Varukorg som sparas i webbläsaren och hålls i synk mellan flikar. När man lägger till något öppnas en panel som visar hur mycket som saknas till fri frakt.

**Kassa och order**
- Kassa i fyra steg med validering per fält och en felsammanfattning som får fokus och länkar till varje fel.
- Moms per momssats: 6 % på kaffe, 25 % på utrustning och frakt. Rabattkoden `VALKOMMEN10` räknas per rad så att momsen blir rätt.
- Servern räknar alltid om priserna. Lagret minskas i samma transaktion som ordern skapas, med villkoret `quantity >= antal`, så två kunder kan aldrig köpa den sista påsen samtidigt. Artiklarna låses alltid i samma ordning, så att två köp inte kan fastna i varandra. Det finns tester för båda fallen.
- Orderbekräftelse via en lång slumpad länk, så att gäster kan se sin order utan konto.

**Konto**
- Skapa konto, logga in och logga ut. Lösenord hashas med scrypt. Sessionen är en slumpad token i en httpOnly-cookie, och databasen sparar bara tokenens hash.
- På Mina sidor finns orderhistoriken. Namn och e-post fylls i automatiskt i kassan.
- Inloggningen avslöjar inte vilka e-postadresser som har konto, och omdirigeringen efter inloggning tillåter bara adresser på den egna sajten.

**Kvalitet**
- Tillgänglighet (mål WCAG 2.1 AA): semantisk HTML, länk för att hoppa till innehållet, synligt fokus, ARIA-combobox för sökningen och `aria-live` för ändringar. Filtren är ett vanligt formulär och fungerar utan JavaScript. Varje end-to-end-körning kontrollerar sju sidor med axe.
- SEO: metadata per sida, JSON-LD för produkter, `sitemap.xml`, `robots.txt` och delningsbild (Open Graph). Okända produkter ger en riktig 404.
- Prestanda: produktkatalogen ligger i koden, så alla sidor förrenderas. Bara det som verkligen är dynamiskt, som lagersaldo och inloggning, strömmas in (Partial Prerendering).

## Teknik

| | |
| --- | --- |
| Ramverk | Next.js 16 (App Router, Server Actions, Cache Components/PPR), React 19 |
| Språk | TypeScript |
| Styling | Tailwind CSS 4 |
| Databas | PostgreSQL med Prisma |
| Validering | Zod, samma schema i webbläsaren och på servern |
| Tester | Vitest (enhets- och integrationstester mot riktig Postgres), Playwright och axe |
| CI | GitHub Actions: lint, typer, tester, bygge och end-to-end |

### Viktiga val

- **Lagret fyller på sig självt.** Butiken får aldrig några leveranser, så en artikel som ingen har köpt på ett dygn går tillbaka till sitt startsaldo. Antalet ordrar och nya konton per besökare är begränsat.
- **Bilderna är färdiga filer.** De finns i de storlekar som sidan använder, så servern behöver inte skala om något. Det passar en liten gratisserver.
- **Katalogen ligger i kod, lager och ordrar i databasen.** Produkter ändras sällan och kan då förrenderas och typkontrolleras. Saldon och ordrar ändras hela tiden och ligger i Postgres.
- **Priser i öre som heltal.** Inga flyttalsfel i summor och moms.
- **Varukorgen ligger i klienten.** Den är snabb och kräver inget konto. Servern litar aldrig på den: den läser bara vilka artiklar och hur många, och räknar sedan om allt.
- **Ingen Docker krävs.** Lokalt används [embedded-postgres](https://github.com/leinelissen/embedded-postgres), som startar automatiskt med `npm run dev`. Testerna startar en egen, tillfällig databas.

## Kom igång

Kräver Node.js 22 eller senare.

```bash
npm install
npm run setup   # skapar .env, migrerar och fyller databasen
npm run dev     # startar databasen och Next.js på http://localhost:3000
```

Demokonto: `demo@morgonrost.test` / `kaffe1234`

### Tester

```bash
npm test            # Vitest: varukorg, filter, kassa och order mot en tillfällig Postgres
npm run test:e2e    # Playwright: köpflödet på dator och mobil, plus axe-kontroller
npm run lint
npm run typecheck
```

## Produktbilderna

Alla bilder är 3D-renderingar, och påsarnas tryck ritas från produktkatalogen. Solens höjd på påsen visar rostgraden. En ny kaffesort får en bild så här ([Blender](https://www.blender.org) 5.3 och ett Nvidia-kort med OptiX behövs):

```bash
npx tsx scripts/bilder/etiketter.ts tmp/tryck                            # 1. trycket som PNG
blender -b -P scripts/bilder/rendera.py -- tmp/tryck tmp/bilder          # 2. rendering
npx tsx scripts/bilder/webp.ts tmp/bilder                                # 3. WebP i rätt storlekar
```

## Driftsättning

`render.yaml` sätter upp en webbtjänst på [Render](https://render.com) ("New → Blueprint"). Databasen ligger hos [Neon](https://neon.tech), vars gratisdatabaser inte stängs av efter 30 dagar som Renders. Klistra in Neons direkta adress (utan `-pooler`) som `DATABASE_URL`. Migrationerna och lagersaldot körs vid varje bygge. `CLIENT_IP_HEADER` pekar ut sidhuvudet där proxyn skriver besökarens adress. Seedningen skriver aldrig över befintlig data.

Fungerar även med andra värdar och databaser (t.ex. Vercel). Sätt `DATABASE_URL` och kör `npx prisma migrate deploy && npm run db:seed` en gång.

## Projektstruktur

```
src/
  app/            sidor, server actions, sitemap, robots och delningsbild
  components/     UI uppdelat per område (cart, checkout, product, listing, layout, account, order)
  lib/            affärslogik utan UI: katalog, varukorg och priser, filter, kassa, order, inloggning
prisma/           schema, migrationer och seed
scripts/          lokal databas, setup, skärmbilder och produktbilder
tests/unit/       Vitest
tests/e2e/        Playwright
```

## Vad som inte finns (än)

- **Riktig betalning.** Betalsätten är bara demo. Nästa steg vore Stripe Checkout med webhooks som markerar ordern betald.
- **Engelska.** All text är på svenska.
- **Administration.** Ingen adminpanel för ordrar och lager. Status ändras direkt i databasen.
- **Mejl.** Ingen orderbekräftelse skickas.
