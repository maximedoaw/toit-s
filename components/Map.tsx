"use client";

import { useEffect, useState } from "react";

const YAOUNDE_COORDS: [number, number] = [3.85, 11.5375];

type LeafletModules = {
  L: typeof import("leaflet");
  MapContainer: typeof import("react-leaflet").MapContainer;
  TileLayer: typeof import("react-leaflet").TileLayer;
  Marker: typeof import("react-leaflet").Marker;
  Popup: typeof import("react-leaflet").Popup;
};

export default function Map() {
  const [leaflet, setLeaflet] = useState<LeafletModules | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadLeaflet() {
      if (typeof window === "undefined") return;

      const [{ default: L }, reactLeaflet] = await Promise.all([
        import("leaflet"),
        import("react-leaflet"),
      ]);

      // Configuration typée des icônes Leaflet pour utiliser les fichiers du dossier /public
      type DefaultIconPrototype = {
        _getIconUrl?: () => string;
      };

      delete (L.Icon.Default.prototype as unknown as DefaultIconPrototype)
        ._getIconUrl;

      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "/marker-icon-2x.png",
        iconUrl: "/marker-icon.png",
        shadowUrl: "/marker-shadow.png",
      });

      if (!isMounted) return;

      setLeaflet({
        L,
        MapContainer: reactLeaflet.MapContainer,
        TileLayer: reactLeaflet.TileLayer,
        Marker: reactLeaflet.Marker,
        Popup: reactLeaflet.Popup,
      });
    }

    loadLeaflet();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!leaflet) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center rounded-2xl border border-sky-200/80 bg-sky-50/60 text-sm text-sky-900/70">
        Chargement de la carte de Yaoundé…
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Popup } = leaflet;

  return (
    <MapContainer
      center={YAOUNDE_COORDS} // Yaoundé, Cameroun
      zoom={13}
      className="h-[400px] w-full rounded-2xl shadow-xl shadow-sky-900/20 ring-1 ring-sky-200"
    >
      <TileLayer
        attribution="© OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <Marker position={YAOUNDE_COORDS}>
        <Popup>
          Vue sur Yaoundé, Cameroun – point de repère nautique.
        </Popup>
      </Marker>
    </MapContainer>
  );
}

