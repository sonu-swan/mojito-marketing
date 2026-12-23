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


## Problem 3: Leads list takes several seconds to load

How I found it
The report said the list became slow as leads increased. I looked at the GET /api/leads route in server/app.js and saw database queries inside a loop. I used AI help to find the fix.

Cause
The route ran one query for the list and then up to two more for every lead (owner name and notes count). The README says each query takes about 10 ms, so a few hundred leads took several seconds.

Fix
I replaced the loop with one query that gets the leads, owner names and notes counts together.

Test
The test counts the database queries for 20 leads. It expects only 2 and also checks that the owner name and notes count are still correct.


## Problem 4: Sales manager can see Accounts leads

How I found it
The report said a sales manager could see Accounts leads. I checked server/lib/access.js, which decides who sees what. I used AI help to find the cause and the fix.

Cause
Managers were treated like admins and got every lead. Also, opening a lead or adding a note by its ID did not check the team at all.

Fix
Managers now get only their own team's leads. The open-lead and add-note routes use the same rule and return 404 for other teams.

Test
The test signs in as a sales manager and checks the list, opening an Accounts lead and adding a note to it. While I was fixing this, the test failed because the lead could still be opened by ID.

Not fixed
There is no real login. The server trusts the user ID sent by the browser.


## Problem 5: Notes are empty after the latest migration

How I found it
The report pointed to the latest migration, so I read 003_notes_content.sql. I used AI help to find the cause and the fix.

Cause
Migration 003 added an empty content column, but copied text only where content was NOT NULL. No row matched, so nothing was copied.

Fix
I added migration 004 to copy the old notes into content. I also updated seed.js to fill content. I did not edit 003 because it already ran in production.

Test
The test adds a note before migration 003, runs the remaining migrations and checks that the text is still there.


## Problem 6: Duplicate lead and thank-you email

How I found it
Users said they got the thank-you message twice. The README says mobile users often tap Send more than once. I read the POST /api/leads route and used AI help to find the fix.

Cause
The form sends a submission_id, but the server never checked it. Every repeat created a new lead and sent a new email.

Fix
Migration 005 makes submission_id unique. The server saves the lead first and sends the email only for a new lead. For old repeats, it keeps the leads and only clears the repeated id.

Test
The test sends the same form three times at once and expects one lead and one email.

Not fixed
If the email fails, the lead is saved but the email is not sent again.