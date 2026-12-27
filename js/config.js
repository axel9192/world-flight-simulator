// Proveedores de mosaicos (Web Mercator). Cambia las URL para usar otro; respeta su licencia.
window.S=window.S||{};
S.config={
 search:'https://nominatim.openstreetmap.org/search?format=json&limit=6&q=',
 buildings:'https://overpass-api.de/api/interpreter',
 imagery:'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg',
 elevation:'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
 credit:'Sentinel-2 cloudless (s2maps.eu) de EOX, datos Copernicus modificados 2016-2017, CC BY 4.0. Relieve: Terrain Tiles (AWS Open Data).',
 places:{madrid:['Madrid, en pista',40.49,-3.575,0],alps:['Alpes, Mont Blanc',45.80,6.86,5500],canyon:['Gran Cañón',36.10,-112.11,3200],teide:['Tenerife, Teide',28.27,-16.64,4800]}
};
// Ortofotos oficiales sin clave. caja = [latMin, latMax, lonMin, lonMax]
S.config.regional=[
 {max:18,cr:'PNOA © Instituto Geográfico Nacional de España',boxes:[[36,43.4,-7,3.3],[27.5,29.5,-18.2,-13.3]],url:'https://www.ign.es/wmts/pnoa-ma?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=OI.OrthoimageCoverage&STYLE=default&TILEMATRIXSET=GoogleMapsCompatible&FORMAT=image/jpeg&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}'},
 {max:18,cr:'© IGN Francia',boxes:[[43.4,50.8,-4.8,7]],url:'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/jpeg&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}'},
 {max:16,cr:'Imágenes: USGS The National Map',boxes:[[32.8,49,-124.5,-67],[26,32.8,-97,-80]],url:'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}'},
 {max:18,cr:'Fotos: GSI Japón (地理院タイル)',boxes:[[31,45.5,129.6,146]],url:'https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg'}
];
S.config.regionFor=(la,lo)=>S.config.regional.find(r=>r.boxes.some(([a,b,c,d])=>la>=a&&la<=b&&lo>=c&&lo<=d));
// Pega aquí tu clave de MapTiler para tener alta resolución en todo el mundo sin escribirla en el menú
S.config.maptilerKey='';
S.config.regional.push(
 {max:18,cr:'© swisstopo',boxes:[[45.8,47.8,7,10.5]],url:'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg'},
 {max:18,cr:'Fotos: PDOK / Beeldmateriaal Nederland, CC BY 4.0',boxes:[[50.8,53.5,4,7]],url:'https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0/Actueel_orthoHR/EPSG:3857/{z}/{x}/{y}.jpeg'});
