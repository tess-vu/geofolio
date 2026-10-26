---
title: "High-Performance GeoAI: CUDA Ray-Tracing, Deep Vision, and Terrain Modeling"
code: PHL
index: 9
date: "2025-08"
role: "AI/ML Engineer"
skills: [python, machine-learning, c-plus-plus, remote-sensing, computer-vision]
keywords: ["CNN", "Computer Vision", "CUDA", "DEM", "EfficientNet", "GPU Programming", "HAND Model", "Image Segmentation", "Mask R-CNN", "NAIP", "Object Detection", "Parallel Programming", "PyCUDA", "PySheds", "PyTorch", "Raster Data", "Remote Sensing", "ResNet-50", "R-Tree", "Vector Data", "XGBoost", "3D Ray-Tracing", "Flood Inundation", "Hydrological Modeling", "Instance Segmentation", "LiDAR DSM", "Planetary Computer", "Solar Radiation", "STAC API", "Transfer Learning"]
links:
  - { label: "GitHub", href: "https://github.com/tess-vu/geoai-explorations" }
lat: 39.953676698751416
lon: -75.19877431476016
summary: "Applied GeoAI workflows across GPU parallel programming in CUDA, deep convolutional networks, Mask R-CNN instance segmentation, and statewide hydrological terrain modeling."
summaryVi: "Dự án triển khai nhiều quy trình GeoAI, từ lập trình song song trên GPU bằng CUDA đến xây dựng mạng nơ-ron tích chập sâu. Các ứng dụng còn bao gồm phân đoạn từng đối tượng trong ảnh bằng Mask R-CNN và mô hình hóa địa hình phục vụ phân tích thủy văn trên phạm vi toàn bang."
cover: "https://framerusercontent.com/images/qVVKM2iOEN3duXL7c78kHaKJfc.gif"
media:
  - { src: "https://framerusercontent.com/images/bRyELeRLtFUZ5eagQCsj2vxAB34.png", alt: "" }
  - { src: "https://framerusercontent.com/images/BgRp9W1P3tz4Bp6LTNqaC85F0M.png", alt: "" }
  - { src: "https://framerusercontent.com/images/IbCheMnUlIFODFxUc1ECGWiXdyI.png", alt: "" }
  - { src: "https://framerusercontent.com/images/EarodOMUy4OrM5IpZ5mCZZrbRNk.png", alt: "" }
  - { src: "https://framerusercontent.com/images/RhXHoOGRs7e9u3lkYNY7T4LuUE.png", alt: "" }
  - { src: "https://framerusercontent.com/images/CKoxrhbE2uIim85dKf4jKTmDuo.png", alt: "" }
  - { src: "https://framerusercontent.com/images/i57fdEI2brVnZcszjnWiu64rY.png", alt: "" }
  - { src: "https://framerusercontent.com/images/AqWABtlhNSoTXjxLhvZLetJxQh0.png", alt: "" }
  - { src: "https://framerusercontent.com/images/FKGwP7jv1gWXHQqIuD5Ioi78RFQ.png", alt: "" }
  - { src: "https://framerusercontent.com/images/doAtpX2jDfHrXY1DiDOVpkvKWeU.png", alt: "" }
  - { src: "https://framerusercontent.com/images/YZCZ7i4QjwWLHqou4tOAsNitfg.png", alt: "" }
  - { src: "https://framerusercontent.com/images/qVVKM2iOEN3duXL7c78kHaKJfc.gif", alt: "" }
---

This repository contains a collection of technical implementations and methodological explorations in Geospatial Artificial Intelligence (GeoAI), computer vision, and high-performance spatial computing. The workflows span low-level C++ GPU kernel programming with `PyCUDA`, deep convolutional architectures in `PyTorch` and `Keras`, automated cloud raster pipelines via the Microsoft Planetary Computer STAC API, and large-scale hydrological and vector indexing algorithms.
<br><br>

***
<br>

## **Urban Shadow and Slope Analysis with GPU Programming (`PyCUDA`)**
<br>

High-resolution urban microclimate modeling requires tracing solar rays across millions of pixels, a task that is computationally prohibitive on standard CPUs. This module uses `PyCUDA` on an NVIDIA GeForce RTX 4070 Laptop GPU to execute custom C++ CUDA kernels directly on a 2-foot resolution Digital Surface Model (DSM) of Philadelphia (`EPSG:2272`, 2600 x 2600 pixels).

