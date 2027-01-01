# Webmaster Website Update Guide

Use this guide when a new webmaster needs to update the active brothers, executive committee, and headshots for a new rush.

## Overview

The website pulls brother and executive data from Supabase tables, but profile images are served from the local codebase at:

```text
public/brothers/
```

Each Supabase row has an `image_path` value, and the code turns it into a local image URL like:

```ts
`/brothers/${row.image_path}`;
```

That means the value in Supabase must exactly match a file name in `public/brothers/`.

## 1. Create New Supabase Tables

Create one new table for active brothers and one new table for executive committee.

Use a consistent naming pattern:

```text
actives-fall26
ecomm-fall26
```

For future terms, create new tables instead of editing old tables in place. Example:

```text
actives-spring27
ecomm-spring27
```

The current production tables are:

```text
actives-fall26
ecomm-fall26
```

## 2. Required Columns

### Active Brothers Table

The actives table should include:

| Column       | Type | Notes                                        |
| ------------ | ---- | -------------------------------------------- |
| `name`       | text | Full display name. Used for profile routes.  |
| `image_path` | text | Exact image file name in `public/brothers/`. |
| `pronouns`   | text | Example: `She/Her/Hers`.                     |
| `location`   | text | Example: `Sacramento, CA`.                   |
| `bio`        | text | Profile bio.                                 |
| `linkedin`   | text | Full LinkedIn URL, or blank if unavailable.  |
| `majors`     | text[] | One entry per major. Example: `{"Business Economics"}`. |
| `year`       | text | One of: `First`, `Second`, `Third`, `Fourth`, `Fifth`, `Masters`. |

`majors` and `year` drive the filters on the active brothers page. If either is
blank for a brother, that brother still appears in the grid but will not match
the corresponding filter, so fill both in for everyone.

`majors` is an array so double majors are filterable under each major. List
every major separately rather than as one combined string:

```text
{"Business Psychology","Cognitive Science: Design and Interaction"}
```

That brother then shows up under both `Business Psychology` and
`Cognitive Science: Design and Interaction`. Writing it as a single entry like
`{"Business Psychology and Cognitive Science"}` would instead create one
filter option that matches only that person.

Two rules keep the filter list clean:

- Spell a shared major identically for everyone. `Urban Studies and Planning`
  and `Urban Studies & Planning` become two separate filter options.
- Keep `year` to exactly the six values above. Anything else (for example
  `2nd` or `Sophomore`) renders as its own filter chip and looks broken.

List only majors here. Minors belong in the bio.

### Executive Committee Table

The ecomm table should include:

| Column       | Type            | Notes                                          |
| ------------ | --------------- | ---------------------------------------------- |
| `number`     | numeric/integer | Display order on the executive committee page. |
| `name`       | text            | Full display name. Used for profile routes.    |
| `position`   | text            | Example: `President`, `VP Brotherhood`.        |
| `image_path` | text            | Exact image file name in `public/brothers/`.   |
| `pronouns`   | text            | Example: `He/Him/His`.                         |
| `location`   | text            | Example: `San Diego, CA`.                      |
| `bio`        | text            | Profile bio.                                   |
| `linkedin`   | text            | Full LinkedIn URL, or blank if unavailable.    |
| `majors`     | text[]          | Same format as the actives table.              |
| `year`       | text            | Same allowed values as the actives table.      |

## 3. Upload Member Information

Upload the newest member information into the new Supabase tables.

Before uploading, check:

- Every required column exists.
- Every `name` is spelled exactly how it should appear on the site.
- Every `image_path` exactly matches a file in `public/brothers/`.
- LinkedIn values are full URLs, such as `https://www.linkedin.com/in/...`.
- Empty LinkedIn values are blank, not random placeholder text.
- Bios do not contain accidental extra quotes or broken line breaks.

Incomplete rows are safe to upload early. A member is hidden from the whole
site (grid, profile page, sitemap) until `name`, `image_path`, `pronouns`,
`location`, and `bio` are all filled in; executive rows also need `position`
and `number`. `linkedin`, `majors`, and `year` are optional. The rule lives in
`REQUIRED_TEXT_FIELDS` in `src/utils/members.ts`. If someone is missing from
the site, check their row for a blank field first.

This only checks that `image_path` is filled in, not that the file exists, so
still make sure every `image_path` matches a file in `public/brothers/`.

Example:

```text
Yathin Mrudul -> YathinMrudul
```

