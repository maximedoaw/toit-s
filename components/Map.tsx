"use client";

import { useEffect, useState } from "react";

const YAOUNDE_IV_COORDS: [number, number] = [3.8217, 11.5542];

type LeafletModules = {
  L: typeof import("leaflet");
  MapContainer: typeof import("react-leaflet").MapContainer;
  TileLayer: typeof import("react-leaflet").TileLayer;
  Marker: typeof import("react-leaflet").Marker;
  Popup: typeof import("react-leaflet").Popup;
  useMap: typeof import("react-leaflet").useMap;
};

interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  description?: string;
  status?: string;
}

// Wrapper pour accéder au hook useMap
function MapContent({
  leaflet,
  center,
  zoom,
  markers = [],
  previewMarker = null,
  onMapDoubleClick,
  createCustomIcon
}: {
  leaflet: LeafletModules,
  center: [number, number],
  zoom: number,
  markers?: MapMarker[],
  previewMarker?: [number, number] | null,
  onMapDoubleClick?: (lat: number, lng: number) => void,
  createCustomIcon: (color: string, isUser?: boolean) => any
}) {
  const { TileLayer, Marker, Popup, useMap } = leaflet;
  const map = useMap();

  // Handle center or previewMarker changes from parent
  useEffect(() => {
    const target = previewMarker || center;
    if (target) {
      map.flyTo(target, 16, {
        duration: 1.5
      });
    }
  }, [center, previewMarker, map]);

  // Handle click events
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  const { useMapEvents } = leaflet as any;

  useMapEvents({
    dblclick(e: any) {
      if (onMapDoubleClick) {
        onMapDoubleClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });

  const handleLocateMe = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCenter: [number, number] = [position.coords.latitude, position.coords.longitude];
          setUserLocation(newCenter);
          map.flyTo(newCenter, 16, { duration: 1.5 });
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Impossible de récupérer votre position. Veuillez vérifier vos permissions.");
        }
      );
    } else {
      alert("La géolocalisation n'est pas supportée par votre navigateur.");
    }
  };

  const getStatusColor = (status?: string) => {
    const s = status?.toUpperCase();
    if (['OPEN', 'AVAILABLE', 'RESOLVED', 'FUNCTIONAL'].includes(s || '')) return '#22c55e'; // Green
    if (['UNVERIFIED', 'PENDING', 'DIRTY'].includes(s || '')) return '#f97316'; // Orange
    if (['ASSIGNED', 'MAINTENANCE', 'IN_PROGRESS', 'SUBMITTED'].includes(s || '')) return '#3b82f6'; // Blue
    if (['CLOSED', 'BROKEN', 'CRITICAL'].includes(s || '')) return '#ef4444'; // Red
    return '#1a202c'; // Default
  };

  return (
    <>
      <div className="absolute top-4 right-4 z-[1000] pointer-events-auto flex flex-col gap-2">
        <button
          onClick={handleLocateMe}
          className="bg-white/95 hover:bg-white text-[#1a202c] font-black text-[0.6rem] uppercase tracking-widest px-4 py-3 rounded-xl shadow-xl border border-[#1a202c]/5 backdrop-blur transition-all active:scale-95 flex items-center gap-2 group"
          title="Ma Position"
        >
          <span className="text-xs">🎯</span>
          Ma Position
        </button>
        <button
          onClick={() => map.setView(center, zoom)}
          className="bg-white/95 hover:bg-white text-[#1a202c] font-black text-[0.6rem] uppercase tracking-widest px-4 py-3 rounded-xl shadow-xl border border-[#1a202c]/5 backdrop-blur transition-all active:scale-95 flex items-center gap-2 group"
        >
          <span className="group-hover:rotate-180 transition-transform duration-500 text-xs">🔄</span>
          Réinitialiser
        </button>
      </div>

      <TileLayer
        attribution="© OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {userLocation && (
        <Marker position={userLocation} icon={createCustomIcon('#3b82f6', true)}>
          <Popup className="explorer-popup font-sans">
            <div className="p-1 text-center">
              <h3 className="font-bold text-blue-600 mb-1">Votre Position</h3>
              <p className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/40">Exploration en cours</p>
            </div>
          </Popup>
        </Marker>
      )}

      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={[marker.latitude, marker.longitude]}
          icon={createCustomIcon(getStatusColor(marker.status))}
        >
          <Popup className="explorer-popup font-sans">
            <div className="p-1">
              <h3 className="font-bold text-[#1a202c] mb-1">{marker.title}</h3>
              <p className="text-xs text-[#1a202c]/70 leading-relaxed italic">
                {marker.description || "Aucune description disponible."}
              </p>
              {marker.status && (
                <div className="mt-2 flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full`} style={{ backgroundColor: getStatusColor(marker.status) }}></span>
                  <span className="text-[0.6rem] font-bold uppercase tracking-wider text-[#1a202c]/40">{marker.status}</span>
                </div>
              )}
            </div>
          </Popup>
        </Marker>
      ))}

      {markers.length === 0 && (
        <Marker position={center} icon={createCustomIcon('#1a202c')}>
          <Popup className="explorer-popup font-sans">
            <div className="p-1">
              <h3 className="font-bold text-[#1a202c] mb-1">Yaoundé IV</h3>
              <p className="text-xs text-[#1a202c]/70 leading-relaxed italic">
                « Centre de l&apos;expédition Yaoundé IV. »
              </p>
            </div>
          </Popup>
        </Marker>
      )}
      {previewMarker && (
        <Marker position={previewMarker} icon={createCustomIcon('#f97316', false)}>
          <Popup className="explorer-popup font-sans">
            <div className="p-1 text-center">
              <h3 className="font-bold text-orange-600 mb-1">Zone Sélectionnée</h3>
              <p className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/40">Vérification recommandée</p>
            </div>
          </Popup>
        </Marker>
      )}
    </>
  );
}

