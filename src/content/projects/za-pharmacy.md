---
title: "Spatial Apartheid and Pharmacy Accessibility in South Africa"
code: ZA
index: 12
date: "2025-01"
role: "Applied Data Scientist, Geospatial Engineer, Researcher"
team:
  - { name: "Alex Stauffer", role: "App Developer, Researcher" }
  - { name: "Jillian Kalman", role: "Applied Data Scientist,Researcher" }
  - { name: "Joey Cahill", role: "Geospatial Engineer, Researcher" }
client: "Distributed AI Research Institute (DAIR)"
skills: [python, machine-learning, html-css-javascript, remote-sensing, sql]
keywords: ["APIs", "Cloud Computing", "D3.js", "Dasymetric Mapping", "Data Journalism", "Dijkstra's Algorithm", "E2SFCA", "Fuzzy Matching", "Google Places API", "Healthcare Equity", "International Development", "Mapbox GL JS", "Network Analysis", "OSMnx", "Point-Pattern Analysis", "Pycnophylactic Downscaling", "Data Engineering", "React", "Scrollama", "Snowflake", "Spatial Apartheid", "SQL", "Turf.js", "Vector Tiles", "Vite", "Web Scraping"]
links:
  - { label: "GitHub", href: "https://github.com/tess-vu/south-africa-healthcare" }
lat: -26.2041
lon: 28.0473
summary: "Cloud geodatabase, pycnophylactic population downscaling, and dual-metric network accessibility pipeline evaluating pharmaceutical access across South Africa under the National Health Insurance Act."
summaryVi: "Dự án đánh giá khả năng tiếp cận thuốc ở Nam Phi trong khuôn khổ Đạo luật Bảo hiểm Y tế Quốc gia. Dự án sử dụng cơ sở dữ liệu địa lý trên nền tảng đám mây và phương pháp nội suy (pycnophylactic interpolation) để ước tính dân số cho từng khu vực nhỏ mà vẫn giữ nguyên tổng số dân của vùng gốc. Quy trình phân tích dùng hai chỉ số để đo khả năng tiếp cận theo mạng lưới giao thông."
wip: true
cover: "https://framerusercontent.com/images/LaD9ACeUaAqZ03dWrSAINJViPk.png"
---

South Africa's healthcare system is divided by a stark structural imbalance where public and private medicine funding is split roughly 50/50, yet the public system serves over 80% of the population while private pharmacies serve the remaining 20%. The National Health Insurance (NHI) Act of 2024 establishes a public fund to subsidize care and allow citizens to obtain prescribed medications at private pharmacies in an effort to alleviate this divide. However, funding mechanisms alone cannot overcome the enduring physical geography of the Group Areas Act of 1950 and apartheid-era spatial planning, which segregated Black African, Coloured, and Indian populations into peripheral townships and former homelands far from commercial infrastructure.

Built in partnership with the Distributed AI Research Institute (DAIR), this project architects a cloud geodatabase and spatial accessibility pipeline to evaluate pharmaceutical access across Gauteng (15.1 million residents, dense urban core) and KwaZulu-Natal (12.4 million residents, mixed coastal urban and former KwaZulu homeland territories). The work is an active, ongoing collaboration with DAIR that is currently expanding beyond the two pilot provinces to all South African provinces, incorporating broader medication-dispensing health points alongside illicit pharmaceutical vendors.
<br><br>

***
<br>

## **Cloud Data Engineering and Registry Reconciliation**
<br>

Because South Africa lacks a unified national database of operating pharmacies, the pipeline consolidates fragmented private insurance networks, public hospital records, and statutory registries inside a three-schema **Snowflake** data warehouse for raw, interim, and final data, paired with a 6-stage **Python** geocoding and validation workflow:
*   **Multi-Source Ingestion and Province Inference:** Harmonized **9,114** raw private pharmacy records across five major medical schemes (`GEMS`, `Wooltru`, `Momentum`, `SAMWUMED`, and `Discovery Vitality`) alongside **272** pre-cleaned government hospital dispensaries. Engineered a 290-record `CITY_PROVINCE_LOOKUP` reference table to infer missing provincial and municipal hierarchies across four address-parsing stages, reducing the initial combined table to **5,436** records.
*   **SAPC Trie-Based Web Scraper:** Built a 10-worker concurrent Python scraper that queries the South African Pharmacy Council (SAPC) statutory registry across every 3-character alphabetical prefix, capturing **1,961** active pharmacies in Gauteng and **894** in KwaZulu-Natal along with Y-numbers, licence numbers, responsible pharmacists, and inspection histories.
*   **Fuzzy Record Linkage and Chain Guard:** Linked SAPC regulatory records to Google Places Text Search API geocoded results within each province using a weighted similarity score (0.6 x token_sort_ratio(name) + 0.4 x token_set_ratio(address)) after stripping generic pharmacy terms. A custom retail chain guard prevents cross-chain false positives across major franchises (`Clicks`, `Dis-Chem`, `Medirite`, `Alpha Pharm`), routing records into `auto_match` (≥ 80), `review` (-79), and `no_match`(< 70) tiers.
*   **Two-Tier Spatial Validation:** Enforced bounding-box checks against South Africa and 5-mile buffered provincial boundaries to catch cross-province chain mismatches, followed by two automated re-geocoding passes and coordinate-proximity deduplication to produce the authoritative **2,152-record** final dataset.
*   **Informal and Illicit Market Grid Search:** To capture unlicensed vendors and traditional medicine sellers operating where formal access fails, a systematic 8 km grid with overlapping 5 km search radii queries the Google Places Nearby Search API across six keywords (`pharmacy`, `muti shop`, `chemist`, `health shop`, `traditional medicine`, and `medicine shop`), grouping results by `place_id` for ongoing informal-sector analysis.
<br><br>