- **2D Thread Block Architecture:** The raster grid is partitioned into 2D CUDA thread blocks of size `(16, 16, 1)` aligned with 32-thread warp scheduling. Each GPU thread maps to a unique `(x, y)` pixel coordinate via `blockIdx` and `threadIdx` pointers, managing host-to-device memory allocation (`cuda.mem_alloc`, `cuda.memcpy_htod`) and synchronization.
- **Parallel Slope Estimation:** A custom `__global__` C++ kernel (`calculate_slope`) computes finite-difference elevation gradients (`dzdx` and `dzdy`) across 4-connected neighboring cells, converting gradient magnitudes into slope angles in degrees while enforcing boundary guards.
- **Spatio-Temporal Ray-Tracing Shadow Simulation:** A second C++ kernel (`calculate_shadow`) simulates hourly solar radiation and building shade across Philadelphia for July 14, 1998, from 8:00 AM to 5:00 PM. Using solar azimuth and elevation angles derived from the NOAA Solar Calculator (ranging from 90.06 degrees azimuth and 35.17 degrees elevation at 8:00 AM to a solar noon peak of 71.63 degrees elevation at 12:00 PM, and 277.13 degrees azimuth at 5:00 PM), each thread casts a 3D ray up to 2,000 meters across the DSM. If any intersected pixel along the ray path exceeds the projected ray height (`initial_height + dz * t`), the origin pixel is flagged as shadowed. Hourly boolean arrays are exported and compiled via `imageio` into an animated time-series GIF.
<br><br>

***
<br>

## **Deep Neural Networks for Land Cover Classification and Regression**
<br>

This module explores deep learning architectures in `PyTorch` and `Keras` across satellite image classification and tabular real estate valuation.

- **Custom ResNet-Inspired CNN on EuroSAT (`PyTorch`):** Built and trained a 6-layer Convolutional Neural Network from scratch on an NVIDIA A100 GPU to classify 27,000 Sentinel-2 satellite patches (resized to 224 x 224 with ImageNet normalization and random crop/flip augmentation) across 10 land-use/land-cover (LULC) classes using a 70/15/15 train/validation/test split (18,900 / 4,050 / 4,050 images). To prevent spatial dimension collapse across deeper layers, the architecture pairs 3 x 3 convolutions with `padding=1` across three progressive filter stages (two 32-channel layers, two 64-channel layers, and two 128-channel layers), applying 2 x 2 max pooling only at the end of each stage to reduce the 224 x 224 input to a 28 x 28 feature map (100,352 flattened features). Regularized with 50% `Dropout` across three fully connected layers (`100352 -> 256 -> 128 -> 10`) and optimized with Adam (`lr = 0.001`), the custom network improved upon a 2-layer baseline (46.37% validation accuracy) to reach **83.83% validation accuracy** and **82.07% test accuracy**.
- **Pretrained Backbone Benchmarking (`ResNet-50` and `EfficientNet-B0`):** Evaluated transfer learning strategies on the same EuroSAT split. Fine-tuning all layers of an ImageNet-pretrained `ResNet-50` for 10 epochs achieved **96.10% validation accuracy** and **95.16% test accuracy**, whereas freezing the convolutional backbone and training only the linear classification head plateaued at **73.60% validation accuracy**, demonstrating the necessity of domain adaptation for nadir satellite imagery. An `EfficientNet-B0` model (4.02M parameters) was also benchmarked, reaching **93.28% validation accuracy** within 5 epochs.
- **Deep Feed-Forward Regression vs. Tree Ensembles (`Keras` and `XGBoost`):** Constructed a 6-layer sequential dense network (`128 -> 256 -> 256 -> 256 -> 256 -> 1`, 249,857 parameters) with ReLU activations and `ModelCheckpoint` callbacks on the Kaggle House Prices dataset (1,460 training records, expanded from 45 to 149 features via one-hot encoding after filtering missing values). Trained for 500 epochs with Adam, the neural network achieved a validation Mean Absolute Error (MAE) of **$18,850.57**, competitive with untuned `RandomForestRegressor` (**$18,102.38** MAE) and outperforming untuned `XGBRegressor` (**$19,475.02** MAE).
<br><br>

***
<br>

## **Instance Segmentation and Object Detection with Mask R-CNN**
<br>

Implemented an end-to-end instance segmentation and bounding-box detection pipeline in `PyTorch` using `maskrcnn_resnet50_fpn_v2` (46.4M parameters, 304 GFLOPs) initialized with COCO weights.

