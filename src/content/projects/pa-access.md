---
title: "Spatial Healthcare Equity and Harm Reduction Access in Pennsylvania"
code: PHL
index: 2
date: "2025-08"
role: "Applied Data Scientist"
skills: [r]
keywords: ["Geospatial Visualization", "Health Analytics", "Urban Analytics", "ACS Data", "Distance Matrix", "Harm Reduction", "Public Health", "sf", "Spatial Accessibility", "tidycensus"]
links:
  - { label: "GitHub", href: "https://github.com/tess-vu/public-policy-analytics/tree/main/labs/lab-2" }
lat: 39.953676698751416
lon: -75.19868576696197
contourSource: philadelphia
summary: "An applied spatial analysis evaluating healthcare accessibility for vulnerable populations across Pennsylvania and identifying gaps in harm reduction resource allocation within Philadelphia."
summaryVi: "Nghiên cứu dùng phân tích không gian để đánh giá mức độ tiếp cận dịch vụ y tế của các nhóm dân cư dễ bị tổn thương trên toàn bang Pennsylvania. Riêng ở Philadelphia, nghiên cứu còn xác định những nơi chưa được phân bổ đủ nguồn lực cho các hoạt động giảm thiểu tác hại."
cover: "https://framerusercontent.com/images/ifumT19SckZmBcs9aZne4accRKg.png"
media:
  - { src: "https://framerusercontent.com/images/AiLi497kRD6DmgEmMNH3Kgg1oQ.png", alt: "" }
  - { src: "https://framerusercontent.com/images/QJNRVXkIysFOOAPk5JYRAhvnvSE.png", alt: "" }
  - { src: "https://framerusercontent.com/images/iQZNsjwK6Wnfsin59f8cAJ0ME.png", alt: "" }
  - { src: "https://framerusercontent.com/images/XNIAuEU9pc66AMjSyIL6ZyZEqc.png", alt: "" }
  - { src: "https://framerusercontent.com/images/8rkqp4JkLtBupjHgAso6etykG38.png", alt: "" }
  - { src: "https://framerusercontent.com/images/zVbKyAs27rVoPambUShXgMyoUf8.png", alt: "" }
  - { src: "https://framerusercontent.com/images/jXMU75WYTFERJ2sSjLhVanPQ.png", alt: "" }
---

This project investigates spatial disparities in public health infrastructure across two distinct scales, which are statewide hospital accessibility in Pennsylvania, and neighborhood-level resource allocation for substance use in Philadelphia. The primary objective is to evaluate spatial equity by determining whether vulnerable populations defined by low income, advanced age, or high substance use incidence disproportionately lack access to critical care. By integrating demographic data from the American Community Survey (ACS) with municipal facility locations, the study aims to pinpoint specific gaps in the social safety net that require targeted intervention.
<br><br>

***
<br>

## **Data Ingestion and Demographic Engineering**
<br>

The analysis utilizes the R statistical computing environment, leveraging the `sf` package for vector-based spatial operations and `tidyverse` for data manipulation. The workflow began by integrating 2020 ACS demographic data across 3,445 Pennsylvania census tracts via the `tidycensus` API.
*   **Vulnerability Classification:** Populations were defined as vulnerable if a tract met two simultaneous criteria: a median income at or below the 1st quartile and an elderly population (65 years and older) at or above the 3rd quartile. This filtering isolated 172 vulnerable tracts across the state, accounting for roughly 4.99% of all Pennsylvania tracts.
*   **Coordinate Reference Standardization:** To ensure precise distance measurements, spatial data was projected from standard WGS 84 (`EPSG:4326`) into localized, meter-based Coordinate Reference Systems (CRS). Statewide calculations utilized Albers Equal Area (`EPSG:5070`) to minimize distortion across Pennsylvania's vast extent, while Philadelphia-specific calculations utilized Pennsylvania South (`EPSG:3365`).
<br><br>

***
<br>

## **Spatial Analysis: Hospital Proximity and Resource Allocation**
<br>

With vulnerable populations mapped, the core technical workflow involved generating distance matrices to calculate the proximity of tract centroids to the nearest health resources.
*   **Statewide Hospital Access:** Euclidean distance from the centroids of the 172 vulnerable tracts to the nearest of 223 hospitals was calculated. Underserved tracts were explicitly defined as those located more than 15 miles from the nearest hospital.
*   **Philadelphia Harm Reduction Sites:** The analysis pivoted to an urban scale, examining OpenDataPhilly 2024 crime incidence data filtered for Narcotic/Drug Law Violations alongside the locations of sharps drop boxes, substance/alcohol treatment facilities, and active free meal sites. Tracts exhibiting high substance use (defined as above the median incidence rate) were isolated, and distances to these critical support resources were measured.
<br><br>

***
<br>

## **Findings and Policy Implications**
<br>

The results reveal significant geographic disparities in service provision.
*   **Rural Healthcare Deserts:** At the state level, 11 of the 172 vulnerable tracts were classified as underserved (located over 15 miles from a hospital). The analysis identified a stark cluster of underserved, high-vulnerability counties primarily in Northern and Central Pennsylvania. Sullivan, Cameron, and Forest counties ranked highest, with 100% of their vulnerable tracts classified as underserved. Cameron County emerged as a significant outlier, containing the highest absolute number of vulnerable residents (17,052) living far from acute care.
*   **Urban Harm Reduction Gaps:** Within Philadelphia, census tracts exhibiting higher percentages of substance-related incidents are concentrated in North Philly, Near-Northeast Philly, and West Philly (primarily north of Market Street). While treatment facilities and active free meal programs demonstrated good spatial coverage over these high-incidence tracts, sharps disposal bins showed a statistical lack of spatial overlap, with average distances exceeding a 0.5-mile walking radius.

Practically, this workflow serves as a robust decision-support tool for urban planners and public health officials. By shifting beyond simple density maps to measure specific geographic burdens, such as walking distance constraints for urban harm reduction versus driving distance for rural hospital access, the project offers a reproducible blueprint for optimizing resource allocation. The resulting code and visualizations provide a data-driven foundation for identifying precise coordinates for new clinics, additional sharps bins, or mobile health units to maximize impact and improve service delivery efficiency.