# Scheme Eligibility Checker

An end-to-end web application for checking eligibility for Indian government
welfare schemes. Applicants browse schemes, fill a scheme-specific form,
upload supporting documents, and get an automated, OCR-verified eligibility
result — with clear reasons when they don't qualify or a document fails
verification.

Supported schemes (seeded from the database, not hardcoded in code):

1. **PM-KISAN** — income support for landholding farmer families
2. **Post-Matric Scholarship for SC Students** — educational assistance
3. **Ayushman Bharat PM-JAY** — health insurance coverage

---

## 1. Features

- Scheme catalog driven entirely by MongoDB (no hardcoded scheme list/rules)
- Dynamic eligibility form that changes fields based on the selected scheme's
  configuration
- Document upload with PDF and image (JPG/JPEG/PNG) support
- OCR pipeline: direct PDF text extraction → fallback to page rasterization +
  Tesseract OCR for scanned documents
- Document-type detection (keyword-group based, tolerant of OCR spelling
  variance) so a random PDF isn't accepted as "the required document"
- Name extraction + OCR-tolerant cross-document name matching
  (Aadhaar ↔ Caste Certificate ↔ Income Certificate ↔ Education
  Certificate ↔ Bank Account, per scheme)
- Income parsing (`Rs. 2,50,000`, `₹250000`, `2,50,000`, etc. → numeric)
- Caste-category classification (SC / ST / OBC / GENERAL) — a caste
  certificate existing does **not** automatically pass SC-only schemes