***
<br>

## **Pycnophylactic Population Downscaling**
<br>

Evaluating local accessibility requires fine-grained population data, but South Africa's 2022/2023 Census is published only at the coarse electoral ward level (1,430 wards in the study area), whereas fine-grained Small Area Layers (SALs) were last published in 2011.
*   **Artifact Deduplication:** Audited 39,177 SAL-to-ward spatial join features from ArcGIS Pro across five diagnostic checks (duplicate structure, ward consistency, area ties, geometry consistency, and population alignment), removing 797 join artifacts to yield **38,380** unique SAL polygons in `EPSG:32735` (UTM Zone 35S).
*   **Mass-Preserving Step-Down Allocation:** For 2,084 SALs with null 2011 population counts, housing counts multiplied by the national average household size (3) served as a proxy to prevent undercounting. Each SAL's proportional share of its parent ward's 2011 population (share2011 = SAL 2011 / sum SAL 2011 in Ward) was multiplied by the 2022/2023 ward total. Avoiding redundant log-density re-weighting preserved the exact pycnophylactic constraint (sum share2011 = 1.0 per ward), allocating **27,523,308** residents (**15,099,422** in Gauteng and **12,423,906** in KwaZulu-Natal) with zero mass discrepancy.
*   **Settlement Growth Dynamics:** Integrating DAIR's spatial apartheid classifications (`EA_TYPE`, `EA_GTYPE`, and `econ_status`) revealed that between 2011 and 2023, population growth concentrated heavily in **Informal Residential** (+34.49%, +637,690 residents), **Township** (+28.92%, +2,220,653 residents), and **Traditional Residential** (+15.55%, +803,020 residents) areas, while **Formal Residential** (-3.74%) and **Farms** (-48.49%) contracted.
<br><br>

***
<br>

## **Dual-Metric Network Accessibility Pipeline**
<br>

To overcome the limitations of straight-line Euclidean metrics, four provincial street networks were extracted from OpenStreetMap via `OSMnx`: Gauteng walk (443,832 nodes, 1,219,312 edges), Gauteng drive (279,004 nodes, 730,792 edges), KwaZulu-Natal walk (541,204 nodes, 1,356,318 edges), and KwaZulu-Natal drive (311,426 nodes, 749,194 edges). Two complementary routing streams were executed across all 38,380 SALs so each metric could diagnose the other's failures:
*   **Enhanced Two-Step Floating Catchment Area:** Implemented network-based E2SFCA with negative exponential distance decay, f(d) = exp(-0.0003 x d), using province-specific catchment cutoffs (Gauteng: 2 km walk / 5 km drive, KwaZulu-Natal: 3 km walk / 10 km drive). In Step 1, single-source Dijkstra traversal calculates each pharmacy's supply-to-demand ratio Rⱼ = 1000 / max( ∑ Pₖ f(dⱼₖ), 50 ), applying a `MIN_WEIGHTED_POP = 50` floor to cap maximum Rⱼ at 20 and fixing shared-node population collisions via `.groupby("node").sum()`. In Step 2, each SAL sums the decay-weighted supply ratios of reachable pharmacies: Aᵢ = ∑ Rⱼ f(dᵢⱼ).
*   **K-Nearest Network Redundancy:** Ran single-source Dijkstra routing (50 km cutoff) and `scipy.spatial.cKDTree` queries to find distances to the k = 1 (basic reachability), k = 2 (fallback redundancy), and k = 3 (local market choice) nearest pharmacies, alongside network-to-Euclidean circuity ratios (Gauteng median walk circuity ~1.38, drive ~1.36).
*   **Centroid-to-Node Snap Diagnostics:** Quantified measurement uncertainty where large rural SAL centroids snap to distant OSM road nodes. Only **1.1%** of Gauteng walk SALs (median 57 m) exceed the 500 m snap flag threshold, compared to **12.3%** of KwaZulu-Natal walk SALs (median 83 m), including **59.9%** of KZN Farm SALs and **20.4%** of KZN Traditional SALs.
*   **Six-Tier Policy Access Typology:** Cross-referencing E2SFCA zero-inflation (53.2% of Gauteng SALs and 74.3% of KZN SALs score Aᵢ = 0 on walking) against k = 1 and k = 3 distance thresholds separates snap/boundary artifacts from true deserts, classifying every SAL into **Well-Served**, **Overcrowded** (or **Demand Overcrowding**), **Fragile** (or **Connectivity Gap**), **Underserved** (or **Access Gap**), **Pharmacy Desert**, and **Data-Uncertain** (or **Artifact Zone**).
<br><br>

