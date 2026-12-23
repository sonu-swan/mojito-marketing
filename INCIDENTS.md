##problem 1


How I found it
The report said late-night leads were missing, so I opened digestWindow in server/lib/digest.js. The end time had +05:30, but the start time didn't. The README said the server runs on India time, but AWS Lambda uses UTC.

Cause
On a UTC server, "yesterday" started at 5:30 AM India time. Leads from midnight to 5:30 AM fell outside the window.

Fix
I added +05:30 to start and corrected the README note.

Test
I set the test's time zone to UTC and added a lead at 12:30 AM India time. The test failed before the fix and passed after it.


## Problem 2: "Leads today" counter drops to zero

How I found it
The report said it happens only on the live site. I checked how the counter is stored in server/app.js and compared it with the production notes in the README. I used AI help to find the cause and the fix.

Cause
The count was kept in the server's memory. The live site runs several copies of the server, so each had its own count, and it was lost when a copy shut down.

Fix
/api/stats now counts today's leads (India time) from the database, so every copy gives the same answer.

Test
The test puts leads straight into the database and expects the counter to include only today's lead.