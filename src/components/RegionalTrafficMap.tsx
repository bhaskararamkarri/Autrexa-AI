import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import worldData from 'world-atlas/countries-110m.json';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Activity, 
  Zap, 
  Server, 
  Radio, 
  TrendingUp,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Cpu
} from 'lucide-react';

export type MapMetricType = 'traffic' | 'automation' | 'latency';
export type RegionalFilter = 'all' | 'na' | 'eu' | 'apac' | 'latam';

export interface RegionalOriginHub {
  id: string;
  city: string;
  country: string;
  region: 'na' | 'eu' | 'apac' | 'latam';
  regionName: string;
  coordinates: [number, number]; // [longitude, latitude]
  trafficShare: number; // percentage 0 - 100
  taskShare: number; // percentage 0 - 100
  avgLatencyMs: number;
  activeNodes: number;
  primaryWorkflow: string;
  status: 'optimal' | 'surging' | 'active';
}

const REGIONAL_HUBS: RegionalOriginHub[] = [
  {
    id: 'sfo',
    city: 'San Francisco',
    country: 'United States',
    region: 'na',
    regionName: 'North America (West)',
    coordinates: [-122.4194, 37.7749],
    trafficShare: 28,
    taskShare: 32,
    avgLatencyMs: 18,
    activeNodes: 14,
    primaryWorkflow: 'Agent Intelligence & LLM Inferences',
    status: 'surging'
  },
  {
    id: 'nyc',
    city: 'New York',
    country: 'United States',
    region: 'na',
    regionName: 'North America (East)',
    coordinates: [-74.006, 40.7128],
    trafficShare: 22,
    taskShare: 24,
    avgLatencyMs: 22,
    activeNodes: 11,
    primaryWorkflow: 'Real-time WebSocket & Client Sync',
    status: 'optimal'
  },
  {
    id: 'lon',
    city: 'London',
    country: 'United Kingdom',
    region: 'eu',
    regionName: 'Europe (West)',
    coordinates: [-0.1278, 51.5074],
    trafficShare: 16,
    taskShare: 15,
    avgLatencyMs: 26,
    activeNodes: 8,
    primaryWorkflow: 'Automated Billing & CRM Webhooks',
    status: 'optimal'
  },
  {
    id: 'fra',
    city: 'Frankfurt',
    country: 'Germany',
    region: 'eu',
    regionName: 'Europe (Central)',
    coordinates: [8.6821, 50.1109],
    trafficShare: 11,
    taskShare: 10,
    avgLatencyMs: 24,
    activeNodes: 7,
    primaryWorkflow: 'Data Processing & Analytics Pipelines',
    status: 'optimal'
  },
  {
    id: 'tyo',
    city: 'Tokyo',
    country: 'Japan',
    region: 'apac',
    regionName: 'Asia-Pacific (East)',
    coordinates: [139.6503, 35.6762],
    trafficShare: 9,
    taskShare: 8,
    avgLatencyMs: 38,
    activeNodes: 6,
    primaryWorkflow: 'Cross-Border Message Routing',
    status: 'active'
  },
  {
    id: 'sin',
    city: 'Singapore',
    country: 'Singapore',
    region: 'apac',
    regionName: 'Asia-Pacific (South)',
    coordinates: [103.8198, 1.3521],
    trafficShare: 6,
    taskShare: 5,
    avgLatencyMs: 34,
    activeNodes: 5,
    primaryWorkflow: 'Edge Task Execution & Dispatches',
    status: 'optimal'
  },
  {
    id: 'sao',
    city: 'São Paulo',
    country: 'Brazil',
    region: 'latam',
    regionName: 'Latin America',
    coordinates: [-46.6333, -23.5505],
    trafficShare: 5,
    taskShare: 4,
    avgLatencyMs: 58,
    activeNodes: 3,
    primaryWorkflow: 'Regional Ingest & Edge Caching',
    status: 'active'
  },
  {
    id: 'syd',
    city: 'Sydney',
    country: 'Australia',
    region: 'apac',
    regionName: 'Oceania',
    coordinates: [151.2093, -33.8688],
    trafficShare: 3,
    taskShare: 2,
    avgLatencyMs: 62,
    activeNodes: 3,
    primaryWorkflow: 'Telemetry & Backup Synchronization',
    status: 'active'
  }
];

