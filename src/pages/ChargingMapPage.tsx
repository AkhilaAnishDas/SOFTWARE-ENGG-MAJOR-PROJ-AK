/// <reference types="google.maps" />
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import {
  Compass,
  ExternalLink,
  List,
  Map as MapIcon,
  Navigation,
  Search,
  Star,
  X,
  Zap,
} from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import {
  DataSourceBadge,
  LockStatusIndicator,
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";
import type { ChargePoint } from "../types/vidyut.ts";

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? "";

interface PublicEvPlace {
  id: string;
  name: string;
  address: string;
  location: google.maps.LatLngLiteral;
  rating: number | null;
  ratingCount: number | null;
  googleMapsURI: string | null;
  connectorSummary: string | null;
}

interface RouteSummaryInfo {
  distanceMeters: number;
  durationMillis: number;
  destinationName: string;
  usedUserOrigin: boolean;
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return (
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("OVER_QUERY_LIMIT") ||
    msg.includes("429") ||
    msg.includes("Quota")
  );
}

function serializeEndpoint(pt: google.maps.LatLngLiteral | null | undefined): string {
  if (!pt) return "";
  return `${pt.lat.toFixed(5)},${pt.lng.toFixed(5)}`;
}

// RouteDisplay using modern Routes API (`routesLib.Route.computeRoutes`), never legacy DirectionsService
const RouteOverlay: React.FC<{
  origin: google.maps.LatLngLiteral | null;
  destination: { lat: number; lng: number; name: string } | null;
  usedUserOrigin: boolean;
  onSummary: (info: RouteSummaryInfo | null) => void;
  onError: (msg: string | null) => void;
}> = ({ origin, destination, usedUserOrigin, onSummary, onError }) => {
  const map = useMap();
  const routesLib = useMapsLibrary("routes");
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastKeyRef = useRef<string | null>(null);
  const originRef = useRef(origin);
  const destinationRef = useRef(destination);
  const onSummaryRef = useRef(onSummary);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    originRef.current = origin;
    destinationRef.current = destination;
    onSummaryRef.current = onSummary;
    onErrorRef.current = onError;
  });

  const originKey = serializeEndpoint(origin);
  const destKey = serializeEndpoint(destination);

  useEffect(() => {
    if (!originKey || !destKey) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastKeyRef.current = null;
      onSummaryRef.current(null);
      onErrorRef.current(null);
      return;
    }

    if (!map || !routesLib) return;

    const reqKey = `${originKey}->${destKey}`;
    if (lastKeyRef.current === reqKey) return;

    let cancelled = false;
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    const request: google.maps.routes.ComputeRoutesRequest = {
      origin: originRef.current!,
      destination: { lat: destinationRef.current!.lat, lng: destinationRef.current!.lng },
      travelMode: "DRIVING" as google.maps.TravelMode,
      fields: ["path", "distanceMeters", "durationMillis", "viewport"],
    };

    routesLib.Route.computeRoutes(request)
      .then(({ routes }) => {
        if (cancelled) return;
        lastKeyRef.current = reqKey;
        if (!routes || routes.length === 0) {
          onSummaryRef.current(null);
          onErrorRef.current("No driving route returned for this destination.");
          return;
        }
        const primaryRoute = routes[0];
        const created = primaryRoute.createPolylines();
        created.forEach((poly) => {
          poly.setOptions({
            strokeColor: "#2E6D5D",
            strokeWeight: 6,
            strokeOpacity: 0.9,
          });
          poly.setMap(map);
        });
        polylinesRef.current = created;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        onErrorRef.current(null);
        onSummaryRef.current({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          destinationName: destinationRef.current?.name ?? "",
          usedUserOrigin,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        lastKeyRef.current = reqKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
        }
        onSummaryRef.current(null);
        onErrorRef.current(
          err instanceof Error ? err.message : "Unable to load route directions."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, originKey, destKey, usedUserOrigin]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
};

// Marker with anchored InfoWindow using AdvancedMarker + Pin
const StationMarkerPin: React.FC<{
  position: google.maps.LatLngLiteral;
  title: string;
  selected: boolean;
  kind: "live" | "demo" | "fault";
  onClick: () => void;
  onCloseInfo: () => void;
  infoContent: React.ReactNode;
}> = ({ position, title, selected, kind, onClick, onCloseInfo, infoContent }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const pinPalette =
    kind === "live"
      ? { background: "#2E6D5D", borderColor: "#191817", glyphColor: "#ECE6DA" }
      : kind === "fault"
        ? { background: "#C75D42", borderColor: "#191817", glyphColor: "#191817" }
        : { background: "#D49B2A", borderColor: "#191817", glyphColor: "#191817" };

  return (
    <>
      <AdvancedMarker ref={markerRef} position={position} title={title} onClick={onClick}>
        <Pin
          background={pinPalette.background}
          borderColor={pinPalette.borderColor}
          glyphColor={pinPalette.glyphColor}
          scale={selected ? 1.25 : 1.0}
        />
      </AdvancedMarker>
      {selected && marker && (
        <InfoWindow anchor={marker} maxWidth={290} onCloseClick={onCloseInfo}>
          <div className="text-[#26211D] p-1 space-y-1.5 text-xs">{infoContent}</div>
        </InfoWindow>
      )}
    </>
  );
};

// Inner Map & Places orchestrator mounted inside <APIProvider>
const ChargingMapWorkspace: React.FC = () => {
  const {
    chargePoints,
    language,
    focusedStationId,
    setFocusedStationId,
    setSimSelectedStationId,
    navigate,
    user,
  } = useApp();
  const t = getCopy(language);
  const map = useMap();
  const placesLib = useMapsLibrary("places");

  const initialStation = useMemo(() => {
    if (focusedStationId) {
      return chargePoints.find((c) => c.id === focusedStationId) ?? chargePoints[0];
    }
    return chargePoints[0];
  }, [chargePoints, focusedStationId]);

  const [searchInput, setSearchInput] = useState<string>(
    initialStation ? `${initialStation.city}` : "Mumbai"
  );
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [livePlaces, setLivePlaces] = useState<PublicEvPlace[]>([]);
  const [placesLoading, setPlacesLoading] = useState<boolean>(false);
  const [placesError, setPlacesError] = useState<string | null>(null);

  const [showLiveLayer, setShowLiveLayer] = useState<boolean>(true);
  const [showDemoLayer, setShowDemoLayer] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<"map" | "list">("map");

  const [selectedLive, setSelectedLive] = useState<PublicEvPlace | null>(null);
  const [selectedDemo, setSelectedDemo] = useState<ChargePoint | null>(
    focusedStationId ? initialStation : null
  );

  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [routeTarget, setRouteTarget] = useState<{ lat: number; lng: number; name: string } | null>(
    null
  );
  const [routeSummary, setRouteSummary] = useState<RouteSummaryInfo | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastAutoKeyRef = useRef<string | null>(null);
  const initialSearchDoneRef = useRef<boolean>(false);

  // Sync map center if focusedStationId changes
  useEffect(() => {
    if (focusedStationId && map) {
      const target = chargePoints.find((c) => c.id === focusedStationId);
      if (target) {
        setSelectedDemo(target);
        setSelectedLive(null);
        map.panTo({ lat: target.lat, lng: target.lng });
        map.setZoom(13);
      }
      setFocusedStationId(null);
    }
  }, [focusedStationId, chargePoints, map, setFocusedStationId]);

  // Debounced Places API (New) AutocompleteSuggestion with session token
  useEffect(() => {
    if (!placesLib) return;
    const trimmed = searchInput.trim();
    if (trimmed.length < 3) {
      setSuggestions([]);
      return;
    }

    const reqKey = `${trimmed}::${language}`;
    if (lastAutoKeyRef.current === reqKey) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      lastAutoKeyRef.current = reqKey;

      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
      }

      placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: trimmed,
        includedRegionCodes: ["in"],
        language,
        sessionToken: sessionTokenRef.current,
      })
        .then((res) => {
          if (cancelled) return;
          setSuggestions(res.suggestions.slice(0, 5));
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
          }
          setSuggestions([]);
        });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [placesLib, searchInput, language]);

  const runEvTextSearch = useCallback(
    async (queryText: string, centerBias?: google.maps.LatLngLiteral) => {
      if (!placesLib) return;
      const clean = queryText.trim() || "Mumbai";
      setPlacesLoading(true);
      setPlacesError(null);
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: `${clean} EV charging station`,
          fields: [
            "id",
            "displayName",
            "formattedAddress",
            "location",
            "rating",
            "userRatingCount",
            "googleMapsURI",
            "evChargeOptions",
          ],
          maxResultCount: 12,
          region: "IN",
          language,
          ...(centerBias
            ? {
                locationBias: {
                  center: centerBias,
                  radius: 20000,
                },
              }
            : {}),
        });

        const parsed: PublicEvPlace[] = (places ?? [])
          .filter((p) => Boolean(p.location))
          .map((p) => {
            const loc = p.location!;
            const aggs = p.evChargeOptions?.connectorAggregations ?? [];
            const connectorSummary =
              aggs.length > 0
                ? aggs
                    .map(
                      (a) =>
                        `${a.type ?? "EV"} (${a.maxChargeRateKw ?? "?"} kW × ${a.count ?? 1})`
                    )
                    .join(" · ")
                : null;

            return {
              id: p.id,
              name: p.displayName ?? "EV Charging Station",
              address: p.formattedAddress ?? "",
              location: { lat: loc.lat(), lng: loc.lng() },
              rating: p.rating ?? null,
              ratingCount: p.userRatingCount ?? null,
              googleMapsURI: p.googleMapsURI ?? null,
              connectorSummary,
            };
          });

        setLivePlaces(parsed);
        if (parsed.length > 0 && map) {
          map.panTo(parsed[0].location);
          map.setZoom(12);
        }
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
        }
        setPlacesError(
          err instanceof Error ? err.message : "Could not search Google Places EV locations."
        );
      } finally {
        setPlacesLoading(false);
      }
    },
    [placesLib, language, map]
  );

  // One-time initial live query when library loads
  useEffect(() => {
    if (!placesLib || initialSearchDoneRef.current) return;
    initialSearchDoneRef.current = true;
    void runEvTextSearch(initialStation?.city ?? "Mumbai", {
      lat: initialStation?.lat ?? 19.0653,
      lng: initialStation?.lng ?? 72.8685,
    });
  }, [placesLib, initialStation, runEvTextSearch]);

  const handleSelectSuggestion = async (suggestion: google.maps.places.AutocompleteSuggestion) => {
    const pred = suggestion.placePrediction;
    if (!placesLib || !pred) return;
    setSuggestions([]);
    const label = pred.text.text;
    setSearchInput(label);
    const place = pred.toPlace();
    try {
      await place.fetchFields({
        fields: ["location", "viewport", "displayName"],
      });
      sessionTokenRef.current = null;
      const loc = place.location
        ? { lat: place.location.lat(), lng: place.location.lng() }
        : undefined;
      if (loc && map) {
        map.panTo(loc);
        map.setZoom(13);
      }
      await runEvTextSearch(place.displayName ?? label, loc);
    } catch (err: unknown) {
      sessionTokenRef.current = null;
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
      }
    }
  };

  const handleRequestGeolocation = () => {
    setGeoNotice(null);
    if (!navigator.geolocation) {
      setGeoNotice(t.maps.geolocationDenied);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setGeoNotice(t.maps.geolocationSuccess);
        if (map) {
          map.panTo(coords);
          map.setZoom(13);
        }
        void runEvTextSearch("nearby", coords);
      },
      () => {
        setGeoNotice(t.maps.geolocationDenied);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const defaultRouteOrigin = useMemo(() => {
    if (userLocation) return userLocation;
    return { lat: 19.0653, lng: 72.8685 }; // Default BKC Mumbai Hub
  }, [userLocation]);

  const handleGetDirections = (lat: number, lng: number, name: string) => {
    setRouteTarget({ lat, lng, name });
    setViewMode("map");
  };

  return (
    <div className="space-y-5">
      <PageSectionHeader
        title={t.maps.title}
        subtitle={t.maps.subtitle}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <DataSourceBadge kind="LIVE" label={t.maps.layerGooglePlaces} />
            <DataSourceBadge kind="DEMO" label={t.maps.layerDemoHubs} />
          </div>
        }
      />

      {/* Search, Geolocation, Layer Toggles & View Switcher */}
      <VidyutCard className="p-4 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
          <div className="relative flex-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSuggestions([]);
                void runEvTextSearch(searchInput);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#5C5248] dark:text-[#ADA496] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t.maps.searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#EFEAE0]/70 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] text-sm text-[#26211D] dark:text-[#ECE6DA] focus:outline-2 focus:outline-[#D49B2A]"
                />
              </div>
              <VidyutButton type="submit" disabled={placesLoading}>
                <Search className="w-4 h-4" />
                <span>{t.maps.searchAreaBtn}</span>
              </VidyutButton>
            </form>

            {suggestions.length > 0 && (
              <ul className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/25 dark:border-[#3A3632] shadow-xl overflow-hidden">
                {suggestions.map((sug, idx) => {
                  const pred = sug.placePrediction;
                  if (!pred) return null;
                  return (
                    <li key={pred.placeId || idx}>
                      <button
                        type="button"
                        onClick={() => void handleSelectSuggestion(sug)}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#E6DFD0] dark:hover:bg-[#2F2C29] text-[#26211D] dark:text-[#ECE6DA] cursor-pointer flex items-center gap-2 border-b last:border-b-0 border-[#26211D]/10 dark:border-[#3A3632]/50"
                      >
                        <Compass className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89] shrink-0" />
                        <span className="truncate">{pred.text.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <VidyutButton variant="teal" onClick={handleRequestGeolocation}>
              <Navigation className="w-4 h-4" />
              <span>{t.maps.myLocationBtn}</span>
            </VidyutButton>
            {routeTarget && (
              <VidyutButton
                variant="secondary"
                onClick={() => {
                  setRouteTarget(null);
                  setRouteSummary(null);
                  setRouteError(null);
                }}
              >
                <X className="w-4 h-4" />
                <span>{t.maps.clearRouteBtn}</span>
              </VidyutButton>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#26211D]/12 dark:border-[#3A3632]">
          {/* Layer toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLiveLayer((s) => !s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                showLiveLayer
                  ? "bg-[#2E6D5D] text-[#F7F4EC] border-[#191817]/25"
                  : "bg-[#E6DFD0]/50 dark:bg-[#2F2C29] text-[#5C5248] dark:text-[#ADA496] border-[#26211D]/15 dark:border-[#3A3632]"
              }`}
            >
              🗺️ {t.maps.layerGooglePlaces} ({livePlaces.length})
            </button>
            <button
              type="button"
              onClick={() => setShowDemoLayer((s) => !s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                showDemoLayer
                  ? "bg-[#D49B2A] text-[#191817] border-[#26211D]/25"
                  : "bg-[#E6DFD0]/50 dark:bg-[#2F2C29] text-[#5C5248] dark:text-[#ADA496] border-[#26211D]/15 dark:border-[#3A3632]"
              }`}
            >
              ⚡ {t.maps.layerDemoHubs} ({chargePoints.length})
            </button>
          </div>

          {/* Map / List toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#E6DFD0] dark:bg-[#2F2C29]">
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                viewMode === "map"
                  ? "bg-[#191817] text-[#ECE6DA]"
                  : "text-[#26211D] dark:text-[#ADA496]"
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>{t.maps.viewMap}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                viewMode === "list"
                  ? "bg-[#191817] text-[#ECE6DA]"
                  : "text-[#26211D] dark:text-[#ADA496]"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>{t.maps.viewList}</span>
            </button>
          </div>
        </div>

        {(geoNotice || placesError || routeError) && (
          <div className="text-xs space-y-1">
            {geoNotice && <p className="text-[#2E6D5D] dark:text-[#589E89] font-semibold">{geoNotice}</p>}
            {placesError && (
              <div className="flex items-center justify-between gap-2 text-[#9E3E26] dark:text-[#C75D42] font-semibold">
                <span>{placesError}</span>
                <button
                  type="button"
                  onClick={() => void runEvTextSearch(searchInput)}
                  className="underline cursor-pointer"
                >
                  {t.maps.retrySearch}
                </button>
              </div>
            )}
            {routeError && (
              <p className="text-[#9E3E26] dark:text-[#C75D42] font-semibold">{routeError}</p>
            )}
          </div>
        )}
      </VidyutCard>

      {/* Main Split: Map / List + Active Detail & Route Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        <div className="lg:col-span-2">
          {viewMode === "map" ? (
            <VidyutCard className="overflow-hidden h-[520px] relative">
              {placesLoading && (
                <div className="absolute top-3 left-3 z-20 px-3 py-1.5 rounded-xl bg-[#191817]/90 text-[#ECE6DA] text-xs font-semibold shadow">
                  {t.maps.loadingPlaces}
                </div>
              )}
              <GoogleMap
                mapId="DEMO_MAP_ID"
                defaultCenter={{
                  lat: initialStation?.lat ?? 19.0653,
                  lng: initialStation?.lng ?? 72.8685,
                }}
                defaultZoom={6}
                gestureHandling="greedy"
                className="w-full h-full"
                internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
              >
                <RouteOverlay
                  origin={routeTarget ? defaultRouteOrigin : null}
                  destination={routeTarget}
                  usedUserOrigin={Boolean(userLocation)}
                  onSummary={setRouteSummary}
                  onError={setRouteError}
                />

                {userLocation && (
                  <AdvancedMarker position={userLocation} title={t.maps.routeOriginUser}>
                    <Pin background="#589E89" borderColor="#191817" glyphColor="#191817" scale={0.95} />
                  </AdvancedMarker>
                )}

                {showLiveLayer &&
                  livePlaces.map((place) => (
                    <StationMarkerPin
                      key={place.id}
                      position={place.location}
                      title={place.name}
                      kind="live"
                      selected={selectedLive?.id === place.id}
                      onClick={() => {
                        setSelectedLive(place);
                        setSelectedDemo(null);
                      }}
                      onCloseInfo={() => setSelectedLive(null)}
                      infoContent={
                        <>
                          <p className="font-bold text-sm">{place.name}</p>
                          <p className="text-[#5C5248]">{place.address}</p>
                          <p className="italic text-[11px] text-[#5C5248]">
                            {t.maps.availabilityDisclaimer}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              handleGetDirections(place.location.lat, place.location.lng, place.name)
                            }
                            className="mt-1 px-2.5 py-1 rounded-lg bg-[#2E6D5D] text-[#F7F4EC] font-semibold cursor-pointer"
                          >
                            {t.maps.getDirections}
                          </button>
                        </>
                      }
                    />
                  ))}

                {showDemoLayer &&
                  chargePoints.map((cp) => (
                    <StationMarkerPin
                      key={cp.id}
                      position={{ lat: cp.lat, lng: cp.lng }}
                      title={`${cp.hubName} (${cp.id})`}
                      kind={cp.status === "Faulted" || cp.status === "Offline" ? "fault" : "demo"}
                      selected={selectedDemo?.id === cp.id}
                      onClick={() => {
                        setSelectedDemo(cp);
                        setSelectedLive(null);
                      }}
                      onCloseInfo={() => setSelectedDemo(null)}
                      infoContent={
                        <>
                          <p className="font-bold text-sm">{cp.hubName}</p>
                          <p className="font-mono text-[11px]">
                            {cp.id} · {cp.city}
                          </p>
                          <p>
                            {cp.connectorType} · {cp.maxPowerKw} kW ·{" "}
                            <strong>{cp.currentA.toFixed(2)} A</strong>
                          </p>
                          <button
                            type="button"
                            onClick={() => handleGetDirections(cp.lat, cp.lng, cp.hubName)}
                            className="mt-1 px-2.5 py-1 rounded-lg bg-[#D49B2A] text-[#191817] font-semibold cursor-pointer"
                          >
                            {t.maps.getDirections}
                          </button>
                        </>
                      }
                    />
                  ))}
              </GoogleMap>
            </VidyutCard>
          ) : (
            <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
              {showLiveLayer && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">{t.maps.layerGooglePlaces}</h3>
                    <DataSourceBadge kind="LIVE" />
                  </div>
                  {livePlaces.length === 0 ? (
                    <VidyutCard className="p-4 text-xs text-[#5C5248] dark:text-[#ADA496]">
                      {t.maps.noPlacesFound}
                    </VidyutCard>
                  ) : (
                    livePlaces.map((pl) => (
                      <VidyutCard
                        key={pl.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <p className="font-bold text-sm truncate">{pl.name}</p>
                          <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{pl.address}</p>
                          {pl.connectorSummary && (
                            <p className="text-[11px] font-semibold text-[#2E6D5D] dark:text-[#589E89]">
                              {pl.connectorSummary}
                            </p>
                          )}
                          <p className="text-[11px] italic text-[#5C5248] dark:text-[#ADA496]">
                            {t.maps.availabilityDisclaimer}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <VidyutButton
                            size="sm"
                            variant="teal"
                            onClick={() => {
                              setSelectedLive(pl);
                              setSelectedDemo(null);
                              handleGetDirections(pl.location.lat, pl.location.lng, pl.name);
                            }}
                          >
                            {t.maps.getDirections}
                          </VidyutButton>
                        </div>
                      </VidyutCard>
                    ))
                  )}
                </div>
              )}

              {showDemoLayer && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">{t.maps.layerDemoHubs}</h3>
                    <DataSourceBadge kind="DEMO" />
                  </div>
                  {chargePoints.map((cp) => (
                    <VidyutCard
                      key={cp.id}
                      tone="cream"
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-sm">
                          {cp.hubName} ({cp.city})
                        </p>
                        <p className="text-xs font-mono text-[#5C5248] dark:text-[#ADA496]">
                          {cp.id} · {cp.connectorType} · {cp.maxPowerKw} kW · {cp.currentA.toFixed(2)} A
                        </p>
                        <StateStatusLabel status={cp.status} />
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <VidyutButton
                          size="sm"
                          onClick={() => {
                            setSelectedDemo(cp);
                            setSelectedLive(null);
                            handleGetDirections(cp.lat, cp.lng, cp.hubName);
                          }}
                        >
                          {t.maps.getDirections}
                        </VidyutButton>
                      </div>
                    </VidyutCard>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Detail + Route Summary Column */}
        <div className="space-y-4 flex flex-col">
          {routeSummary && (
            <VidyutCard tone="sage" className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-sm">{t.maps.routeSummaryTitle}</h3>
                <DataSourceBadge kind="LIVE" label="Routes API" />
              </div>
              <p className="text-xs font-semibold truncate">{routeSummary.destinationName}</p>
              <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">
                {routeSummary.usedUserOrigin ? t.maps.routeOriginUser : t.maps.routeOriginHub}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#26211D]/15 dark:border-[#3A3632]">
                <div>
                  <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">
                    {t.maps.routeDistance}
                  </p>
                  <p className="text-base font-bold tabular-nums">
                    {(routeSummary.distanceMeters / 1000).toFixed(1)} km
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">
                    {t.maps.routeDuration}
                  </p>
                  <p className="text-base font-bold tabular-nums">
                    {Math.max(1, Math.round(routeSummary.durationMillis / 60000))} min
                  </p>
                </div>
              </div>
            </VidyutCard>
          )}

          {selectedLive ? (
            <VidyutCard className="p-5 space-y-3 flex-1">
              <div className="flex items-center justify-between gap-2">
                <DataSourceBadge kind="LIVE" />
                {selectedLive.rating != null && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums">
                    <Star className="w-3.5 h-3.5 text-[#D49B2A] fill-current" />
                    {selectedLive.rating.toFixed(1)} ({selectedLive.ratingCount ?? 0})
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold">{selectedLive.name}</h2>
              <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{selectedLive.address}</p>

              {selectedLive.connectorSummary && (
                <div className="p-3 rounded-xl bg-[#E6DFD0]/50 dark:bg-[#2F2C29] text-xs space-y-1">
                  <p className="font-bold">{t.maps.connectorsLabel}</p>
                  <p>{selectedLive.connectorSummary}</p>
                </div>
              )}

              <p className="text-xs p-3 rounded-xl bg-[#C75D42]/15 border border-[#C75D42]/30 text-[#5C5248] dark:text-[#ECE6DA]">
                {t.maps.availabilityDisclaimer}
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                <VidyutButton
                  size="sm"
                  variant="teal"
                  onClick={() =>
                    handleGetDirections(
                      selectedLive.location.lat,
                      selectedLive.location.lng,
                      selectedLive.name
                    )
                  }
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{t.maps.getDirections}</span>
                </VidyutButton>
                {selectedLive.googleMapsURI && (
                  <a
                    href={selectedLive.googleMapsURI}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E6DFD0] hover:bg-[#DBD2C0] dark:bg-[#2F2C29] dark:hover:bg-[#3A3632] text-[#26211D] dark:text-[#ECE6DA]"
                  >
                    <span>{t.maps.openInGoogleMaps}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </VidyutCard>
          ) : selectedDemo ? (
            <VidyutCard tone="cream" className="p-5 space-y-3 flex-1">
              <div className="flex items-center justify-between gap-2">
                <DataSourceBadge kind="DEMO" />
                <StateStatusLabel status={selectedDemo.status} />
              </div>
              <div>
                <h2 className="text-lg font-bold">{selectedDemo.hubName}</h2>
                <p className="text-xs font-mono text-[#5C5248] dark:text-[#ADA496]">
                  {selectedDemo.id} · {selectedDemo.city}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[#26211D]/12 dark:border-[#3A3632]">
                <div>
                  <p className="text-[#5C5248] dark:text-[#ADA496]">{t.stations.connectorCol}</p>
                  <p className="font-bold">
                    {selectedDemo.connectorType} · {selectedDemo.maxPowerKw} kW
                  </p>
                </div>
                <div>
                  <p className="text-[#5C5248] dark:text-[#ADA496]">{t.stations.currentCol}</p>
                  <p className="font-bold tabular-nums">{selectedDemo.currentA.toFixed(2)} A</p>
                </div>
                <div>
                  <p className="text-[#5C5248] dark:text-[#ADA496]">{t.stations.lockCol}</p>
                  <LockStatusIndicator locked={selectedDemo.connectorLocked} />
                </div>
                <div>
                  <p className="text-[#5C5248] dark:text-[#ADA496]">{t.stations.meterCol}</p>
                  <StateStatusLabel status={selectedDemo.meterStatus} />
                </div>
              </div>
              <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">
                {t.maps.sourceDemoNote}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <VidyutButton
                  size="sm"
                  onClick={() =>
                    handleGetDirections(selectedDemo.lat, selectedDemo.lng, selectedDemo.hubName)
                  }
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{t.maps.getDirections}</span>
                </VidyutButton>
                {user && (
                  <VidyutButton
                    size="sm"
                    variant="teal"
                    onClick={() => {
                      setSimSelectedStationId(selectedDemo.id);
                      navigate("live-sessions");
                    }}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{t.stations.simulateHere}</span>
                  </VidyutButton>
                )}
              </div>
            </VidyutCard>
          ) : (
            <VidyutCard className="p-5 flex-1 flex flex-col justify-center space-y-2 text-center">
              <p className="text-2xl" aria-hidden="true">
                📍
              </p>
              <p className="text-sm font-semibold">{t.maps.selectHubToRoute}</p>
              <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
                {t.maps.sourceLiveNote}
              </p>
            </VidyutCard>
          )}

          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496] px-1">
            {t.maps.termsAttribution}
          </p>
        </div>
      </div>
    </div>
  );
};

export const ChargingMapPage: React.FC = () => {
  const { language } = useApp();
  const t = getCopy(language);

  if (!MAPS_API_KEY || MAPS_API_KEY.trim().length < 10) {
    return (
      <div className="space-y-5">
        <PageSectionHeader
          title={t.maps.title}
          subtitle={t.maps.subtitle}
          rightSlot={<DataSourceBadge kind="NOT_CONFIGURED" />}
        />
        <VidyutCard tone="coral" className="p-6 space-y-2">
          <h2 className="text-lg font-bold">{t.maps.notConfiguredTitle}</h2>
          <p className="text-sm text-[#5C5248] dark:text-[#ADA496]">{t.maps.notConfiguredDesc}</p>
        </VidyutCard>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={["places", "routes", "marker"]}
      region="IN"
      language={language}
    >
      <ChargingMapWorkspace />
    </APIProvider>
  );
};