- Education-level normalization (B.Tech / B.E / Bachelor's → "Undergraduate", etc.)
- Config-driven eligibility engine (age, income, gender, occupation,
  education, caste, land, documents) — one engine, reused across all schemes
- Clear "Eligible / Not Eligible / Verification Failed" verdicts with reasons
- Application audit trail stored in MongoDB

---

## 2. Technology Stack

**Frontend:** React 18, React Router, plain CSS
**Backend:** Node.js, Express.js
**Database:** MongoDB + Mongoose
**OCR:** Tesseract.js, `pdf-parse` (text PDFs), `pdf-to-img` (scanned PDF
rasterization), Jimp (image preprocessing)
**File uploads:** Multer

---

## 3. Folder Structure

```
scheme-eligibility-checker/
├── backend/
│   ├── controllers/       # request handlers
│   ├── middleware/        # upload (multer) + centralized error handler
│   ├── models/             # Scheme, Application (Mongoose)
│   ├── routes/              # /api/schemes, /api/documents, /api/eligibility
│   ├── seed/                 # seedSchemes.js
│   ├── services/
│   │   ├── documentEngine.js        # generic verifyDocument/checkDocumentType/extractDocumentName
│   │   ├── documentVerification/    # one verifier per document type + registry
│   │   ├── eligibilityEngine.js     # config-driven eligibility evaluation
│   │   ├── ocrService.js            # Tesseract + Jimp preprocessing, targeted OCR
│   │   └── pdfService.js            # PDF text extraction + OCR fallback
│   ├── utils/normalize.js  # name normalization, Levenshtein matching, income parsing
│   ├── uploads/                # temp storage for uploaded files (cleaned up after each request)
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/     # SchemeCard, StatusIndicator (banner + pill)
│       ├── pages/            # Home, SchemeList, SchemeDetail, EligibilityCheck (form+upload+result)
│       ├── services/api.js # all backend calls
│       └── utils/formFields.js  # derives visible form fields from scheme config
├── .env.example
└── README.md
```

---

## 4. MongoDB Setup

Install MongoDB locally (or use a hosted instance, e.g. MongoDB Atlas), and
make sure it's running:

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod
```

Default connection string used by this project:
`mongodb://127.0.0.1:27017/scheme_eligibility_checker`

---

## 5. Environment Variables

Copy the example files and fill in values as needed (defaults work for local dev):

```bash
cp .env.example backend/.env
cp frontend/.env.example frontend/.env
```

`backend/.env` keys — see `.env.example` for full descriptions:
`MONGODB_URI`, `PORT`, `CLIENT_ORIGIN`, `MAX_UPLOAD_BYTES`,
`NAME_MATCH_THRESHOLD`, `MIN_READABLE_CHARS`

`frontend/.env` keys: `REACT_APP_API_BASE`

---

## 6. Backend Installation

```bash
cd backend
npm install
```

> **Note:** this environment could not run `npm install` itself (no network
> access when the code was generated) — you'll need to run it yourself.
> All `require()` paths and exported/imported function names have been
> statically verified to resolve correctly.

---

## 7. Frontend Installation

```bash
cd frontend
npm install
```

---

## 8. Running the Backend

```bash
cd backend
npm run dev      # nodemon, auto-restarts on change
# or
npm start
```

Server starts on `http://localhost:5000` (or your configured `PORT`).
Health check: `GET http://localhost:5000/api/health`

---

## 9. Running the Frontend

```bash
cd frontend
npm start
```

Opens `http://localhost:3000`.

---

## 10. Database Seeding

```bash
cd backend
npm run seed
```

This upserts the three schemes (PM-KISAN, SC Scholarship, Ayushman Bharat)
into MongoDB. Safe to re-run — it updates existing records by slug rather
than duplicating them.

---

## 11. OCR Requirements

- No external OCR service or API key is required — Tesseract.js runs
  entirely locally (it downloads its language traineddata on first run,
  which requires internet access **once**, or you can vendor the
  `eng.traineddata` file yourself for a fully offline setup).
- Scanned PDFs are rasterized in-memory (via `pdf-to-img`) before OCR; no
  external binaries like Poppler are required.
- Recognition quality depends heavily on scan quality — the preprocessing
  step (grayscale, contrast, upscaling) helps but isn't a substitute for a
  reasonably legible source document.

---

## 12. API Endpoints

| Method | Endpoint                     | Description                                   |
|--------|-------------------------------|------------------------------------------------|
| GET    | `/api/health`                 | Health/status check                            |
| GET    | `/api/schemes`                | List all active schemes                        |
| GET    | `/api/schemes/:idOrSlug`      | Get one scheme by Mongo `_id` or `slug`        |
| POST   | `/api/documents/verify`       | Verify a single uploaded document (form field: `file`, `documentType`, optional `schemeId`) |
| POST   | `/api/eligibility/check`      | Full check: `schemeId`, `formData` (JSON string), and one file per required document type   |

All responses: `{ success: boolean, data?: ..., message?: string }`.

---

## 13. Testing Instructions

No live document corpus was available in this environment, so automated
document-verification tests could not be executed against real scanned
certificates. What **has** been done:

- Every backend `.js` file passed `node --check` (syntax validation)
- Every relative `require()` / `import` path was programmatically verified
  to resolve to an existing file
- Manual code review of all controllers/routes for matching exported vs.
  imported function names

**Manual test plan** (run these yourself once `npm install` + MongoDB +
seeding are done):

### PM-KISAN
1. Valid applicant, matching names across Aadhaar/Land/Bank → **Eligible**
2. Land document with a different owner name → name mismatch, **Verification Failed**
3. Bank document with a different account-holder name → name mismatch
4. Upload an unrelated PDF as "Land Ownership Record" → document-type detection failure
5. Skip a required document → "Please upload ..." message

### SC Scholarship
1. Valid SC applicant, income ≤ ₹2,50,000, matching names → **Eligible**
2. Caste certificate shows a non-SC caste (e.g. "Arya Vysya") → caste failure, **Not Eligible**
3. Income Certificate shows ≤ ₹2,50,000 → income check passes
4. Income Certificate shows > ₹2,50,000 → income failure
5. Education Certificate shows an unsupported level → education failure
6. Aadhaar/Caste name mismatch → name-mismatch failure
7. Aadhaar/Bank name mismatch → name-mismatch failure
8. Wrong document type uploaded → verification failure
9. A blank/corrupt/unreadable scan → "not enough readable text" failure
10. Missing a required document → missing-document failure

### Ayushman Bharat
1. Valid applicant with Aadhaar + family eligibility document → Eligible
2. Missing Aadhaar → missing-document failure
3. Wrong document uploaded as Aadhaar → document-type detection failure
4. Invalid/unreadable family eligibility document → readability failure
5. Name mismatch between Aadhaar and family document → mismatch failure
6. Missing family eligibility document → missing-document failure
7. All checks pass → Eligible

### No-false-positive checks (Section 35 of the spec)
- An empty form with no documents must never return "Eligible"
- A document containing the word "certificate" but failing the specific
  type-detection keyword groups must be rejected
- Uploading a caste certificate for a non-configured caste must not pass
  an SC-only scheme regardless of it being a "real" caste certificate

---

## 14. Known Limitations

- **OCR accuracy** depends on scan quality; this project favors precision
  (rejecting ambiguous documents) over recall, per the "no false positives"
  requirement — expect some legitimate-but-blurry documents to need a
  clearer re-upload.
- **Ayushman Bharat PM-JAY's real-world eligibility** is based on SECC-2011
  deprivation/occupational criteria, which this project cannot query live.
  Rather than inventing an official income threshold, the scheme's
  `maxIncome` is left unconfigured and a generic, configurable "family
  eligibility document" (ration card / SECC extract / income certificate)
  is required instead. See `assumptionsNote` on the seeded scheme record.
- **PM-KISAN's income rule**: no income cap is enforced, since none is
  configured — see `assumptionsNote` on the seeded record. If your use
  case needs one, set `maxIncome` in the database.
- **Targeted OCR regions** (crop-based OCR for a specific field) are
  implemented as a general-purpose utility (`targetedOcr()` in
  `ocrService.js`) but the verifiers currently rely on full-document OCR +
  regex/keyword extraction, which is more robust across varying document
  layouts than a single fixed crop. Institutions with a fixed, known
  document template can pass explicit `region` coordinates to `targetedOcr()`
  for higher accuracy.
- **This environment had no network access**, so `npm install` was never
  actually run here — dependency versions in `package.json` are current
  stable releases as of early 2026, but you should run `npm install` and
  resolve any transitive version issues locally.
- No authentication/authorization layer — anyone can submit an eligibility
  check. Add auth if deploying beyond a local demo.

## 15. Future Improvements

- Real SECC/BIS integration for Ayushman Bharat
- Admin panel for managing scheme configuration through the UI instead of
  editing MongoDB directly
- Multi-language OCR (Tesseract supports Hindi/regional languages via
  additional trained data files)
- Automated test suite (Jest + Supertest) covering the eligibility engine
  and document verifiers with fixture documents
- Applicant accounts + saved application history
- Configurable document layout templates to make targeted OCR field
  extraction more precise per issuing state/authority

---

## 16. Assumptions Documented

Per the project brief's instruction not to invent official government
rules that weren't specified, every assumption made is also stored on the
scheme record itself (`assumptionsNote` field) so it's visible directly in
the database, not just in this README:

- PM-KISAN: no income cap (none was specified)
- SC Scholarship: ₹2,50,000 income cap and the four listed education
  levels are exactly what section 5 of the original spec provided
- Ayushman Bharat: uses a configurable "family eligibility document"
  instead of an invented income/SECC threshold