## 4. Crop And Replace Headshots

All headshots live in:

```text
public/brothers/
```

Recommended process:

1. Collect the newest headshots.
2. Crop every image consistently before adding it to the repo.
3. Use portrait-oriented crops because the site displays them in tall profile cards.
4. Rename each file to match the person's name with no spaces.

Recommended file format:

```text
FirstLast.jpg
```

Example:

```text
YathinMrudul.jpg
```

Then set the Supabase `image_path` value to the same file name:

```text
YathinMrudul.jpg
```

Do not include `/brothers/` in Supabase. The code adds that automatically.

## 5. Update The Code To Use The New Tables

Both table names live in one file:

```text
src/utils/chapterTables.ts
```

Edit the two constants and you are done. Every page, the sitemap, and the
per-brother page titles all read from here.

```ts
export const ACTIVES_TABLE = "actives-fall26";
export const ECOMM_TABLE = "ecomm-fall26";
```

To confirm nothing else still hardcodes a table name:

```bash
rg "actives-|ecomm-" src/
```

The only matches should be in `src/utils/chapterTables.ts`.

## 6. Confirm Image Fetching

The current site fetches image file names from Supabase, then loads local images from:

```text
public/brothers/
```

For example, if Supabase has:

```text
image_path = YathinMrudul.jpg
```

The website loads:

```text
/brothers/YathinMrudul.jpg
```

If an image is broken, check these first:

- The image exists in `public/brothers/`.
- The file name matches `image_path` exactly, including capitalization.
- The file extension matches exactly, such as `.jpg` vs `.jpeg` vs `.png`.
- The Supabase value does not include extra spaces.

## 7. Set the rush status and term

Edit `src/utils/rush.ts` and redeploy. Change the quoted value on this line to switch presets.

```ts
const status: RushStatus = "closed";
```

| Status | What visitors see |
| --- | --- |
| `"closed"` | A closed message and “Visit the rush website” link, with no interest form or contacts |
| `"coming soon"` | The upcoming term, Express interest form, and Rush details link, with no application wording or contacts |
| `"open"` | The term, week, interest form, rush website, and footer contacts |

Before choosing `"coming soon"`, set `season`, `interestFormUrl`, and `siteUrl`. Before choosing `"open"`, update `week` and `contacts`. Check both the displayed phone numbers and the `tel` values. Edit `presets` to customize the messages.

Recruitment links point to the rush website in every state. The About page plays `aboutVideo` in every state, so review that video when changing terms.

The footer copyright year is currently generated automatically:

```tsx
{
  new Date().getFullYear();
}
```

Still check the footer during local testing to make sure the year, terms link, and privacy link render correctly.

## 8. Update The Gallery

Refresh gallery photos each term so the site does not look stale.

Gallery image files live in:

```text
public/gallery/
```

The gallery image list lives in:

```text
src/utils/imageUtils.ts
```

When updating the gallery:

1. Add the new cropped/compressed images to `public/gallery/`.
2. Use simple names like `gallery1.png`, `gallery2.png`, or another consistent naming pattern.
3. Update `getGalleryImages()` in `src/utils/imageUtils.ts` so every new image path is listed.
4. Remove old image paths from `getGalleryImages()` if those files were deleted.
5. Check the home page and gallery page because both use gallery images.

Relevant pages:

```text
src/app/page.tsx
src/app/gallery/page.tsx
```

## 9. Test Locally

Run the site locally:

```bash
npm run dev
```

Then check:

- Home page president image loads.
- `/brothers/active` loads all active brothers.
- Each active brother profile page opens correctly.
- `/brothers/executive` loads the full executive committee in the right order.
- Each executive profile page opens correctly.
- LinkedIn buttons work where a LinkedIn URL exists.
- Footer rush contacts, email, and phone links are correct.
- Home page rush season text is current.
- Gallery images load on the home, recruitment, and gallery pages.
- No cards show broken images.

Also run:

```bash
npm run lint
```

## 10. Deployment Checklist

Before deploying:

- New Supabase actives table exists.
- New Supabase ecomm table exists.
- All rows were imported.
- All headshots were cropped and added to `public/brothers/`.
- Every `image_path` matches a local image file.
- Code references were updated to the new table names.
- Rush status, term, links, and contacts were reviewed in `src/utils/rush.ts`.
- Gallery images and `src/utils/imageUtils.ts` were updated.
- Local testing passes.
- Changes are committed and pushed.
