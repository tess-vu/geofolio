---
title: "Light Link: Automated Fiber Optic Network Design and Routing Engine"
code: SLC
index: 3
date: "2025-05"
role: "Geospatial Developer, Geospatial Engineer"
skills: [python, html-css-javascript, machine-learning]
keywords: ["ArcGIS", "Dijkstra's Algorithm", "Distributed Network Systems", "QGIS", "Practical Applications", "Software Integration", "Urban Analytics", "Workflow Optimization", "BOM Generation", "Cost Surface", "Flask", "GeoPandas", "Least-Cost Path", "Leaflet.js", "NetworkX", "OSP Engineering", "PostGIS", "PyQt", "QGIS Plugin", "scikit-image", "Steiner Tree", "Telecommunications"]
links:
  - { label: "GitHub", href: "https://github.com/tess-vu/light-link" }
lat: 40.7608
lon: -111.891
contourSource: utah
summary: "A parametric fiber optic network design system featuring impedance-based routing and automated bill of materials generation for resource-constrained environments."
summaryVi: "Hệ thống hỗ trợ thiết kế mạng cáp quang ở những nơi có nguồn lực hạn chế. Người dùng có thể điều chỉnh các tham số thiết kế, chọn tuyến dựa trên trở kháng và tự động lập bảng kê vật tư."
wip: true
cover: "https://framerusercontent.com/images/LaD9ACeUaAqZ03dWrSAINJViPk.png"
---

The Fiber Network Design System is a parametric fiber optic network design tool built for resource-constrained environments. The system operates entirely offline on modest hardware without requiring specialized commercial GIS software or high-resolution LiDAR data, owing to its design to accelerate Outside Plant (OSP) telecommunications workflows. It provides a complete pipeline from raw hand-drawn polygons to engineered network topologies and detailed cost estimates for municipal planning and rural broadband projects.
<br><br>

***
<br>

## **Core Capabilities**
<br>

The system automates the design of fiber optic networks through a series of specialized Python modules.

*   **Demand Derivation:** The translator module automatically derives service demand points and unit counts directly from building footprints. It applies priority logic based on known unit counts, single-family unit defaults, or multi-dwelling unit square footage estimations.
*   **Impedance-Based Routing:** The optimizer module builds an impedance raster from surface polygons, assigning low friction weights to right-of-way areas and high friction weights to pavement or water bodies. It then applies Dijkstra's algorithm via `scikit-image` to construct a tree topology of least-cost paths connecting supply points to demand points.
*   **Network Engineering:** The engineer module applies specific hardware profiles, such as Calix GPON Standard or Nokia High Density, to govern splitter hierarchies and capacity limits. It allocates primary, secondary, and tertiary splitters across designated strand zones and generates industry-standard fiber strand labels for consecutive allocations.
*   **Cost Estimation:** The cost estimator calculates cable footage, splice enclosure requirements, and labor units to produce a comprehensive bill of materials. The system outputs project cost summaries alongside interactive KMZ files, GeoJSON routes, and printable HTML reports.
<br><br>

***
<br>

## **System Architecture and Interfaces**
<br>

The system offers multiple operational interfaces to suit different field conditions and technical proficiencies. 

A local Flask web application provides a lightweight browser-based dashboard for uploading shapefiles, configuring hardware parameters, and downloading finalized designs. For advanced geospatial manipulation, a custom QGIS plugin built with PyQt integrates the routing algorithms and bill of materials generation directly into the QGIS desktop environment. The architecture ensures that network planning initiatives can generate accurate preliminary designs quickly and cost-effectively with backing by a PostgreSQL and PostGIS database schema.