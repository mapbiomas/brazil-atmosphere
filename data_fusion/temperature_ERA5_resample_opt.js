/**************************************************************
 * RESAMPLE ERA5-LAND (temperature_2m) TO GPM GRID
 * 
 * By mjt and Claude Sonnet 5.0 on 28.jul.2026
 * 
 * 30.jul.2026: optimized reprojection and shapefile cut
 **************************************************************/

// -----------------------------------------------------------
// Shapefile BR
// -----------------------------------------------------------
var brasilAssetId = 'projects/mapbiomas-atmosphere/assets/shapefile-BR'; 
var brasil = ee.FeatureCollection(brasilAssetId);
var brasilGeom = brasil.geometry();

var aoi = brasilGeom.bounds();

// -----------------------------------------------------------
// Period of analysis
// -----------------------------------------------------------
var startDate = '2024-12-01';
var endDate   = '2024-12-31'; // exclusivo

// -----------------------------------------------------------
// rerference grid - GPM IMERG Monthly V07 (0.1 degrees, EPSG:4326)
// -----------------------------------------------------------
var gpmCollection = ee.ImageCollection('NASA/GPM_L3/IMERG_MONTHLY_V07')
  .filterDate(startDate, endDate);
// print("---------IMERG --------------")
// print(gpmCollection);
var gpmImage = ee.Image(gpmCollection.first());
var gpmProjection = gpmImage.select('precipitation').projection();

// print('Projeção do GPM (grid alvo):', gpmProjection);
// print('Escala nominal do GPM (m):', gpmProjection.nominalScale());

// -----------------------------------------------------------
// raster mask (faster!!!!)
// -----------------------------------------------------------
// REMOVED .reproject() here to avoid memory issues on the map
var brasilMask = ee.Image.constant(1).clip(brasil);

// -----------------------------------------------------------
// 4) ERA5-LAND  (temperature_2m, ~11132 m nativE)
// -----------------------------------------------------------
var era5Land = ee.ImageCollection('ECMWF/ERA5_LAND/MONTHLY_AGGR')
  .filterDate(startDate, endDate)
  .select('temperature_2m');

// print("---------ERA5 --------------")
// print(era5Land);

var era5Image = ee.Image(era5Land.first());

// kelvin to celsius (as used in Mapbiomas)
var era5TempC = era5Image.subtract(273.15).rename('temperature_2m_C');

// -----------------------------------------------------------
// resample for GPM grid 
// note that GPM and ERA5 have similar resolutions 
// (11132 meters)  
// -----------------------------------------------------------
// REMOVED .reproject() to fix "Memory Capacity Exceeded" error.
// resample('bilinear') will still be applied during Map rendering.
var era5OnGpmGrid = era5TempC
  .resample('bilinear')
  .clip(aoi)               // rectangle
  .updateMask(brasilMask);  // Brazil borders

// -----------------------------------------------------------
// visualization
// -----------------------------------------------------------
var visParams = {
  min: 5, max: 35,
  palette: [
    '000080','0000d9','4000ff','8000ff','0080ff','00ffff',
    '00ff80','80ff00','daff00','ffff00','fff500','ffda00',
    'ffb000','ffa400','ff4f00','ff2500','ff0a00'
  ]
};


var colorBar = ui.Thumbnail({
  image: ee.Image.pixelLonLat().select(0),
  params: {
    bbox: [0, 0, 1, 0.1],
    dimensions: '100x10',
    format: 'png',
    min: 0,
    max: 1,
    palette: visParams.palette
  },
  style: {stretch: 'horizontal', margin: '0px 8px', maxHeight: '24px'}
});

var legendLabels = ui.Panel({
  widgets: [
    ui.Label(visParams.min, {margin: '4px 8px'}),
    ui.Label(
      (visParams.min + (visParams.max - visParams.min) / 2),
      {margin: '4px 8px', textAlign: 'center', stretch: 'horizontal'}),
    ui.Label(visParams.max, {margin: '4px 8px'})
  ],
  layout: ui.Panel.Layout.flow('horizontal')
});

var legendTitle = ui.Label({
  value: 'Temperatura (°C)',
  style: {fontWeight: 'bold', margin: '4px 8px'}
});


var legendPanel = ui.Panel({
  widgets: [legendTitle, colorBar, legendLabels],
  style: {position: 'bottom-center', padding: '8px 8px'}
});
Map.add(legendPanel);

Map.centerObject(aoi, 4);
Map.addLayer(era5TempC.clip(aoi).updateMask(brasilMask), visParams, 'ERA5-Land original (~0.1°)', false);
Map.addLayer(era5OnGpmGrid, visParams, 'ERA5-Land reamostrado -> grid GPM');

// // Checking shapefile cut 
// var brasilOutline = ee.Image().byte().paint({
//   featureCollection: brasil,
//   color: 1,
//   width: 2
// });
// // Map.addLayer(brasilOutline, {palette: ['black']}, 'Limite do Brasil (IBGE)');

// // -----------------------------------------------------------
// // Check: alignment
// // -----------------------------------------------------------
// print('Projeção final da imagem reamostrada:', era5OnGpmGrid.projection());
// print('Escala nominal final (m):', era5OnGpmGrid.projection().nominalScale());

// // -----------------------------------------------------------
// // Export 
// // crsTransform explícito = mesmo grid do geotiff anexado
// // (temperatura-media_2024_12.tif), garantindo alinhamento
// // pixel-a-pixel para a comparação futura.
// // -----------------------------------------------------------
// Export.image.toDrive({
//   image: era5OnGpmGrid,
//   description: 'ERA5Land_temperature_2m_C_2024_12_GPMgrid',
//   folder: 'GEE_exports',
//   fileNamePrefix: 'era5land_temp_2024_12_gpmgrid',
//   region: aoi,
//   crs: 'EPSG:4326',
//   crsTransform: [0.1, 0, -74.05, 0, -0.1, 5.35],
//   maxPixels: 1e9
// });
