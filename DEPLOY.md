# Deploying for free, from a phone

Everything below is done in a mobile browser and uses free plans that did not ask for a card when this was written (December 2026). Check each sign-up page, because terms change.

## 1. Collect three values

1. **Gemini key**: open https://aistudio.google.com/apikey and create a key.
2. **Database URL**: at https://supabase.com create a new project and note the database password. Tap **Connect**, choose **Transaction pooler** and copy the URL (port 6543). Put your password where it says `[YOUR-PASSWORD]`. Use a new project, so no old tables with the same names get in the way.
3. **JWT secret**: any random string of 40 or more letters and numbers. A password manager's generator works.

Optional: a Tavily key from https://tavily.com for company research.

## 2. Backend on Vercel

1. Sign up at https://vercel.com with GitHub (Hobby plan).
2. **Add New > Project**, import `interview-prep-agent`.
3. Set **Root Directory** to `backend`. Framework should show FastAPI (or "Other").
4. Add environment variables: `JWT_SECRET_KEY`, `GEMINI_API_KEY`, `DATABASE_URL`, and `TAVILY_API_KEY` if you have one.
5. Deploy. Open the address it gives you. You should see `{"status":"ok"}`.

## 3. Frontend on Vercel

1. **Add New > Project** and import the same repository again.
2. Set **Root Directory** to `frontend` (framework: Vite).
3. Add `VITE_API_URL` with the backend address from step 2, with no slash at the end.
4. Deploy and copy this second address.

## 4. Connect the two

1. In the backend project, **Settings > Environment Variables**, add `ALLOWED_ORIGINS` with the frontend address, with no slash at the end.
2. **Deployments**, open the menu on the latest one and tap **Redeploy**.

## 5. Check it

Sign up on the frontend, upload a resume, start an interview and send one answer. If something fails, the backend project's **Logs** tab shows why. Add the frontend link to the README only after this works.

Note: the Gemini free tier may use what you send to improve Google's models. Tell anyone you share the link with, and do not upload other people's resumes.
