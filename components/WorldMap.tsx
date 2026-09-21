// 'use client'

// import * as d3 from "d3";
// import { feature } from "topojson-client";
// import versor from "versor";
// import { useState, useEffect, useMemo, useRef } from 'react';
// import type { Dispatch, SetStateAction, RefObject } from "react";
// import type { D3DragEvent } from "d3";

// type WorldMapProps = {
//     ISOcountries: {
//         numericToAlpha2: (code: string | number) => string;
//     };
//     countryProviderMap: Record<string, any>;
//     secondaryColor: string;
// };

// const width = 500;
// const height = 500;


// function createDragBehavior({
//     projectionRef,
//     setRotation,
//     canvasRef,
// }: {
//     projectionRef: RefObject<d3.GeoProjection | null>;
//     setRotation: Dispatch<SetStateAction<[number, number, number?]>>;
//     canvasRef: RefObject<HTMLCanvasElement | null>;
// }) {
//     let v0: [number, number, number] | undefined;
//     let q0: number[] | undefined;
//     let r0: [number, number, number] | undefined;

//     function dragstarted(event: D3DragEvent<HTMLCanvasElement, unknown, unknown>) {
//         const projection = projectionRef.current;
//         if (!projection) return;

//         const [x, y] = d3.pointer(event, canvasRef.current);

//         r0 = projection.rotate();
//         v0 = versor.cartesian(projection.rotate(r0).invert([x, y]));
//         q0 = versor(r0);
//     }

//     function dragged(event: D3DragEvent<HTMLCanvasElement, unknown, unknown>) {
//         const [x, y] = d3.pointer(event, canvasRef.current);

//         const projection = projectionRef.current;
//         if (!projection || !v0) return;

//         const v1 = versor.cartesian(projection.rotate(r0).invert([x, y]));
//         const q1 = versor.multiply(q0, versor.delta(v0, v1));
//         const newRotation = versor.rotation(q1);

//         setRotation(newRotation);
//     }

//     return d3.drag()
//         .on("start", dragstarted)
//         .on("drag", dragged);
// }


// export default function WorldMap({
//     ISOcountries,
//     countryProviderMap,
//     secondaryColor,
// }: WorldMapProps){
//     const [world, setWorld] = useState<any>(null);
//     const [worldLowRes, setWorldLowRes] = useState<any>(null);
//     const canvasRef = useRef<HTMLCanvasElement | null>(null);
//     const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
//     const [isMouseOver, setIsMouseOver] = useState(false);
    
//     const projectionRef = useRef<d3.GeoProjection | null>(null);
//     const [rotation, setRotation] = useState<[number, number]>([0, 0]);
//     const [zoom, setZoom] = useState(240);

//     // Load world
//     useEffect(() => {
//         fetch("https://unpkg.com/world-atlas@2.0.2/countries-50m.json", {
//             headers: {
//                 "Content-Type": "application/json",
//             },
//         })
//         .then(res => res.json())
//         .then(topology => {
//             const geojson = feature(topology, topology.objects.countries);
//             setWorld(geojson);
//         });

//         fetch("https://unpkg.com/world-atlas@2.0.2/countries-110m.json", {
//             headers: {
//                 "Content-Type": "application/json",
//             },
//         })
//             .then(res => res.json())
//             .then(topology => {
//                 const geojson = feature(topology, topology.objects.countries);
//                 setWorldLowRes(geojson);
//             });
//     }, []);

//     // Projection
//     const projection = useMemo(() => {
//         const p = d3.geoOrthographic()
//             .scale(zoom)
//             .translate([width / 2, height / 2])
//             .rotate(rotation);

//         projectionRef.current = p;
//         return p;
//     }, [rotation, zoom]);

//     // On hover
//     useEffect(() => {
//         if (!canvasRef.current || !world) return;
//         const canvas = canvasRef.current;

//         const handleMouseEnter = () => setIsMouseOver(true);
//         const handleMouseLeave = () => setIsMouseOver(false);
//         canvas.addEventListener("mouseenter", handleMouseEnter);
//         canvas.addEventListener("mouseleave", handleMouseLeave);

//         const handleMove = (event: MouseEvent) => {
//             const rect = canvas.getBoundingClientRect();
//             const x = event.clientX - rect.left;
//             const y = event.clientY - rect.top;

//             // Convert pixel to geographic coords
//             const coords = projection.invert([x, y]);
//             if (!coords) {
//                 setHoveredCountry(null);
//                 return;
//             }

//             let found = null;
//             for (const feature of world.features) {
//                 if (d3.geoContains(feature, coords)) {
//                     found = feature.id;
//                     break;
//                 }
//             }
//             setHoveredCountry(found);
//         };

//         canvas.addEventListener("mousemove", handleMove);
//         canvas.addEventListener("mouseleave", () => {
//             setHoveredCountry(null);
//         });

//         return () => {
//             canvas.removeEventListener("mousemove", handleMove);
//             canvas.removeEventListener("mouseenter", handleMouseEnter);
//             canvas.removeEventListener("mouseleave", handleMouseLeave);
//         };
//     }, [world, projection]);

//     useEffect(() => {
//         if (!canvasRef.current) return;
//         const canvas = canvasRef.current;

//         const handleWheel = (event: WheelEvent) => {
//             if (isMouseOver) {
//                 setZoom(prev => {
//                     return Math.min(Math.max(prev - event.deltaY / 2, 100), 2500);
//                 });
//                 // Here you can zoom, rotate, or trigger any effect
//                 event.preventDefault();
//             }
//         };

//         canvas.addEventListener("wheel", handleWheel, { passive: false });

//         return () => canvas.removeEventListener("wheel", handleWheel);
//     }, [isMouseOver]);
    


//     useEffect(() => {
//         if (!canvasRef.current) return;

//         const canvas = d3.select(canvasRef.current);
//         const dragBehavior = createDragBehavior({
//             projectionRef,
//             setRotation,
//             canvasRef,
//           });

//         canvas.call(dragBehavior);

//     }, []);

//     // DRAW ON CANVAS
//     useEffect(() => {
//         if (!world || !canvasRef.current) return;

//         const context = canvasRef.current.getContext("2d");
//         if (!context) return;

//         const path = d3.geoPath(projection, context);

//         // Clear canvas
//         context.clearRect(0, 0, width, height);

//         // Draw countries
//         world.features.forEach((feature: any) => {
//             const iso3 = feature.id;
//             const iso2 = ISOcountries.numericToAlpha2(iso3);
//             const providers = countryProviderMap?.[iso2];
//             const hasFlatrate = providers?.length > 0;

//             // Set fill color FIRST
//             if (hoveredCountry === iso3) {
//                 context.fillStyle = "#FFD700";
//             } else {
//                 context.fillStyle = hasFlatrate ? secondaryColor : "#ccc";
//             }

//             const area = d3.geoArea(feature);

//             // If very small country => draw circle instead
//             if (area < 0.00001) {
//                 const centroid = projection(d3.geoCentroid(feature));
//                 if (!centroid) return;

//                 const [cx, cy] = centroid;

//                 context.beginPath();
//                 context.arc(cx, cy, 4, 0, 4 * Math.PI);
//                 context.fill();
//             } else {
//                 context.beginPath();
//                 path(feature);
//                 context.fill();

//                 context.strokeStyle = "#333";
//                 context.lineWidth = 0.3;
//                 context.stroke();
//             }
//         });

//     }, [world, projection, hoveredCountry]);

//     return (
//         <canvas
//             ref={canvasRef}
//             width={width}
//             height={height}
//         />
//     );
// }

