<p align="center">
  <img src="./assets/logo_mapbiomas_atmosfera.png" alt="MapBiomas Atmosfera" width="480">
</p>

<h1 align="center">MapBiomas Atmosphere — Brazil</h1>

<p align="center">
  Open code behind the MapBiomas Atmosphere maps of temperature, precipitation, air quality and climate extremes across Brazil.
</p>

---

## About

**MapBiomas Atmosphere** is an initiative of the MapBiomas Network dedicated to mapping atmospheric conditions and their dynamics across Brazil. It turns global reanalysis, satellite and atmospheric composition datasets into consistent monthly and annual maps, anomalies, trends and extreme event indicators, harmonized on a common grid.

This is the **official repository** of the scripts used to produce each MapBiomas Atmosphere collection.

## What you will find here

| Collection | Folder | What it contains |
| :-- | :-- | :-- |
| **Collection 2** | [`collection_02/`](./collection_02/) | Data fusion and harmonization (temperature, precipitation and air quality) and derived variables (anomalies, trends and heatwaves). |
| Collection 1 | — | Published, and its data are available. Its scripts are not in this repository, whose history starts with Collection 2. |

The code history of this repository starts with Collection 2, so there is no folder for Collection 1.

Each collection folder is self-contained: it holds all the code for that collection and its own README describing the workflow, every script, the processing environment and how to run it.

## Repository structure

```text
brazil-atmosphere/
├── README.md                  ← you are here
├── assets/                    ← logo and images used in the documentation
└── collection_02/
    ├── README.md              ← Collection 2 documentation
    ├── data_fusion/           ← resampling, bias correction and temporal aggregation
    └── derived_variables/     ← anomalies, trends and heatwave indicators
```

New collections are added as new folders (`collection_03/`, …) on the `main` branch, following the current MapBiomas repository standard.

## Data access

The Collection 2 maps are published as public Google Earth Engine assets under:

```text
projects/mapbiomas-public/assets/brazil/atmosphere/collection2
```

For the methodology, datasets and product definitions, refer to the **MapBiomas Atmosphere Algorithm Theoretical Basis Document (ATBD)**.

## Citation

When using MapBiomas Atmosphere data, scripts or methodology, please follow the official citation guidelines provided on the [MapBiomas website](https://mapbiomas.org).

## Contact

For questions or to report issues, open an [issue](https://github.com/mapbiomas/brazil-atmosphere/issues) or contact:

- Luciana Rizzo — lrizzo@usp.br
- Marco Franco — marco.franco@usp.br
- Márcio Teixeira — mjt@unicamp.br