***
<br>

## **Empirical Findings: The Spatial Legacy of Apartheid**
<br>

*   **Provincial and Modal Disparities:** In Gauteng, average distance to the nearest pharmacy (k = 1) is **2.03 km** walking (mean Aᵢ = 0.1653) and **2.02 km** driving (mean Aᵢ = 0.1909), with **15.8%** of the population exceeding the 3 km walk threshold and **1.2%** exceeding the 10 km drive threshold. In KwaZulu-Natal, average k = 1 distance jumps to **15.94 km** walking (mean Aᵢ = 0.0849) and **15.82 km** driving (mean Aᵢ = 0.0698), leaving **62.7%** of the population beyond a 3 km walk and **35.7%** beyond a 10 km drive.
*   **Single-Facility Fragility:** Even in urbanized Gauteng, comparing k = 1 against k = 3 at the 3 km walk threshold reveals a **22.6 percentage point** redundancy gap (16.5% failing k = 1 vs. 39.1% failing k = 3), demonstrating that nearly a quarter of neighborhoods rely on a single dispensary with no nearby backup.
*   **Settlement and Racial Inequality:** Suburbs capture over **70%** of total pharmacy access share while housing only **30%** of the population (7 to 8 million people), whereas townships hold roughly **8%** of total access share despite housing the largest and densest population (~10 million people). Similarly, white-majority areas hold over half of all access share despite representing roughly **10%** of the population. At the 3 km walk threshold, **74.9%** of Non-Wealthy KZN SALs exceed the cutoff (and **49.6%** exceed the 10 km drive cutoff), compared to **39.6%** of Wealthy KZN SALs, **29.8%** of Non-Wealthy Gauteng SALs, and **17.6%** of Wealthy Gauteng SALs.
<br><br>

***
<br>

## **Interactive Scrollytelling Platform and Ongoing Expansion**
<br>

To make these findings actionable for citizens, policymakers, and researchers, the final tables power a serverless, dual-interface **React**, **Vite**, **Mapbox GL JS**, **Scrollama**, **D3.js**, and **Turf.js** web application deployed on GitHub Pages:

*   **Serverless Vector Tile Pipeline:** Processed SAL-level access scores and demographic layers from Snowflake are converted via the Mapbox Tilesets CLI into a hosted vector tileset, allowing the client-side app to render continuous choropleths and interactive boundaries without needing an active backend server.
*   **Scrollytelling Narrative and Township Deep Dives:** The landing experience (`/`) guides users through the NHI Act context, settlement-type demographic breakdowns (`N2`), apartheid spatial history (`N3`), side-by-side comparative fly-throughs of **Olievenhoutbosch** (Gauteng) and **KwaMashu** (KwaZulu-Natal) (`N4`), and provincial comparisons (`N5Parallel`).
*   **Interactive Diagnostic Map (`/map`):** A 14-layer vector tile dashboard (`MapPage.jsx` and `MapSidebar.jsx`) allows users to toggle between 6-category walk and drive access typologies, continuous k = 1 and k = 3 distance ramps, binary 3 km exceedance masks, bivariate transport-gap overlays (walk desert + drive served), 500 m snap-uncertainty washes, and clickable pharmacy points.
*   **Active Expansion Across All Nine Provinces:** As an ongoing research initiative with DAIR, the pipeline is actively scaling from the Gauteng and KwaZulu-Natal pilot to all nine South African provinces. Current development includes integrating broader health facilities that dispense medicine (public clinics and community health centers), analyzing the scraped illicit and informal medicine POI layer (`muti shops` and unregulated street dispensaries), implementing settlement-type variable-catchment E2SFCA, and incorporating minibus taxi transit networks.