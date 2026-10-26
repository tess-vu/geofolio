---
title: "Auditing Spatial Predictive Policing: Infrastructure-Based Risk Modeling"
code: CHI
index: 6
date: "2025-09"
role: "Applied Researcher"
skills: [machine-learning, r]
keywords: ["CPTED", "Negative Binomial", "Poisson", "Predictive Modeling", "Regression", "Urban Analytics", "311 Data", "Algorithmic Bias", "Fishnet Grid", "Kernel Density Estimation", "Local Moran's I", "LOGO Cross-Validation", "MAUP", "Spatial Autocorrelation", "spdep"]
links:
  - { label: "GitHub", href: "https://github.com/tess-vu/public-policy-analytics/tree/main/labs/lab-4" }
lat: 41.886430472494595
lon: -87.6376645253998
contourSource: chicago
summary: "A spatial predictive policing model designed to forecast forced entry burglaries in Chicago using built environment features and 311 infrastructure complaints to guide equitable municipal resource allocation."
summaryVi: "Mô hình dự báo tội phạm theo không gian được thiết kế để giúp cảnh sát Chicago xác định những nơi dễ xảy ra các vụ đột nhập trộm cắp bằng thủ đoạn cạy cửa, phá khóa. Dữ liệu đầu vào gồm đặc điểm của môi trường xây dựng và những phản ánh về hạ tầng gửi qua hệ thống 311. Mục tiêu là giúp thành phố phân bổ nguồn lực công bằng hơn."
cover: "https://framerusercontent.com/images/iGgsTuF5BdnWyLBq3AibYEyDfQ.png"
media:
  - { src: "https://framerusercontent.com/images/9QOWbJDD2lU3NscwDYiODCjZtV8.png", alt: "" }
  - { src: "https://framerusercontent.com/images/iiyTvxYNaChJJ9XBCHFjcqlev4Y.png", alt: "" }
  - { src: "https://framerusercontent.com/images/ER83Q18Gnl855sXXtSPd6F1kws.png", alt: "" }
  - { src: "https://framerusercontent.com/images/C3AyQY1d6M95rnsrf8QQxyOTQr4.png", alt: "" }
  - { src: "https://framerusercontent.com/images/hDHqzxKG0pslsadAUlaWQhivw.png", alt: "" }
  - { src: "https://framerusercontent.com/images/9KpFNjHV8fzZsEvN5zsewPHxtrM.png", alt: "" }
  - { src: "https://framerusercontent.com/images/rPzbzuskiR0NAOWOOVSmrAVPBWM.png", alt: "" }
  - { src: "https://framerusercontent.com/images/3bDaRw54j1v8ryQXI4Ugr3VorFY.png", alt: "" }
  - { src: "https://framerusercontent.com/images/FMIAPHb02qz0d27WtDtvlfS5ufM.png", alt: "" }
  - { src: "https://framerusercontent.com/images/G0vWwHtu5cNjBgOD1IA6CQrH4A.png", alt: "" }
  - { src: "https://framerusercontent.com/images/nTugR9UMATL0D8exceiptVOqwlU.png", alt: "" }
---

This project develops a spatial predictive model for forced entry burglaries in Chicago. The workflow is specifically designed to test the viability of ethical predictive policing. Unlike traditional models that often rely on biased demographic data or arrest records, this analysis restricts predictors strictly to the built environment and 311 service requests. The core hypothesis tests whether physical signs of neighborhood disinvestment, specifically single street light out complaints, can effectively predict burglary hotspots without reporting bias. The ultimate goal is to shift the focus from policing individuals to maintaining urban infrastructure.

However, whether the model is successful or not is irrelevant, because current physical infrastructure and siting decisions were more recently informed by decades of discriminatory policies, and farther out, centuries of colonialism and slavery that dictated urban development patterns. Thus the model is inherently biased even if it is not using demographic data. The purpose of this project is to demonstrate that predictive policing's methodologies can be used to inform equitable resource allocation for urban maintenance and improvement, and could potentially open doors for discussions of equitable economic development and gentrification-reduction.
<br><br>

***
<br>

## **Data Engineering and Spatial Features**
<br>

The analysis was conducted in R using the `sf` package for vector processing and `tidyverse` for data engineering. The city was divided into a 500 meter by 500 meter fishnet grid to standardize the modifiable areal unit. Feature engineering involved:
*   **Spatial Distances:** Calculating distance matrices from each grid cell to major streets and transit CTA L stations.
*   **Zoning Percentages:** Intersecting zoning polygons to calculate the percentage of cell area dedicated to Residential, Business/Commercial, Downtown, Industrial, and Park/Open Space.
*   **Building Metrics:** Deriving average building age and building density from 2017 building footprints.
*   **Disinvestment Indicators:** Integrating counts of confirmed vacant building violations to measure neighborhood distress.
*   **Hotspot Generation:** A key predictor was generated using Local Moran's I to identify statistically significant clusters, specifically High-High clusters, of street light outages. Distances to these specific outage hotspots were then calculated for each grid cell.
<br><br>

***
<br>

## **Modeling Strategy and Validation**
<br>

The study compared Poisson and Negative Binomial regression models to handle the over-dispersed count data of 2017 burglaries. 

*   **Model Selection:** The Poisson model exhibited an overdispersion ratio greater than 1.5, which inflated p-value significance. Consequently, the Negative Binomial model (`MASS::glm.nb`) was selected, achieving a significantly superior fit and an Akaike Information Criterion (AIC) lower by over 700 points. Variance Inflation Factor (VIF) testing confirmed there was no high multicollinearity among the predictors.
*   **Spatial Cross-Validation:** To ensure the model did not simply memorize specific neighborhoods, Spatial Cross-Validation using a Leave-One-Group-Out (LOGO) approach was performed. The model iteratively withheld data across both Police Districts and Neighborhood boundaries to test its ability to generalize to unseen geographic areas. The model generalized better when holding out neighborhoods compared to police districts, likely because neighborhoods possess more uniform urban characteristics, whereas police districts are delineated by call volume and resource allocation.
<br><br>

***
<br>

## **Results and Operational Implications**
<br>

The Negative Binomial model successfully generalized to out-of-sample future data using 2018 burglary records, performing slightly better in Mean Absolute Error (MAE) and Root Mean Squared Error (RMSE) than a baseline Kernel Density Estimation (KDE) model.
*   **Urban Form:** Higher building density emerged as the strongest predictor of burglary risk, likely due to a higher concentration and variety of potential targets. Conversely, proximity to industrial and park zones was associated with lower risk.
*   **Infrastructure as Predictor:** Proximity to vacant buildings and street light outage clusters had a statistically significant positive association with burglary rates, supporting the broken windows theory components.
*   **Spatial Generalization:** The model performed robustly across diverse neighborhoods, proving that the relationship between physical disinvestment and crime is consistent across the city's geography.

This workflow serves as a framework for non-punitive predictive governance. Instead of directing police patrols to high-risk cells, municipal agencies can use these predictions to prioritize equitable resource allocation, such as repairing street lights, securing vacant properties, and improving streetscapes. By identifying the physical environmental factors that correlate with crime, the model provides a roadmap for Crime Prevention Through Environmental Design (CPTED), offering a community-driven alternative to traditional surveillance-based policing.