import { OpenStreetMapProvider } from 'leaflet-geosearch';
import asistencia from './asistencia';
import eliminarComentario from './eliminarComentario'

const lat = document.querySelector('#lat').value || 51.505;
const lng = document.querySelector('#lng').value || -0.09;
const direccion = document.querySelector('#direccion').value || '';

const map = L.map('mapa').setView([lat, lng], 15);

let markers = new L.FeatureGroup().addTo(map);
let marker;

const geocodeService = L.esri.Geocoding.geocodeService()

//Colocar el pin en edicion
if (lat && lng) {
  //Agregar el pin 
  marker = new L.marker([lat, lng], {
    draggable: true,
    autoPan: true,
  })
    .addTo(map)
    .bindPopup(direccion)
    .openPopup()

  //Detectar el movimiento del marker
  marker.on('moveend', function (e) {
    marker = e.target;
    const posicion = marker.getLatLng();
    map.panTo(new L.LatLng(posicion.lat, posicion.lng));

    geocodeService.reverse().latlng(posicion, 15).run(function (error, result) {
      llenarInputs(result)

      //Asigna los valores al popup del marker
      marker.bindPopup(result.address.LongLabel).openPopup()
    })

  });

  markers.addLayer(marker);
}

const token = "AAPK920a0bb6164f4771baac441d0777575211yFWL2LGNrd0dDnqiWYxTHLbFtOeOkNSLpat_-3ep2q84eDxGvbV_Ipyn6WCPhi";

document.addEventListener('DOMContentLoaded', () => {
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  //Buscar la direccion
  const buscador = document.querySelector('#formbuscador');
  buscador.addEventListener('input', buscarDireccion);
});

function buscarDireccion(e) {

  if (e.target.value.length > 8) {
    //Si existe un marcador, eliminarlo
    markers.clearLayers();

    //Utilizar el provider y geocoder
    const provider = new OpenStreetMapProvider();

    provider.search({ query: e.target.value }).then(resultado => {
      geocodeService.reverse().latlng(resultado[0].bounds[0], 15).run(function (error, result) {

        llenarInputs(resultado[0])

        //Mostrar el mapa
        map.setView([resultado[0].y, resultado[0].x], 15);

        //Agregar el pin 
        marker = new L.marker([resultado[0].y, resultado[0].x], {
          draggable: true,
          autoPan: true,
        })
          .addTo(map)
          .bindPopup(resultado[0].label)
          .openPopup()

        //Detectar el movimiento del marker
        marker.on('moveend', function (e) {
          marker = e.target;
          const posicion = marker.getLatLng();
          map.panTo(new L.LatLng(posicion.lat, posicion.lng));

          geocodeService.reverse().latlng(posicion, 15).run(function (error, result) {
            llenarInputs(result)

            //Asigna los valores al popup del marker
            marker.bindPopup(result.address.LongLabel).openPopup()
          })

        });

        //Asignar el marker al featuregroup
        markers.addLayer(marker);
      })

    })
  }
};

function llenarInputs(resulado) {
  console.log(resulado)
  document.querySelector('#direccion').value = resulado?.address?.Address ?? '';
  document.querySelector('#ciudad').value = resulado?.address?.City ?? '';
  document.querySelector('#estado').value = resulado?.address?.Region ?? '';
  document.querySelector('#pais').value = resulado?.address?.CountryCode ?? '';
  document.querySelector('#lat').value = resulado?.latlng?.lat ?? '';
  document.querySelector('#lng').value = resulado?.latlng?.lng ?? '';
}