// Connected data transmission routes between key hubs
const NETWORK_ROUTES: Array<{ from: string; to: string }> = [
  { from: 'sfo', to: 'nyc' },
  { from: 'nyc', to: 'lon' },
  { from: 'lon', to: 'fra' },
  { from: 'fra', to: 'sin' },
  { from: 'sin', to: 'tyo' },
  { from: 'sfo', to: 'tyo' },
  { from: 'nyc', to: 'sao' },
  { from: 'sin', to: 'syd' },
];

const REGION_BOUNDS: Record<RegionalFilter, { center: [number, number]; scale: number }> = {
  all: { center: [10, 15], scale: 140 },
  na: { center: [-95, 40], scale: 320 },
  eu: { center: [15, 52], scale: 420 },
  apac: { center: [115, 15], scale: 280 },
  latam: { center: [-60, -20], scale: 260 }
};

interface RegionalTrafficMapProps {
  totalInteractions: number;
  activeAgents: number;
  timeRange: string;
}

export const RegionalTrafficMap: React.FC<RegionalTrafficMapProps> = ({
  totalInteractions,
  activeAgents,
  timeRange
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const [activeMetric, setActiveMetric] = useState<MapMetricType>('traffic');
  const [activeRegion, setActiveRegion] = useState<RegionalFilter>('all');
  const [selectedHub, setSelectedHub] = useState<RegionalOriginHub | null>(REGIONAL_HUBS[0]);
  const [hoveredHub, setHoveredHub] = useState<RegionalOriginHub | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [dimensions, setDimensions] = useState({ width: 900, height: 480 });

  // Scaled hub values based on parent dashboard interactions & agents
  const hubMetrics = useMemo(() => {
    const interactionBase = Math.max(totalInteractions, 1200);
    const agentBase = Math.max(activeAgents, 4);

    return REGIONAL_HUBS.map((hub) => {
      const trafficCount = Math.round((interactionBase * hub.trafficShare) / 100);
      const automationTasksCount = Math.round(((interactionBase * 1.8) * hub.taskShare) / 100);
      const dynamicNodes = Math.max(1, Math.round((agentBase * hub.activeNodes) / 10));

      return {
        ...hub,
        trafficCount,
        automationTasksCount,
        dynamicNodes
      };
    });
  }, [totalInteractions, activeAgents]);

  // Selected hub data merged with scaled metrics
  const activeHubDetails = useMemo(() => {
    const current = selectedHub || REGIONAL_HUBS[0];
    return hubMetrics.find((h) => h.id === current.id) || hubMetrics[0];
  }, [selectedHub, hubMetrics]);

  // Update container dimensions on resize
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { clientWidth } = containerRef.current;
        const width = Math.max(clientWidth, 320);
        const height = Math.min(Math.max(width * 0.52, 360), 520);
        setDimensions({ width, height });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Main D3 Rendering
  useEffect(() => {
    if (!svgRef.current) return;

    const { width, height } = dimensions;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Define defs (gradients & filters)
    const defs = svg.append('defs');

    // Glow filter
    const filter = defs.append('filter')
      .attr('id', 'hub-glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    filter.append('feGaussianBlur')
      .attr('stdDeviation', '3.5')
      .attr('result', 'coloredBlur');

    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Arc Gradient
    const gradient = defs.append('linearGradient')
      .attr('id', 'route-gradient')
      .attr('gradientUnits', 'userSpaceOnUse');

    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#6366f1')
      .attr('stop-opacity', '0.2');

    gradient.append('stop')
      .attr('offset', '50%')
      .attr('stop-color', '#a855f7')
      .attr('stop-opacity', '0.8');

    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#06b6d4')
      .attr('stop-opacity', '0.2');

    // D3 Projection: Natural Earth
    const projection = d3.geoNaturalEarth1()
      .scale((width / 640) * 115)
      .translate([width / 2, height / 2]);

    const pathGenerator = d3.geoPath().projection(projection);

    // Root Group for Zoom
    const g = svg.append('g').attr('class', 'map-root');

    // Setup TopoJSON countries
    const countries = topojson.feature(
      worldData as any, 
      (worldData as any).objects.countries
    ) as any;

    // Background sphere / ocean
    g.append('path')
      .datum({ type: 'Sphere' } as any)
      .attr('class', 'ocean-sphere')
      .attr('d', pathGenerator as any)
      .attr('fill', 'rgba(15, 23, 42, 0.4)')
      .attr('stroke', 'rgba(255, 255, 255, 0.05)')
      .attr('stroke-width', 1);

    // Graticule (lat/long grid lines)
    const graticule = d3.geoGraticule10();
    g.append('path')
      .datum(graticule)
      .attr('class', 'graticule')
      .attr('d', pathGenerator as any)
      .attr('fill', 'none')
      .attr('stroke', 'rgba(255, 255, 255, 0.04)')
      .attr('stroke-dasharray', '2,4');

    // Countries geometry
    g.selectAll('path.country')
      .data(countries.features)
      .enter()
      .append('path')
      .attr('class', 'country')
      .attr('d', pathGenerator as any)
      .attr('fill', 'rgba(99, 102, 241, 0.08)')
      .attr('stroke', 'rgba(165, 180, 252, 0.22)')
      .attr('stroke-width', 0.6)
      .style('transition', 'all 0.2s ease')
      .on('mouseenter', function() {
        d3.select(this)
          .attr('fill', 'rgba(99, 102, 241, 0.18)')
          .attr('stroke', 'rgba(165, 180, 252, 0.45)');
      })
      .on('mouseleave', function() {
        d3.select(this)
          .attr('fill', 'rgba(99, 102, 241, 0.08)')
          .attr('stroke', 'rgba(165, 180, 252, 0.22)');
      });

    // Draw Network Routing Arcs
    const routesGroup = g.append('g').attr('class', 'network-routes');

    NETWORK_ROUTES.forEach(({ from, to }) => {
      const fromHub = hubMetrics.find(h => h.id === from);
      const toHub = hubMetrics.find(h => h.id === to);
      if (!fromHub || !toHub) return;

      const p1 = projection(fromHub.coordinates);
      const p2 = projection(toHub.coordinates);
      if (!p1 || !p2) return;

      // Curved arc path
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const dr = Math.sqrt(dx * dx + dy * dy) * 1.25;

      const arcPath = `M${p1[0]},${p1[1]}A${dr},${dr} 0 0,1 ${p2[0]},${p2[1]}`;

      // Background route line
      routesGroup.append('path')
        .attr('d', arcPath)
        .attr('fill', 'none')
        .attr('stroke', 'rgba(99, 102, 241, 0.18)')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '4,6');

      // Animated pulsing data packets along path
      const flow = routesGroup.append('path')
        .attr('d', arcPath)
        .attr('fill', 'none')
        .attr('stroke', '#818cf8')
        .attr('stroke-width', 1.5)
        .attr('stroke-linecap', 'round')
        .attr('stroke-dasharray', '8,120')
        .attr('class', 'animate-dash');

      flow.append('animate')
        .attr('attributeName', 'stroke-dashoffset')
        .attr('from', '0')
        .attr('to', '-128')
        .attr('dur', `${2.5 + Math.random() * 2}s`)
        .attr('repeatCount', 'indefinite');
    });

    // Regional Hubs Group
    const hubsGroup = g.append('g').attr('class', 'origin-hubs');

    hubMetrics.forEach((hub) => {
      const coords = projection(hub.coordinates);
      if (!coords) return;

      const [cx, cy] = coords;
      const isSelected = selectedHub?.id === hub.id;
      
      // Calculate dynamic radius based on active metric
      let sizeFactor = 6;
      if (activeMetric === 'traffic') {
        sizeFactor = Math.max(5, (hub.trafficShare / 30) * 11);
      } else if (activeMetric === 'automation') {
        sizeFactor = Math.max(5, (hub.taskShare / 30) * 12);
      } else {
        // Latency: lower latency is better, but show noticeable badge
        sizeFactor = Math.max(5, 12 - (hub.avgLatencyMs / 10));
      }

      const hubG = hubsGroup.append('g')
        .attr('class', `hub-node-${hub.id} cursor-pointer`)
        .attr('transform', `translate(${cx}, ${cy})`);

      // Radar pulse ring
      hubG.append('circle')
        .attr('r', sizeFactor * 2.2)
        .attr('fill', 'none')
        .attr('stroke', hub.status === 'surging' ? '#ec4899' : '#6366f1')
        .attr('stroke-width', 1.2)
        .attr('opacity', 0.6)
        .append('animate')
        .attr('attributeName', 'r')
        .attr('values', `${sizeFactor};${sizeFactor * 3.4}`)
        .attr('dur', '2.2s')
        .attr('repeatCount', 'indefinite');

      hubG.append('circle')
        .attr('r', sizeFactor * 2.2)
        .attr('fill', 'none')
        .attr('stroke', hub.status === 'surging' ? '#f43f5e' : '#818cf8')
        .attr('stroke-width', 1)
        .attr('opacity', 0.8)
        .append('animate')
        .attr('attributeName', 'opacity')
        .attr('values', '0.8;0')
        .attr('dur', '2.2s')
        .attr('repeatCount', 'indefinite');

      // Outer glow circle
      hubG.append('circle')
        .attr('r', sizeFactor * 1.5)
        .attr('fill', hub.status === 'surging' ? 'rgba(236, 72, 153, 0.25)' : 'rgba(99, 102, 241, 0.25)')
        .attr('filter', 'url(#hub-glow)');

      // Solid central beacon
      const centerCircle = hubG.append('circle')
        .attr('r', sizeFactor)
        .attr('fill', isSelected ? '#38bdf8' : (hub.status === 'surging' ? '#f43f5e' : '#6366f1'))
        .attr('stroke', '#ffffff')
        .attr('stroke-width', isSelected ? 2.5 : 1.5)
        .style('transition', 'all 0.2s ease');

      // Text city label
      hubG.append('text')
        .attr('y', sizeFactor + 12)
        .attr('text-anchor', 'middle')
        .attr('fill', '#e2e8f0')
        .attr('font-size', '10px')
        .attr('font-weight', '600')
        .attr('letter-spacing', '0.5px')
        .attr('class', 'pointer-events-none select-none')
        .style('text-shadow', '0 2px 4px rgba(0,0,0,0.8)')
        .text(hub.city);

      // Mouse events
      hubG
        .on('mouseenter', (event: MouseEvent) => {
          centerCircle
            .attr('transform', 'scale(1.3)')
            .attr('fill', '#38bdf8');
          setHoveredHub(hub);
          
          if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setTooltipPos({
              x: event.clientX - rect.left,
              y: event.clientY - rect.top
            });
          }
        })
        .on('mousemove', (event: MouseEvent) => {
          if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setTooltipPos({
              x: event.clientX - rect.left,
              y: event.clientY - rect.top
            });
          }
        })
        .on('mouseleave', () => {
          centerCircle
            .attr('transform', 'scale(1)')
            .attr('fill', isSelected ? '#38bdf8' : (hub.status === 'surging' ? '#f43f5e' : '#6366f1'));
          setHoveredHub(null);
          setTooltipPos(null);
        })
        .on('click', () => {
          setSelectedHub(hub);
        });
    });

    // D3 Zoom setup
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.8, 6])
      .translateExtent([[-width * 0.5, -height * 0.5], [width * 1.5, height * 1.5]])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom);

    // Apply region filter if specific region active
    if (activeRegion !== 'all') {
      const target = REGION_BOUNDS[activeRegion];
      const targetPoint = projection(target.center);
      if (targetPoint) {
        const scale = (target.scale / 140) * (width / 640);
        const transform = d3.zoomIdentity
          .translate(width / 2 - targetPoint[0] * scale, height / 2 - targetPoint[1] * scale)
          .scale(scale);

        svg.transition()
          .duration(750)
          .call(zoom.transform, transform);
      }
    }

  }, [dimensions, hubMetrics, activeMetric, activeRegion, selectedHub]);

  // Zoom control handlers
  const handleZoomIn = useCallback(() => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(350)
      .call(zoomBehaviorRef.current.scaleBy, 1.4);
  }, []);

  const handleZoomOut = useCallback(() => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(350)
      .call(zoomBehaviorRef.current.scaleBy, 0.7);
  }, []);

  const handleResetZoom = useCallback(() => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    setActiveRegion('all');
    d3.select(svgRef.current)
      .transition()
      .duration(500)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  }, []);

  const handleRegionSelect = (region: RegionalFilter) => {
    setActiveRegion(region);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass p-6 sm:p-8 rounded-[2rem] border border-black/5 dark:border-white/10 relative overflow-hidden backdrop-blur-xl"
    >
      {/* Decorative background glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header and Controls Bar */}
      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6 mb-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Globe className="w-4 h-4" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-text-app tracking-tight">
              Geographic Traffic & Automation Origins
            </h3>
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live D3 Mesh
            </span>
          </div>
          <p className="text-slate-400 text-sm max-w-2xl">
            Real-time origin map tracing where incoming client API requests, automated agent dispatches, and cluster workloads execute across global edge nodes.
          </p>
        </div>

        {/* Metric Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="p-1 rounded-xl bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center gap-1">
            <button
              onClick={() => setActiveMetric('traffic')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeMetric === 'traffic'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-text-app hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Client Traffic
            </button>

            <button
              onClick={() => setActiveMetric('automation')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeMetric === 'automation'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-text-app hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Automation Tasks
            </button>

            <button
              onClick={() => setActiveMetric('latency')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeMetric === 'latency'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-text-app hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <Server className="w-3.5 h-3.5" />
              Edge Latency
            </button>
          </div>
        </div>
      </div>

      {/* Regional Quick Filters & Zoom Controls Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-black/5 dark:border-white/5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-1">Region:</span>
          {(
            [
              { id: 'all', label: 'All Regions' },
              { id: 'na', label: 'North America' },
              { id: 'eu', label: 'Europe' },
              { id: 'apac', label: 'Asia-Pacific' },
              { id: 'latam', label: 'Latin America' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => handleRegionSelect(item.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                activeRegion === item.id
                  ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                  : 'bg-black/5 dark:bg-white/5 border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Zoom & Pan Control Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-1.5 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-indigo-500/20 border border-black/5 dark:border-white/10 text-slate-300 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            className="p-1.5 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-indigo-500/20 border border-black/5 dark:border-white/10 text-slate-300 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            title="Reset Map View"
            className="p-1.5 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-indigo-500/20 border border-black/5 dark:border-white/10 text-slate-300 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: D3 Map Visualizer + Region Analytics Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Interactive D3 Map Container (8 cols) */}
        <div 
          ref={containerRef}
          className="lg:col-span-8 relative min-h-[380px] sm:min-h-[460px] rounded-2xl bg-black/20 dark:bg-black/40 border border-black/5 dark:border-white/5 overflow-hidden flex items-center justify-center shadow-inner"
        >
          <svg
            ref={svgRef}
            width={dimensions.width}
            height={dimensions.height}
            className="w-full h-full cursor-grab active:cursor-grabbing block"
          />

          {/* Map Compass/Instruction Pill */}
          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-[11px] text-slate-400 flex items-center gap-2 pointer-events-none">
            <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span>Interactive: Drag to pan, scroll to zoom, click origin node for stats</span>
          </div>

          {/* Interactive D3 Tooltip */}
          <AnimatePresence>
            {hoveredHub && tooltipPos && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: 'absolute',
                  left: `${Math.min(tooltipPos.x + 15, dimensions.width - 240)}px`,
                  top: `${Math.max(tooltipPos.y - 120, 15)}px`,
                  pointerEvents: 'none'
                }}
                className="z-50 w-56 p-3.5 rounded-xl bg-slate-900/95 border border-indigo-500/30 shadow-2xl backdrop-blur-xl text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="font-bold text-white text-xs">{hoveredHub.city}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{hoveredHub.country}</span>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-slate-400">Traffic Volume:</span>
                    <span className="font-semibold text-white">
                      {hoveredHub.trafficCount.toLocaleString()} ({hoveredHub.trafficShare}%)
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-slate-400">Automation Tasks:</span>
                    <span className="font-semibold text-emerald-400">
                      {hoveredHub.automationTasksCount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-slate-400">Node Latency:</span>
                    <span className="font-semibold text-cyan-400">{hoveredHub.avgLatencyMs} ms</span>
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-white/10 text-[10px] text-indigo-300 truncate">
                  {hoveredHub.primaryWorkflow}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Regional Inspector & Breakdown Sidebar (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
          
          {/* Active Node Detail Card */}
          <div className="p-5 rounded-2xl bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Selected Hub Focus
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                activeHubDetails.status === 'surging'
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              }`}>
                {activeHubDetails.status.toUpperCase()}
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-1">
              <h4 className="text-xl font-bold text-text-app">
                {activeHubDetails.city}
              </h4>
              <span className="text-xs text-slate-400 font-medium">
                {activeHubDetails.country}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4 font-mono">
              Region: {activeHubDetails.regionName}
            </p>

            {/* Hub Metrics Grid */}
            <div className="grid grid-cols-2 gap-2.5 mb-4">
              <div className="p-3 rounded-xl bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/5">
                <span className="text-[11px] text-slate-400 block mb-1">Traffic Share</span>
                <span className="text-lg font-bold text-indigo-400">
                  {activeHubDetails.trafficShare}%
                </span>
                <span className="text-[10px] text-slate-500 block">
                  ~{activeHubDetails.trafficCount.toLocaleString()} reqs
                </span>
              </div>

              <div className="p-3 rounded-xl bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/5">
                <span className="text-[11px] text-slate-400 block mb-1">Automations</span>
                <span className="text-lg font-bold text-emerald-400">
                  {activeHubDetails.taskShare}%
                </span>
                <span className="text-[10px] text-slate-500 block">
                  ~{activeHubDetails.automationTasksCount.toLocaleString()} tasks
                </span>
              </div>

              <div className="p-3 rounded-xl bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/5">
                <span className="text-[11px] text-slate-400 block mb-1">Round-trip Ping</span>
                <span className="text-lg font-bold text-cyan-400">
                  {activeHubDetails.avgLatencyMs} ms
                </span>
                <span className="text-[10px] text-slate-500 block">Optimal</span>
              </div>

              <div className="p-3 rounded-xl bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/5">
                <span className="text-[11px] text-slate-400 block mb-1">Active Workers</span>
                <span className="text-lg font-bold text-violet-400">
                  {activeHubDetails.dynamicNodes} nodes
                </span>
                <span className="text-[10px] text-slate-500 block">Clustered</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs">
              <span className="text-indigo-400 font-semibold block mb-0.5">Primary Automated Service</span>
              <p className="text-slate-300 font-medium">{activeHubDetails.primaryWorkflow}</p>
            </div>
          </div>

          {/* Regional Traffic Breakdown List */}
          <div className="p-5 rounded-2xl bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/10 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Top Origin Distribution ({timeRange.toUpperCase()})
                </h5>
                <span className="text-[11px] text-indigo-400 font-semibold">100% Routed</span>
              </div>

              <div className="space-y-3">
                {hubMetrics.slice(0, 5).map((hub) => (
                  <div
                    key={hub.id}
                    onClick={() => setSelectedHub(hub)}
                    className={`group cursor-pointer p-2 rounded-xl transition-all ${
                      selectedHub?.id === hub.id
                        ? 'bg-indigo-500/20 border border-indigo-500/30'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-text-app group-hover:text-indigo-400 transition-colors">
                        {hub.city}, {hub.country}
                      </span>
                      <span className="font-mono text-slate-400">
                        {activeMetric === 'traffic'
                          ? `${hub.trafficShare}%`
                          : activeMetric === 'automation'
                          ? `${hub.taskShare}%`
                          : `${hub.avgLatencyMs}ms`}
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          activeMetric === 'traffic'
                            ? 'bg-gradient-to-r from-indigo-500 to-cyan-400'
                            : activeMetric === 'automation'
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                            : 'bg-gradient-to-r from-violet-500 to-indigo-400'
                        }`}
                        style={{
                          width: `${
                            activeMetric === 'traffic'
                              ? hub.trafficShare * 3
                              : activeMetric === 'automation'
                              ? hub.taskShare * 3
                              : Math.max(10, 100 - hub.avgLatencyMs)
                          }%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Real-time Health Status Banner */}
            <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Global edge routing healthy
              </span>
              <span className="font-mono text-[11px] text-slate-500">8 Regions Active</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
