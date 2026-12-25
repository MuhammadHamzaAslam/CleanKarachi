# Backend ko Google Cloud Run par deploy karna

Sab kuch browser mein hota hai. Computer par kuch install nahi karna. Pehli bar mein taqreeban 15 se 20 minute lagte hain.

## 1. Google Cloud project

1. https://console.cloud.google.com kholein aur login karein.
2. Upar project ke naam par click karein, **New project**, naam `saaf-karachi`, **Create**. Phir usi project ko select karein.
3. **Billing** kholein aur project ke saath billing account lagayein. Is mein card lagta hai. Cloud Run ka free tier demo ke liye kaafi hona chahiye, phir bhi **Billing > Budgets & alerts** mein chhota budget alert laga lein.

## 2. MongoDB Atlas

Atlas mein **Network Access > Add IP Address > Allow access from anywhere** (`0.0.0.0/0`).

Cloud Run ka IP address badalta rehta hai, is liye yeh zaroori hai. Is ke baad database ki hifazat sirf username aur password karte hain, to password lamba aur mushkil rakhein.

## 3. Deploy

1. Console ke upar daayein taraf **Activate Cloud Shell** (`>_`) dabayein.
2. Cloud Shell ke menu (teen dots) se **Upload** karein aur apne computer se `Backend/.env` chunein.
3. Yeh chalayein. `PROJECT_ID` ki jagah apna project ID likhein:

   ```bash
   gcloud config set project PROJECT_ID
   git clone https://github.com/MuhammadHamzaAslam/CleanKarachi.git
   cd CleanKarachi/Backend
   bash deploy/cloud-run.sh
   ```

4. Khulasa parh kar `haan` likhein. Script khud:
   - Google ki zaroori services on karti hai.
   - Database, Cloudinary aur Gemini ki keys Secret Manager mein rakhti hai.
   - Login ke liye naye JWT secrets banati hai. Laptop wale use nahi hote.
   - Server build aur deploy karti hai, phir `/ready` check karti hai.
5. Aakhir mein server ka address milta hai. Us ke baad `rm ~/.env` chalayein.

## 4. Check

| Address                                | Jawab                       |
| -------------------------------------- | --------------------------- |
| `/ready`                               | `"status":"ready"`          |
| `/api/v1/heat?lat=24.93&lng=67.11`     | `level`, `UNKNOWN` ke ilawa |
| `/api/v1/auth/me`                      | 401 `UNAUTHENTICATED`       |

## 5. Frontend jorna

1. Frontend ki hosting par `VITE_API_BASE_URL` ko `https://<server>/api/v1` karein aur frontend dobara build karein.
2. Server ko frontend ka address batayein. `https` ke saath, aakhir mein `/` ke baghair:

   ```bash
   gcloud run services update saaf-karachi-api --region asia-south1 --update-env-vars CORS_ORIGINS=https://<frontend>
   ```

Jab tak yeh na ho, browser mein CORS error aayega. Deployed server `localhost` ko ijazat nahi deta.

## Naya version

Code `main` par push karein, `.env` dobara upload karein, phir Cloud Shell mein:

```bash
cd ~/CleanKarachi/Backend && git pull
FRONTEND_URL=https://<frontend> bash deploy/cloud-run.sh
```

Purane version par wapas jana ho: console mein **Cloud Run > saaf-karachi-api > Revisions > Manage traffic**.

## Agar masla aaye

Log: console mein **Cloud Run > saaf-karachi-api > Logs**.

| Masla                                         | Wajah                                                                  |
| --------------------------------------------- | ---------------------------------------------------------------------- |
| Billing ka error                              | Project ke saath billing account nahi laga                             |
| `PERMISSION_DENIED` build ke waqt             | Ijazat lagne mein chand minute lagte hain; script dobara chalayein     |
| Log mein server selection ya timeout error    | Atlas mein `0.0.0.0/0` nahi hai, ya `MONGODB_URI` ghalat hai           |
| `Production start refused`                    | Us ke neeche likha hota hai ke kaunsi setting ghalat hai               |
| Browser mein CORS error                       | Step 5 nahi hua, ya address ke aakhir mein `/` hai                     |
| Pehli request der se                          | Khaali waqt mein server band ho jata hai, phir chand second mein chalta hai |

## Jaan boojh kar rakha hai

- **Ek hi instance:** rate limit aur mausam ka cache server ki memory mein hain.
- **`DEMO_MODE=true`:** pitch mein "Demo garmi" chale. Baad mein `DEMO_MODE=false` ke saath deploy karein.
- **Wahi database** jo aapki `.env` mein hai. Alag production database ke liye upload wali file mein `MONGODB_URI` badal dein.
- Cloud Run server ko band hone ke liye 10 second deta hai. Naye version ke waqt chalta hua bara upload kat sakta hai; app dobara bhej sakti hai.
