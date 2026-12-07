# SmartDeal AI

**Indian Real Estate Pricing & Strategy Intelligence**

A full-stack machine learning web application that predicts fair market value for Indian residential properties and turns that prediction into actionable pricing strategy for sellers and buyers.

---

## Overview

SmartDeal AI takes a set of property details — location, carpet area, floor, bathrooms, balconies, furnishing, transaction type, ownership, and facing direction — and returns a **fair market value prediction** from a trained regression model.

On top of that raw prediction, the app layers business logic to help two different audiences:

- **Sellers** get a fair-value baseline plus quick-sale / balanced / max-profit pricing anchors.
- **Buyers** can enter a seller's asking price and get a deal verdict (great deal / fair / overpriced), a suggested offer, and a side-by-side comparison view.

The ML model is a scikit-learn pipeline (preprocessing + `RandomForestRegressor`) trained on ~187K Indian property listings, served through a FastAPI backend and consumed by a React + TypeScript frontend.

---

## Project Evolution

### `v1.0.0-legacy` branch
The original submission of the project, tagged as **v1.0.0 — Baseline Model**. This branch is preserved as-is and documents the earlier implementation.

### `main` branch (current)
The current, actively developed version. Commit history on `main` shows the project growing into a full-stack application — a dedicated FastAPI prediction service was added (`feat(backend): implement FastAPI prediction service with...`), followed by the complete fullstack build-out (`feat(project): complete fullstack house price prediction app...`) with the React/TypeScript frontend, seller/buyer strategy logic, and deal comparison UI.

| Area | `v1.0.0-legacy` | `main` (current) |
|---|---|---|
| Scope | Basic Price Prediction | Full-stack app: FastAPI backend + React/TS frontend |
| Backend | Basic FastAPI service serving single point estimates | FastAPI service (`/predict`, `/health`) serving the trained pipeline |
| Frontend | Simple React UI for basic price output | React 19 + TypeScript + Vite + Tailwind |
| Features | Standard single form & result card | Seller strategy, buyer deal analysis, deal comparison modal |


---

## Key Features

- **ML-based price prediction** — `RandomForestRegressor` pipeline trained on cleaned listing data, served via a `/predict` API endpoint.
- **Seller Strategy** — from the predicted fair value, the app derives three anchor prices: Quick Sale (~94% of fair value), Balanced (fair value), and Max Profit (~107% of fair value).
- **Buyer Deal Analysis** — given a seller's asking price, the app computes the percentage difference from fair value, a verdict (`GREAT_DEAL` / `FAIR` / `OVERPRICED`), and a suggested offer (~97.5% of fair value).
- **Deal Comparison Report** — a modal (`ComparisonModal.tsx`) showing Seller Asking Price, Fair Value (model baseline), and Target Offer side by side.
- **Location-aware pricing** — the model is trained on `location_grouped` (top 30 Indian cities/localities, others bucketed as `"other"`) as a categorical feature.
- **Resilient frontend** — if the backend is unreachable, the frontend falls back to a local rate-based estimate so the UI still returns a usable number.

---

## How It Works

```
User Input (property form)
        ↓
React Frontend (PredictionForm)
        ↓
predictionClient.ts  →  POST /predict
        ↓
FastAPI Backend (prediction route)
        ↓
Preprocessing (request → DataFrame)
        ↓
ML Pipeline (ColumnTransformer + RandomForestRegressor)
        ↓
Predicted Price
        ↓
Business Logic (seller strategies / buyer verdict, computed client-side)
        ↓
Result / Comparison UI
```

---

## System Architecture

```mermaid
flowchart LR
    User --> Frontend["React Frontend<br/>(PredictionForm, ResultPage, ComparisonModal)"]
    Frontend -->|POST /predict| Backend["FastAPI Backend<br/>(prediction route)"]
    Backend --> Preprocess["preprocess_input()"]
    Preprocess --> Model["RandomForestRegressor Pipeline<br/>(house_price.pkl)"]
    Model --> Prediction["Predicted Price"]
    Prediction --> Backend
    Backend -->|JSON response| Frontend
    Frontend --> Strategy["Seller/Buyer Strategy Logic<br/>(client-side)"]
    Strategy --> User
```

---

## Machine Learning

