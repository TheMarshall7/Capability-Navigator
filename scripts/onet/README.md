# O*NET career data

`src/lib/assessment/career-onet.ts` is generated from the O*NET database (CC BY 4.0,
https://www.onetcenter.org/license_db.html). It gives careers a Holland code and work-style
ratings from real job data.

To regenerate (e.g. when a new O*NET release comes out):

1. Download these text files from https://www.onetcenter.org/database.html (Text format) into a
   folder: `Occupation Data.txt`, `Alternate Titles.txt`, `Sample of Reported Titles.txt`,
   `Interests.txt`, `Work Styles.txt`.
2. `npx tsx scripts/onet/match.ts <folder>`: matches careers to occupations by title and writes
   `<folder>/matches.json`.
3. `npx tsx scripts/onet/build.ts <folder> src/lib/assessment/career-onet.ts`: cross-checks each
   match against the career's own interest tags, applies the hand-checked exclusion list
   (`DENY`) and writes the data file. Review the "dropped" list it prints.
4. Update `ONET_VERSION` text in the header if the release changed.
