---
title: "Cloud-Native Mass Appraisal (CAMA) Pipeline and Review Platform"
code: PHL
index: 14
date: "2026-04"
role: "Project Manager, Cloud Data Engineer, Frontend Developer"
team:
  - { name: "Alex Stauffer", role: "Data Engineer" }
  - { name: "Joshua Rigsby", role: "Analytics Engineer" }
  - { name: "Zhe Fang", role: "Data Scientist" }
client: "Philadelphia Office of Property Assessment (Case Study)"
skills: [python, sql, html-css-javascript, machine-learning]
keywords: ["ApexCharts", "AVM", "BigQuery", "Cloud Functions", "Cloud Run", "Cloud Scheduler", "Cloud Workflows", "Docker", "GDAL", "GeoParquet", "Google Cloud Platform", "Gradient Boosting", "jsPDF", "MapLibre", "MLOps", "PostGIS", "Quantile Regression", "Vector Tiles"]
links:
  - { label: "GitHub", href: "https://github.com/Weitzman-MUSA-GeoCloud/s26-team5-cama" }
lat: 39.9526
lon: -75.1652
contourSource: philadelphia
summary: "Serverless Google Cloud Platform ELT pipeline, BigQuery spatial warehouse, and quantile Gradient Boosting valuation engine predicting market values and 80% confidence intervals across 462,000+ Philadelphia residential properties."
summaryVi: "Hệ thống dự báo giá trị thị trường và ước tính khoảng tin cậy 80% cho hơn 462.000 bất động sản nhà ở tại Philadelphia. Hệ thống kết hợp quy trình ELT không máy chủ trên Google Cloud Platform, kho dữ liệu không gian trên BigQuery và mô hình định giá dùng Gradient Boosting cho hồi quy phân vị."
wip: false
cover: "https://framerusercontent.com/images/LaD9ACeUaAqZ03dWrSAINJViPk.png"
---

Municipal property assessment systems frequently rely on static, periodic revaluations that lag behind rapidly shifting neighborhood markets, introducing regressive tax burdens and opaque valuation criteria. This project architects an automated, end-to-end Computer-Assisted Mass Appraisal (CAMA) cloud data pipeline and dual-interface web platform for the City of Philadelphia. Orchestrated entirely on Google Cloud Platform (GCP), the system automates weekly ingestion of municipal property, parcel, and transit datasets, executes spatial feature engineering in BigQuery, trains point and quantile Gradient Boosting models to quantify valuation uncertainty, compiles vector map tiles via Dockerized Cloud Run jobs, and serves interactive dashboards for both tax assessors and property owners.
<br><br>

***
<br>

## **Serverless Cloud Architecture and EtLT Data Lake**
<br>

The backend infrastructure follows a modular Extract, Prepare, Load, and Transform (EtLT) architecture orchestrated by **Google Cloud Workflows** and triggered weekly every Monday at 6:00 AM EDT via **Cloud Scheduler** with OIDC service-account authentication:
*   **Parallel Ingestion:** Five HTTP Gen2 Cloud Functions (`python311`) query external municipal endpoints in parallel, pulling **581,068** property records from the Philadelphia CARTO SQL API, **6,890,147** historical assessment records from OpenDataPhilly S3, **545,847** stormwater billing parcel polygons from ArcGIS Hub, **57** neighborhood boundaries, and **13** major SEPTA rail and subway stations into a raw Google Cloud Storage (GCS) bucket.
*   **GeoParquet Serialization:** Five preparation functions parse GeoJSON strings into validated `EPSG:4326` geometries (`shapely`, `geopandas`, fixing invalid rings via `.buffer(0)`), stream multi-million-row assessment CSVs in 200,000-row chunks (`pyarrow`), cast `decimal128` schemas to `float64`, and write Snappy-compressed Parquet and GeoParquet artifacts to a prepared data lake bucket (`prepared_data`).
*   **Three-Tier BigQuery Spatial Warehouse:** Automated SQL templates build external tables in the `source` dataset backed by GCS Parquet URIs, materialize normalized internal tables in the `core` dataset with standardized `property_id` keys, and execute spatial joins (`ST_CONTAINS`, `ST_WITHIN`, `ST_DISTANCE`) to populate analytical tables in the `derived` dataset.
<br><br>

***
<br>

## **Spatial Feature Engineering and Quantile Gradient Boosting**
<br>