**Dataset:** [House Price Dataset — Juhi Bhojani](https://www.kaggle.com/datasets/juhibhojani/house-price) — ~187,531 Indian property listings, 21 raw columns.

**Target:** `price_clean` — sale price in rupees, parsed from the raw `Amount(in rupees)` text field (handles `"Lac"` and `"Cr"` suffixes).

**Cleaning & feature engineering:**
- **Area** → `carpet_area_sqft`, normalizing `sqft` / `sqm` / `sq. yards`, with `Super Area` as a fallback when `Carpet Area` is missing.
- **Floor** → `floor_num`, mapping `Ground → 0`, `Basement → -1`, extracting the leading integer otherwise.
- **Amenities** → `bathroom_num`, `balcony_num` parsed to numeric.
- **Location grouping** → top 30 most frequent locations kept as-is; everything else bucketed into `"other"` (`location_grouped`).
- **Outlier removal** — listings with `price_per_sqft` outside the 1st–99th percentile were dropped to reduce data-entry noise.

**Final feature set:**

| Type | Columns |
|---|---|
| Numeric | `carpet_area_sqft`, `floor_num`, `bathroom_num`, `balcony_num` |
| Categorical | `location_grouped`, `Furnishing`, `Transaction`, `Ownership`, `facing` |

**Pipeline:** numeric features are median-imputed and standard-scaled; categorical features are most-frequent-imputed and one-hot encoded (`handle_unknown="ignore"`), combined via `ColumnTransformer` and fed into the regressor.

**Models compared:** `LinearRegression`, `RandomForestRegressor`, `GradientBoostingRegressor` — evaluated on an 80/20 train/test split.

**Winning model:** `RandomForestRegressor` (`n_estimators=40, max_depth=14, min_samples_leaf=5`) — chosen because price depends on non-linear interactions between location, area, and amenities that a linear model can't capture, and it clearly outperformed the alternatives on the held-out set (see metrics below). This was confirmed with 5-fold cross-validation.

An appendix experiment tested training on a log-transformed target (`log1p(price)`); it didn't improve results and was **not** used in the final exported model — the shipped pipeline trains on raw `price_clean`.

---

## Model Performance

Evaluated on the held-out test set:

| Model | MAE (INR) | RMSE (INR) | R² |
|---|---|---|---|
| **RandomForestRegressor** ✅ | ~1,292,981 | ~3,355,791 | **0.9202** |
| GradientBoostingRegressor | ~2,406,595 | ~4,242,776 | 0.8724 |
| LinearRegression | ~4,181,275 | ~6,818,954 | 0.6703 |

<img src="assets/predicted_vs_actual.png" width="700" alt="Predicted vs Actual price scatter plot for the winning model">

---

## Exploratory Data Analysis

- **Price distribution** is heavily right-skewed on a linear scale but closer to log-normal on a log scale — a good fit for tree-based models, which handle skew well without a target transform.
- **Price vs. carpet area** shows a clear positive relationship, but with wide variance at every size — location and amenities matter beyond area alone.
- **Average price by location** varies substantially across the top 15 locations, confirming `location_grouped` as a strong predictor.
- **Furnishing & bathroom count** — fully furnished listings trend higher, and price rises with bathroom count, supporting their inclusion as model features.

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <img src="assets/price_distribution.png" width="100%" alt="Price distribution on a log scale">
    </td>
    <td width="50%" valign="top">
      <img src="assets/price_by_location.png" width="100%" alt="Average price by top 15 locations">
    </td>
  </tr>
</table>

<p align="center">
  <img src="assets/furnishing_and_bathrooms.png" width="100%" alt="Price by furnishing status and number of bathrooms">
</p>

---

## Product Screenshots

The frontend is designed around two practical workflows: **Seller Strategy** for pricing a property and **Buyer Deal Analysis** for evaluating an asking price.

### Seller Strategy

<p align="center">
  <img src="assets/seller_form.png" width="820" alt="SmartDeal AI Seller Strategy form">
</p>

The seller workflow collects the property details and returns a fair market value with three pricing strategies: **Quick Sale**, **Balanced**, and **Max Profit**.

### Buyer Deal Analysis

<p align="center">
  <img src="assets/buyer_form.png" width="820" alt="SmartDeal AI Buyer Deal Analysis form">
</p>

Buyers can enter a seller's asking price and compare it against the model's fair value to determine whether the property represents a good deal.

### Deal Comparison & Feedback

<table width="100%">
  <tr>
    <th width="50%" align="center">Deal Comparison Report</th>
    <th width="50%" align="center">Feedback</th>
  </tr>
  <tr>
    <td valign="top">
      <img src="assets/comparison_report.png" width="100%" alt="SmartDeal AI Deal Comparison Report">
    </td>
    <td valign="top">
      <img src="assets/feedback.png" width="100%" alt="SmartDeal AI feedback dialog">
    </td>
  </tr>
  <tr>
    <td valign="top">
      The report summarizes the <b>Seller Asking Price</b>, <b>Fair Value</b>, and recommended <b>Target Offer</b> in one focused view.
    </td>
    <td valign="top">
      Users can rate the pricing benchmark and optionally submit notes to help improve future micro-market valuations.
    </td>
  </tr>
</table>

---

## Technology Stack

### Machine Learning
- Python
- pandas, NumPy
- scikit-learn (`RandomForestRegressor`, `Pipeline`, `ColumnTransformer`)
- joblib (model serialization)
- matplotlib, seaborn (EDA visualizations)

### Backend
- FastAPI
- Pydantic / pydantic-settings
- Uvicorn
- pytest, httpx (testing)

### Frontend
- React 19 + TypeScript
- Vite
- Tailwind CSS
- axios
- react-router-dom
- lucide-react (icons)

---

## Project Structure

```text
.
├── assets/                        # Screenshots & EDA charts used in this README
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI app entrypoint, CORS, model load on startup
│   │   ├── api/routes/
│   │   │   └── prediction.py      # /predict, /health routes
│   │   ├── core/
│   │   │   └── config.py          # Settings (pydantic-settings)
│   │   ├── schemas/
│   │   │   └── prediction.py      # PredictionRequest / PredictionResponse
│   │   └── services/
│   │       ├── inference.py       # ModelService: load & predict
│   │       └── preprocessing.py   # Request → DataFrame
│   ├── models/
│   │   └── house_price.pkl        # Trained pipeline artifact
│   ├── tests/
│   │   └── test_prediction.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── predictionClient.ts   # Backend call + business logic (strategies, verdicts)
│   │   ├── components/
│   │   │   ├── PredictionForm.tsx
│   │   │   └── ComparisonModal.tsx
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   └── ResultPage.tsx
│   │   ├── types/
│   │   │   └── prediction.ts
│   │   ├── locations.json
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
├── notebooks/
│   ├── house_price_model.ipynb    # Full data cleaning, EDA, training & export
│   └── data/
│       └── house_prices.csv       # Raw dataset (kept out of git; see .gitignore)
└── README.md
```

---

## Installation

### Backend Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

pip install -r requirements.txt

# optional — defaults in app/core/config.py work out of the box
cp .env.example .env

uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000` (interactive docs at `/docs`).

### Frontend Setup

```bash
cd frontend
npm install

cp .env.example .env
# set VITE_API_BASE_URL if your backend isn't on localhost:8000

npm run dev        # development server
npm run build       # production build
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `PROJECT_NAME` | API title shown in FastAPI docs | `House Price Prediction API` |
| `API_V1_STR` | API version prefix | `""` |
| `ALLOWED_ORIGINS` | CORS-allowed origins (list) | `http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:3000` |
| `MODEL_PATH` | Path to the trained model artifact | `models/house_price.pkl` |

*(These are read via `pydantic-settings`; all have working defaults, so a `.env` file is optional for local development.)*

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend API | `http://localhost:8000` |

---

## API

### `GET /health`
Simple liveness check.

**Response**
```json
{ "status": "ok" }
```

### `POST /predict`
Returns a predicted fair market value for a given property.

**Request body**
```json
{
  "carpet_area_sqft": 1000,
  "floor_num": 3,
  "bathroom_num": 2,
  "balcony_num": 1,
  "location_grouped": "mumbai",
  "Furnishing": "Semi-Furnished",
  "Transaction": "Resale",
  "Ownership": "Freehold",
  "facing": "East"
}
```

**Response**
```json
{
  "predicted_price": 19663278.4
}
```

`location_grouped` must be one of the values in `frontend/src/locations.json` (top 30 Indian cities/localities, plus `"other"`). Unknown values are still accepted and fall back to `"other"`. `carpet_area_sqft` must be greater than zero: a zero or negative area returns `422 Unprocessable Entity`.

---

## Deployment

This project is **not currently deployed**. Both the backend and frontend are run locally as described in [Installation](#installation).

---

## Git Branches

```text
main
└── Current version — full-stack app (FastAPI backend + React/TS frontend)

v1-version1
└── Original submission, tagged  v1.0.0 — Baseline Model
```

---

## Future Improvements

*(Labeled as future work — not yet implemented.)*

- Model explainability (e.g. SHAP values) to show which features drove a given prediction.
- Expanded training data beyond the current ~187K listings.
- Model monitoring / drift detection in production.
- Confidence intervals or uncertainty estimates alongside the point prediction.
- Persisted deal comparisons and user feedback collection.

---

## License

No license has been specified for this project. All rights reserved by the author unless stated otherwise.

---

## Author

**Amr Zayed**
GitHub: [@amr-zayed-205](https://github.com/amr-zayed-205)
