# MapBiomas Atmosphere — Collection 2

## About
**MapBiomas Atmosphere** is an initiative of the MapBiomas Network dedicated to mapping atmospheric conditions and dynamics across Brazil. This repository contains the Python and Google Earth Engine (GEE) scripts used to produce **MapBiomas Atmosphere Collection 2**. 

The processing workflow is organized into two main components:
* **Data fusion and harmonization:** Resampling datasets to a common spatial grid, applying bias correction, and performing temporal aggregation into monthly and annual products.
* **Calculation of derived variables:** Computing temperature and precipitation anomalies, trends, and extreme event indicators.

For a detailed description of the methodology, datasets, processing steps, and products, please refer to the **MapBiomas Atmosphere Algorithm Theoretical Basis Document (ATBD)**.

---

## Repository Structure
Collection 2 is organized into two main processing directories:

```text
collection_02/
├── data_fusion/
│   ├── temperature_ERA5_resample_opt.js
│   ├── precipitation_gpm_processing.js
│   ├── airqual_download_processing.ipynb
│   └── precipitation_bias_correction_v3.ipynb
└── derived_variables/
    ├── temperature_anomaly_trend.ipynb
    ├── precipitation_anom_bias_corrected.ipynb
    ├── 00_get_heatWaves.py
    └── 00c_aggregate_heatwaves.py
```

---

## 1. Data Fusion and Harmonization
The `data_fusion` workflow generates the core temperature, precipitation, and air quality maps for MapBiomas Atmosphere Collection 2. The processing chain begins with spatial resampling to a common reference grid (**ERA5-Land**) and subsequently applies bias correction and temporal aggregation to generate consistent monthly and annual atmospheric products.

### Scripts
* **`temperature_ERA5_resample_opt.js`**: Processes temperature data from ERA5-Land, performing spatial and temporal resampling.
* **`precipitation_gpm_processing.js`**: Processes precipitation data from ERA5-Land and GPM, performing spatial and temporal resampling, as well as calculating the number of dry days (without rain) and persistent rain days.
* **`precipitation_bias_correction_v3.ipynb`**: Applies bias correction to historical ERA5-Land precipitation data (1985–1997) using the GPM dataset (1998–2025) as a reference.
* **`airqual_download_processing.ipynb`**: Downloads and processes air quality data from CAMS-EAC4, performing spatial and temporal resampling.

---

## 2. Derived Variables
The `derived_variables` workflow calculates secondary climate indicators from the harmonized temperature and precipitation datasets, including anomalies, long-term trends, and extreme event metrics.

### Scripts
* **`temperature_anomaly_trend.ipynb`**: 
  * Calculates monthly and annual mean temperature anomalies using the 1991–2020 climatological period as a reference.
  * Computes temperature trends for the 1991–2020 climatological period based on annual mean temperature time series.
* **`precipitation_anom_bias_corrected.ipynb`**: Calculates monthly and annual mean precipitation anomalies using the 1991–2020 climatological period as a reference.
* **`00_get_heatWaves.py`**: Detects heatwave days based on the Warm Spell Duration Index (WSDI) method—defined as at least 6 consecutive days with maximum daily temperatures exceeding the 90th percentile of a 5-day moving window (relative to the 1991–2020 climatological reference period).
* **`00c_aggregate_heatwaves.py`**: Aggregates the total number of detected heatwave days by month and year.

---

## Processing Environment
* **Google Earth Engine (JavaScript):** Used for initial spatial/temporal resampling and climate indicator extraction.
* **Python (`.py` and `.ipynb`):** Used for bias correction, CAMS air quality data processing, anomaly/trend calculations, and heatwave detection.
* **Dependencies:** The workflow relies on specific MapBiomas GEE assets and auxiliary datasets referenced within each script.

---

## Products
The Collection 2 workflow supports the generation of the following MapBiomas Atmosphere products:
* Monthly maps of atmospheric conditions
* Annual maps of atmospheric conditions
* Climate statistics and long-term trends

For exact definitions and methodological details of each product, refer to the **MapBiomas Atmosphere Collection 2 ATBD**.

---

## How to Use

### Google Earth Engine Scripts
1. Open the [Google Earth Engine Code Editor](https://code.earthengine.google.com).
2. Copy, import, or sync the `.js` scripts from this repository.
3. Review and update the input asset paths, parameters, target years, and biome configurations defined at the top of each script before running.

### Python Scripts & Notebooks
1. Clone or download this repository to your local machine.
2. Open the `.py` or `.ipynb` files in your preferred IDE or environment (e.g., VS Code, PyCharm, or Jupyter Notebook).
3. Verify the local file paths, parameters, target years, and biome configurations defined in each script before execution.

---

## Citation
When using MapBiomas Atmosphere data, scripts, or methodology, please follow the official citation guidelines provided on the [MapBiomas website](https://mapbiomas.org).

## Contact

Luciana Rizzo
lrizzo@usp.br

Marco Franco
marco.franco@usp.br

Márcio Teixeira
mjt@unicamp.br