- **Dataset Engineering and Annotation Alignment:** Curated a custom 400-image dataset (`Pikachu` vs. `not_pikachu` plus background, 403 total polygonal annotations across train, validation, and test splits) exported from Roboflow. Built an automated file-renaming and verification utility (`pikachu_file_renamer.ipynb`) to resolve Roboflow filename serialization mismatches between JSON `imagePath` references and image files.
- **Polygon Rasterization and Augmentation:** Developed a custom PyTorch `Dataset` class that rasterizes JSON polygon vertices into binary `Mask` tensors (`PIL.ImageDraw.polygon`) and derives `xyxy` `BoundingBoxes` via `torchvision.ops.masks_to_boxes`. Training images undergo `torchvision.transforms.v2` pipelines including `CustomRandomIoUCrop`, `ColorJitter`, `RandomGrayscale`, `RandomEqualize`, `RandomPosterize`, and square padding to 512 x 512 resolution.
- **Mixed-Precision Fine-Tuning:** Replaced the pretrained `FastRCNNPredictor` box head and `MaskRCNNPredictor` mask head to match the custom class count, then fine-tuned the network using Automatic Mixed Precision (`torch.amp.autocast` and `GradScaler`), the `AdamW` optimizer (`lr = 5e-4`), and a `OneCycleLR` learning rate scheduler.
<br><br>

***
<br>

## **Statewide Flood Inundation Modeling via the HAND Model (`PySheds`)**
<br>

Conducted a statewide hydrological vulnerability and flood inundation analysis across the entirety of Pennsylvania using Digital Elevation Models (DEMs) and the Height Above Nearest Drainage (HAND) model.

- **Automated USGS DEM Ingestion:** Built a coordinate bounding-box tile generator (`40°N to 43°N`, `81°W to 75°W`) that programmatically queries and streams 28 1-arc-second (~30m resolution) DEM tiles directly from the USGS National Map AWS S3 repository.
- **Hydrological Conditioning and D8 Flow Routing:** Using `PySheds`, each DEM tile undergoes sequential terrain conditioning to ensure continuous hydrological routing: pit detection and filling (`grid.fill_pits`), depression flooding (`grid.fill_depressions`), and flat resolution (`grid.resolve_flats`). The conditioned surface is used to compute D8 directional flow grids and upstream flow accumulation rasters (`grid.accumulation`).
- **HAND Calculation and Statewide Mosaicking:** Drainage channels are delineated by thresholding upstream accumulation (`accumulation > 200` cells), and `grid.compute_hand` calculates the vertical elevation of every pixel relative to its nearest draining stream. Applying a 5-meter channel depth threshold (`np.where(hand < 5, 5 - hand, np.nan)`) estimates localized flood inundation depths across all 28 tiles. The resulting tiles are merged via `rasterio.merge` with `BIGTIFF` and LZW compression, reprojected to Web Mercator (`EPSG:3857`), and masked to the Pennsylvania state boundary.
<br><br>

***
<br>

## **Cloud-Native NAIP Raster Pipelines and Classical ML Land Cover Mapping**
<br>

Developed automated ingestion, spatial alignment, and pixel-level machine learning pipelines for high-resolution (1-meter) National Agriculture Imagery Program (NAIP) 4-band aerial imagery (Red, Green, Blue, Near-Infrared) across Philadelphia.

- **Planetary Computer STAC Ingestion:** Built a fault-tolerant downloader (`naip_downloader`) that queries the Microsoft Planetary Computer STAC API (`pystac-client`, `planetary-computer`) for 2017 NAIP tiles intersecting the Philadelphia boundary (46 tiles), reprojecting city geometries on the fly (`pyproj`) to filter non-intersecting bounding-box tiles, restacking bands into Color-Infrared (CIR) composites, and performing Windows-safe atomic file writes.
- **Sub-Pixel Grid Alignment and Classical ML Classification:** Paired 4-band NAIP imagery (`27,280 x 30,506` pixels in `EPSG:2272`) with Philadelphia's categorical land-use raster (`lu_phily.tif`). Resolved 1-pixel clipping discrepancies caused by polygon masking via explicit affine grid reprojection (`rasterio.warp.reproject` with nearest-neighbor resampling). Sampled 3,500 stratified pixels (500 per land-use class) to benchmark five `scikit-learn` classifiers: Support Vector Machine with an RBF kernel achieved the highest test accuracy (**0.5210**), followed by k-Nearest Neighbors (**0.5114**), Random Forest (**0.5105**), Gaussian Naive Bayes (**0.4410**), and Decision Tree (**0.4295**). The trained classifier was then applied to a 4,30