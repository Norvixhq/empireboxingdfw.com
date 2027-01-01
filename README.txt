EMPIRE BOXING DFW     /     RELEASE HANDOFF
December 31, 2026

Where everything goes
---------------------
Empire-Boxing-Production.zip contains the 70 public files. Extract its
contents to the publishing root. index.html, CNAME and .nojekyll sit
beside the city directories. No build or package installation is needed.

Empire-Boxing-Classic.zip is the review and maintenance copy. It contains
the same public site in website/ plus two GitHub Pages files in hosting/.
Keep Audit.html, Review.html, these notes and the SHA-256 inventory out
of the public folder. The standalone preview and mobile tester are
for review only. They are not deployment files.

Public domain and repository
----------------------------
www.empireboxingdfw.com
Norvixhq/empireboxingdfw.com
Default branch   main

Use Settings > Pages to confirm the publishing source and directory.
Do not assume the default branch publishes from the repository root.
Keep existing DNS and the CNAME for www.empireboxingdfw.com.
Before replacing public files, preserve the live commit for rollback.

Stage the production contents on a separate branch or staging host.
Retain repository history, host verification files and any required
deployment configuration. Review the file diff. The old nested backup
and duplicate mnt/ pages are excluded from this release. Avoid serving
copies of them under the public root.

Release checks
--------------
1. Check Home and Champion in desktop Chrome and iPhone Safari.
   Scroll until the belt is visible, stop scrolling and watch one
   5.4-second sequence. Try Pause, Replay, View layers, drag, the
   timeline and the footer Motion control.
2. Choose Near You, then a city. The Local landmarks jump appears
   below the city heading. Check directions and Avoid tolls, including
   a route from your current location. All routes lead to Plano.
3. Confirm booking drafts open in the intended apps with the correct
   program and duration. A draft does not reserve a session. Check
   prices, hours and contact details with the coach before launch.
4. Play the 1:41 highlight reel and full title fight on a web host.
   Check the map, external profiles and phone handoff on a device.
5. Check the mobile menu in both orientations, keyboard-only navigation,
   reduced motion and a narrow screen with enlarged text.

After publishing
----------------
Check HTTPS, the canonical hostname, each sitemap entry and the six
older .html paths. Test a missing URL for an HTTP 404 response. Confirm
the new card when sharing a link. The release review contains direct
links to the Google testing tools. Submit /sitemap.xml in Search Console.
The optional analytics loader uses the original GA4 property only on
https://www.empireboxingdfw.com after a visitor opts in through the
footer. A local preview must send no analytics.

If a critical route, playback or contact action fails after publication,
revert the release commit, let Pages redeploy, then check the homepage,
Contact, sitemap, custom domain and HTTPS again.

Maintenance
-----------
Every public page is an editable index.html. Shared presentation is in
site.css. site.js handles interactions, belt.js draws the belt, and
analytics.js handles the production-only visitor preference. Keep the
full-size gallery portrait assets/photos/13.webp unchanged because its
coordinates drive the belt artwork. The still fallback is assets/belt.webp.
The social share card is og-image.jpg. Verify both page copy and JSON-LD
when changing hours or prices. Update version query strings when changing
shared assets. Font licenses are included in assets/fonts/.

