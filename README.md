# The Amin Games

The public table is at `/`. Open `/?tv` on a dedicated screen, or cast the TV tab from Chrome. Use `/?admin` for the league portal and the QR code for phones. A valid AMIN_ADMIN code creates a signed, HTTP-only session for 12 hours. Sign out on shared devices. Rotate the secret on the API host and redeploy to invalidate sessions.

Record each round once. Select a win, draw or loss for each participant. A second tap clears a selection. A blank entry means the player sat out. The API rebuilds standings from the result history and gives equal ranks to equal points. Undo removes the last round. Buzzers have no effect on points.

## Hosting

The app has one shared league. The worker in app/api/game/route.ts uses the DB binding and AMIN_ADMIN secret. The Render web service builds the React client and forwards game requests to that worker, so both URLs use the same persistent database. No secrets are required in Git or Render. Keep the API host active.

Run npm ci --include=dev with Node 22.22 or later, then node league.test.cjs and node render-build.mjs. Start with node render-server.mjs. The server uses PORT or 10000. Use render.yaml to deploy on Render.

The Render build uses the React client and Node server. The Worker route, schema and SQL are included for reference and league tests. Worker changes must be deployed separately on the existing API host.

## Family quiz

Deploy the game API before the Render client. The host sees the pack selector when the API advertises quizReady. Choose Buzzer or A B C D, a pack and 1–10 rounds. Review the question and answer privately on /?admin before starting the countdown. Cast /?tv on a separate screen. The host still judges and confirms points.

For optional Claude generation set ANTHROPIC_API_KEY as a secret and ANTHROPIC_MODEL to an enabled Messages model on the API host. No key belongs in the Render bundle. Check generated facts and swap unsuitable questions before starting. Flags and maths always use built-in content. Easy drawing cycles through illustrated clues. Challenge drawing, Hangman and charades can use Claude. Without configuration or on a provider failure the server uses built-in content.