export default function Map({
  markers = [],
  previewMarker = null,
  onMapDoubleClick,
  center = YAOUNDE_IV_COORDS
}: {
  markers?: MapMarker[],
  previewMarker?: [number, number] | null,
  onMapDoubleClick?: (lat: number, lng: number) => void,
  center?: [number, number]
}) {
  const [leaflet, setLeaflet] = useState<LeafletModules | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadLeaflet() {
      if (typeof window === "undefined") return;

      const [{ default: L }, reactLeaflet] = await Promise.all([
        import("leaflet"),
        import("react-leaflet"),
      ]);

      if (!isMounted) return;

      setLeaflet({
        L,
        MapContainer: reactLeaflet.MapContainer,
        TileLayer: reactLeaflet.TileLayer,
        Marker: reactLeaflet.Marker,
        Popup: reactLeaflet.Popup,
        useMap: reactLeaflet.useMap,
        useMapEvents: (reactLeaflet as any).useMapEvents,
      } as any);
    }

    loadLeaflet();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!leaflet) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[#f3f0e8]/30">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#1a202c]/5 border-t-[#1a202c]/40"></div>
        <p className="font-black uppercase tracking-widest text-[0.55rem] text-[#1a202c]/30 italic leading-none">Localisation en cours...</p>
      </div>
    );
  }

  const { MapContainer, L } = leaflet;

  // Custom icon factory
  const createCustomIcon = (color: string, isUser: boolean = false) => {
    return L.divIcon({
      className: "custom-div-icon",
      html: `
        <div style="color: ${color}; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1)); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); position: relative;">
          ${isUser ? `
            <div class="absolute -inset-1 bg-blue-400 rounded-full animate-ping opacity-20"></div>
            <div class="absolute -inset-2 bg-blue-400 rounded-full animate-pulse opacity-10"></div>
          ` : ''}
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="white" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-map-pin">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <MapContainer
        center={center}
        zoom={14}
        className="h-full w-full"
        zoomControl={false}
        doubleClickZoom={false}
      >
        <MapContent
          leaflet={leaflet}
          center={center}
          zoom={14}
          markers={markers}
          previewMarker={previewMarker}
          onMapDoubleClick={onMapDoubleClick}
          createCustomIcon={createCustomIcon}
        />
      </MapContainer>
    </div>
  );
}