Exploratory data analysis across the 581,068 OPA records revealed that 27% of recorded transactions were non-arms-length dollar transfers (≤ 1) and thousands more were multi-parcel bundle sales sharing identical timestamps and prices. The training SQL pipeline filters out dollar transfers, bundle sales (via `HAVING COUNT(DISTINCT parcel_number) > 1`), non-residential parcels (`category_code != '1'`), and pre-2015 sales, providing **129,521** clean residential sales (**128,251** after trimming the top 1% extreme price outliers above the 99th percentile).

Each parcel is enriched in BigQuery across four data domains:
*   **Structural Attributes:** Total livable area, total lot area, property age, bedroom and bathroom counts, interior and exterior condition grades (1 to 7), composite condition score, and zoning classification (with category-specific median and mode imputation).
*   **Multi-Year Assessment Trajectories:** Pivoted historical market values (`assessed_value_2023`, `assessed_value_2024`, `assessed_value_2025`) and 2-year appreciation rates (`pct_change_2023_to_2025`).
*   **Parcel Geometry Metrics:** PWD polygon area (`lot_area_sqft`), perimeter (`lot_perimeter`), and compactness ratio (area / perimeter)², `lot_shape_ratio`).
*   **Spatial Context and Neighborhood Lag:** Geodesic distance to the nearest SEPTA station (`dist_to_septa_miles`), point-in-polygon neighborhood assignment (`neighborhood`), and a parsimonious spatial lag capturing the median neighborhood sale price (`neighborhood_median_price`).

On each weekly pipeline run, the `run-current-assessments-model` Cloud Function (8 GB RAM, 2 vCPUs) trains three **`GradientBoostingRegressor`** models (`n_estimators = 200`, `max_depth = 5`, `learning_rate = 0.1`):
1.  **Point Prediction Model (Least-Squares Loss):** Predicts current fair market value (`predicted_value`). On an 80/20 train/test evaluation split, the parsimonious specification achieved a test **R-squared of 0.8821** and a **Test MAE of 43,635 USD** (Train MAE: 41,288 USD, demonstrating minimal overfitting with a 2,347 USD train/test gap). Feature importance rankings confirmed that `neighborhood_median_price` (47.2%), `assessed_value_2025` (22.0%), and `total_livable_area` (13.9%) drive 83.1% of predictive power.
2.  **Lower and Upper Quantile Models (α = 0.10$ and α = 0.90):** Bound each parcel's valuation with an empirical **80% prediction interval** (`predicted_value_lower` and `predicted_value_upper`) to quantify model uncertainty for tax reviewers.

The trained models score all **462,669** residential properties citywide, writing predictions to `derived.current_assessments` and exporting global feature importances to GCS.
<br><br>

***
<br>

## **Vector Tile Cloud Run Pipeline and Dual Web Interfaces**
<br>

To render 462,669 parcel polygons smoothly in the browser without a dedicated database server:
*   **Dockerized GDAL Vector Tile Job:** The `export-property-tile-info` Cloud Function joins parcel geometries with predicted values, 80% confidence bounds, and historical tax assessments into a staging GeoJSON. A containerized **Google Cloud Run Job** (`generate-property-map-tiles`, built via Cloud Build and Artifact Registry with `gdal-bin`) executes `ogr2ogr -f MVT` across zoom levels 12 to 18, publishing `.pbf` vector tiles and dynamic quantile breakpoint metadata (`APPROX_QUANTILES`) to the public GCS bucket.
*   **Tax Assessor Review Dashboard (`/reviewer`):** Built with **MapLibre GL JS**, **ApexCharts**, and **jsPDF**, the reviewer interface features five interactive choropleth layers (`% Change from Official`, `$ Change from Official`, `Predicted Value`, `Model Uncertainty 80% Interval Width`, and `Last Official Value`), a Philadelphia AIS address geocoder, comparative distribution histograms, and a parcel click-popup displaying the 80% Margin of Error (MOE) bar alongside the top model drivers. Assessors can export all parcels visible in the current map viewport directly to a formatted landscape PDF report via `jsPDF-AutoTable`.
*   **Taxpayer Valuation Lookup Widget (`/widget`):** An embeddable, mobile-responsive component styled to City of Philadelphia (`atlas.phila.gov`) standards that queries the CARTO SQL API by OPA account number (or deep-links directly from the Assessor dashboard) to render historical market value bar charts and IAAO-compliant land-versus-improvement tax breakdowns.