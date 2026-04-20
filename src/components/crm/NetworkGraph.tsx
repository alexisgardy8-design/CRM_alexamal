import { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { Contact, Connection, Department } from '@/types/crm';
const DEPT_HEX: Record<string, string> = {
  HR: '#4A90D9', Legal: '#9B59B6', RSE: '#2ECC71',
  'C-Suite': '#E67E22', Management: '#F1C40F', Other: '#95A5A6',
};
const getDepartmentHex = (dept: string) => DEPT_HEX[dept] ?? '#95A5A6';

interface NetworkGraphProps {
  contacts: Contact[];
  connections: Connection[];
  onNodeClick: (contact: Contact) => void;
  width?: number;
  height?: number;
}

interface NodeDatum extends d3.SimulationNodeDatum {
  id: string;
  contact: Contact;
  radius: number;
}

interface LinkDatum extends d3.SimulationLinkDatum<NodeDatum> {
  type: Connection['type'];
}

export function NetworkGraph({ contacts, connections, onNodeClick, width: propWidth, height: propHeight }: NetworkGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: propWidth || 800, height: propHeight || 500 });

  useEffect(() => {
    if (!containerRef.current) return;
    const obs = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) setDimensions({ width, height });
    });
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!svgRef.current || contacts.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;

    const nodes: NodeDatum[] = contacts.map(c => ({
      id: c.id,
      contact: c,
      radius: 8 + (c.score / 100) * 20,
    }));

    const nodeMap = new Map(nodes.map(n => [n.id, n]));

    const links: LinkDatum[] = connections
      .filter(conn => nodeMap.has(conn.sourceId) && nodeMap.has(conn.targetId))
      .map(conn => ({
        source: conn.sourceId,
        target: conn.targetId,
        type: conn.type,
      }));

    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink<NodeDatum, LinkDatum>(links).id(d => d.id).distance(80))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide<NodeDatum>().radius(d => d.radius + 4));

    const g = svg.append('g');

    // Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => g.attr('transform', event.transform));
    svg.call(zoom);

    // Links
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#94a3b8')
      .attr('stroke-opacity', 0.4)
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', d => d.type === 'committee' ? '4,4' : 'none');

    // Nodes
    const node = g.append('g')
      .selectAll<SVGCircleElement, NodeDatum>('circle')
      .data(nodes)
      .join('circle')
      .attr('r', d => d.radius)
      .attr('fill', d => getDepartmentHex(d.contact.department))
      .attr('stroke', d => d.contact.isWarm ? '#0EA5A0' : 'white')
      .attr('stroke-width', d => d.contact.isWarm ? 3 : 1.5)
      .attr('cursor', 'pointer')
      .attr('opacity', 0.9)
      .on('click', (_, d) => onNodeClick(d.contact))
      .on('mouseover', function() { d3.select(this).attr('opacity', 1).attr('stroke-width', 3); })
      .on('mouseout', function(_, d) { d3.select(this).attr('opacity', 0.9).attr('stroke-width', d.contact.isWarm ? 3 : 1.5); })
      .call(d3.drag<SVGCircleElement, NodeDatum>()
        .on('start', (event, d) => { if (!event.active) simulation.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
        .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y; })
        .on('end', (event, d) => { if (!event.active) simulation.alphaTarget(0); d.fx = null; d.fy = null; })
      );

    // Labels
    const labels = g.append('g')
      .selectAll('text')
      .data(nodes)
      .join('text')
      .text(d => `${d.contact.firstName[0]}. ${d.contact.lastName}`)
      .attr('font-size', 10)
      .attr('font-family', 'Inter, sans-serif')
      .attr('fill', '#64748b')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.radius + 14)
      .attr('pointer-events', 'none');

    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as NodeDatum).x!)
        .attr('y1', d => (d.source as NodeDatum).y!)
        .attr('x2', d => (d.target as NodeDatum).x!)
        .attr('y2', d => (d.target as NodeDatum).y!);
      node.attr('cx', d => d.x!).attr('cy', d => d.y!);
      labels.attr('x', d => d.x!).attr('y', d => d.y!);
    });

    return () => { simulation.stop(); };
  }, [contacts, connections, dimensions, onNodeClick]);

  return (
    <div ref={containerRef} className="w-full h-full min-h-[400px] bg-card rounded-lg border">
      <svg ref={svgRef} width={dimensions.width} height={dimensions.height} className="w-full h-full" />
    </div>
  );
}