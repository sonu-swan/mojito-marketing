##problem 1


How I found it
The report said late-night leads were missing, so I opened digestWindow in server/lib/digest.js. The end time had +05:30, but the start time didn't. The README said the server runs on India time, but AWS Lambda uses UTC.

Cause
On a UTC server, "yesterday" started at 5:30 AM India time. Leads from midnight to 5:30 AM fell outside the window.

Fix
I added +05:30 to start and corrected the README note.

Test
I set the test's time zone to UTC and added a lead at 12:30 AM India time. The test failed before the fix and passed after it.


##problem 2