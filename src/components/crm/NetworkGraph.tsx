import { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { Contact, Connection, OutreachSuggestion, UserProfile } from '@/types/crm';
import { EmailComposeModal } from './EmailComposeModal';

const DEPT_HEX: Record<string, string> = {
  HR: '#4A90D9', Legal: '#9B59B6', RSE: '#2ECC71',
  'C-Suite': '#E67E22', Management: '#F1C40F', Other: '#95A5A6',
};

// Department cluster targets (as fractions of canvas size)
const DEPT_CLUSTER: Record<string, { x: number; y: number }> = {
  'C-Suite':    { x: 0.50, y: 0.20 },
  HR:           { x: 0.20, y: 0.55 },
  Management:   { x: 0.75, y: 0.45 },
  Legal:        { x: 0.30, y: 0.80 },
  RSE:          { x: 0.70, y: 0.80 },
  Other:        { x: 0.50, y: 0.55 },
};

interface NodeDatum extends d3.SimulationNodeDatum {
  id: string;
  contact: Contact;
  radius: number;
}

interface LinkDatum extends d3.SimulationLinkDatum<NodeDatum> {
  id: string;
  type: Connection['type'];
  sourceContact: Contact;
  targetContact: Contact;
}

interface Props {
  contacts: Contact[];
  connections: Connection[];
  outreach: OutreachSuggestion[];
  currentUser: UserProfile;
  onNodeClick: (contact: Contact) => void;
}

export function NetworkGraph({ contacts, connections, outreach, currentUser, onNodeClick }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });
  const [composeTarget, setComposeTarget] = useState<{ source: Contact; target: Contact; type: Connection['type'] } | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null);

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
      radius: 10 + (c.score / 100) * 18,
    }));

    const nodeMap = new Map(nodes.map(n => [n.id, n]));

    const links: LinkDatum[] = connections
      .filter(conn => nodeMap.has(conn.sourceId) && nodeMap.has(conn.targetId))
      .map(conn => ({
        id: `${conn.sourceId}-${conn.targetId}`,
        source: conn.sourceId,
        target: conn.targetId,
        type: conn.type,
        sourceContact: contacts.find(c => c.id === conn.sourceId)!,
        targetContact: contacts.find(c => c.id === conn.targetId)!,
      }));

    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink<NodeDatum, LinkDatum>(links).id(d => d.id).distance(110))
      .force('charge', d3.forceManyBody().strength(-280))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide<NodeDatum>().radius(d => d.radius + 8))
      .force('clusterX', d3.forceX<NodeDatum>(d => (DEPT_CLUSTER[d.contact.department] ?? DEPT_CLUSTER.Other).x * width).strength(0.06))
      .force('clusterY', d3.forceY<NodeDatum>(d => (DEPT_CLUSTER[d.contact.department] ?? DEPT_CLUSTER.Other).y * height).strength(0.06));

    const g = svg.append('g');

    // Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', event => g.attr('transform', event.transform));
    svg.call(zoom);

    // Arrowhead markers
    const defs = svg.append('defs');
    const ARROW_COLORS: Record<string, string> = {
      reports_to: 'rgba(255,255,255,0.18)',
      works_with:  'rgba(100,160,255,0.35)',
      committee:   'rgba(255,200,60,0.45)',
    };
    ['reports_to', 'works_with', 'committee'].forEach(type => {
      defs.append('marker')
        .attr('id', `arrow-${type}`)
        .attr('viewBox', '0 -4 8 8')
        .attr('refX', 22)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-4L8,0L0,4')
        .attr('fill', ARROW_COLORS[type]);
    });

    // Fat invisible links for hover/click
    const linkHit = g.append('g')
      .selectAll<SVGLineElement, LinkDatum>('line.hit')
      .data(links)
      .join('line')
      .attr('stroke', 'transparent')
      .attr('stroke-width', 20)
      .attr('cursor', 'pointer')
      .on('mouseenter', function(event, d) {
        d3.select(this.parentNode as Element).selectAll<SVGLineElement, LinkDatum>('line.vis')
          .filter(l => l.id === d.id)
          .attr('stroke-opacity', 1)
          .attr('stroke-width', 2.5);
        const src = d.source as NodeDatum;
        const tgt = d.target as NodeDatum;
        const label = d.type === 'reports_to' ? 'Hiérarchique' : d.type === 'committee' ? 'Comité' : 'Collaboration';
        setTooltip({ x: (src.x! + tgt.x!) / 2, y: (src.y! + tgt.y!) / 2, text: `${label} — cliquer pour contacter` });
      })
      .on('mouseleave', function(event, d) {
        d3.select(this.parentNode as Element).selectAll<SVGLineElement, LinkDatum>('line.vis')
          .filter(l => l.id === d.id)
          .attr('stroke-opacity', d.type === 'works_with' ? 0.35 : 0.25)
          .attr('stroke-width', 1.5);
        setTooltip(null);
      })
      .on('click', (event, d) => {
        event.stopPropagation();
        setComposeTarget({ source: d.sourceContact, target: d.targetContact, type: d.type });
      });

    // Visible links
    g.append('g')
      .selectAll<SVGLineElement, LinkDatum>('line.vis')
      .data(links)
      .join('line')
      .attr('class', 'vis')
      .attr('stroke', d => d.type === 'reports_to' ? 'rgba(255,255,255,0.18)' : d.type === 'committee' ? 'rgba(255,200,60,0.4)' : 'rgba(100,160,255,0.3)')
      .attr('stroke-opacity', d => d.type === 'works_with' ? 0.35 : 0.25)
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', d => d.type === 'committee' ? '5,4' : 'none')
      .attr('marker-end', d => `url(#arrow-${d.type})`)
      .attr('pointer-events', 'none');

    // Node groups
    const nodeGroup = g.append('g')
      .selectAll<SVGGElement, NodeDatum>('g.node')
      .data(nodes)
      .join('g')
      .attr('cursor', 'pointer')
      .on('click', (event, d) => { event.stopPropagation(); onNodeClick(d.contact); })
      .on('mouseenter', function(_ev, d) {
        d3.select(this).select('circle.main').attr('stroke-width', d.contact.isWarm ? 4 : 3).attr('opacity', 1);
      })
      .on('mouseleave', function(_ev, d) {
        d3.select(this).select('circle.main').attr('stroke-width', d.contact.isWarm ? 3 : 1.5).attr('opacity', 0.92);
      })
      .call(d3.drag<SVGGElement, NodeDatum>()
        .on('start', (event, d) => { if (!event.active) simulation.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
        .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y; })
        .on('end', (event, d) => { if (!event.active) simulation.alphaTarget(0); d.fx = null; d.fy = null; })
      );

    // Warm glow ring
    nodeGroup.filter(d => d.contact.isWarm)
      .append('circle')
      .attr('r', d => d.radius + 5)
      .attr('fill', 'none')
      .attr('stroke', 'var(--c-amber)')
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.35)
      .attr('pointer-events', 'none');

    // Main circle
    nodeGroup.append('circle')
      .attr('class', 'main')
      .attr('r', d => d.radius)
      .attr('fill', d => DEPT_HEX[d.contact.department] ?? '#95A5A6')
      .attr('stroke', d => d.contact.isWarm ? 'var(--c-amber)' : 'rgba(255,255,255,0.3)')
      .attr('stroke-width', d => d.contact.isWarm ? 3 : 1.5)
      .attr('opacity', 0.92);

    // Score label inside node
    nodeGroup.append('text')
      .text(d => String(d.contact.score))
      .attr('font-size', 9)
      .attr('font-family', "'DM Mono', monospace")
      .attr('fill', 'rgba(255,255,255,0.8)')
      .attr('text-anchor', 'middle')
      .attr('dy', 3)
      .attr('pointer-events', 'none');

    // Name label below
    nodeGroup.append('text')
      .text(d => `${d.contact.firstName[0]}. ${d.contact.lastName}`)
      .attr('font-size', 10)
      .attr('font-family', "'DM Sans', sans-serif")
      .attr('fill', 'rgba(232,228,223,0.6)')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.radius + 14)
      .attr('pointer-events', 'none');

    const linkVisAll = g.selectAll<SVGLineElement, LinkDatum>('line.vis');
    const linkHitAll = linkHit;

    simulation.on('tick', () => {
      linkVisAll
        .attr('x1', d => (d.source as NodeDatum).x!)
        .attr('y1', d => (d.source as NodeDatum).y!)
        .attr('x2', d => (d.target as NodeDatum).x!)
        .attr('y2', d => (d.target as NodeDatum).y!);
      linkHitAll
        .attr('x1', d => (d.source as NodeDatum).x!)
        .attr('y1', d => (d.source as NodeDatum).y!)
        .attr('x2', d => (d.target as NodeDatum).x!)
        .attr('y2', d => (d.target as NodeDatum).y!);
      nodeGroup.attr('transform', d => `translate(${d.x!},${d.y!})`);
    });

    svg.on('click', () => { onNodeClick(null as any); setTooltip(null); });

    return () => { simulation.stop(); };
  }, [contacts, connections, dimensions]);

  const outreachByContact = new Map(outreach.map(o => [o.contactId, o]));

  return (
    <div ref={containerRef} className="w-full h-full relative rounded-[10px] overflow-hidden" style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}>
      <svg ref={svgRef} width={dimensions.width} height={dimensions.height} className="w-full h-full" />

      {tooltip && (
        <div
          className="absolute pointer-events-none px-2.5 py-1.5 rounded-lg text-[11px] font-mono"
          style={{
            left: tooltip.x, top: tooltip.y - 36,
            background: 'var(--bg4)', border: '1px solid var(--brd-hover)',
            color: 'var(--brand)', transform: 'translateX(-50%)',
            whiteSpace: 'nowrap',
          }}
        >
          {tooltip.text}
        </div>
      )}

      {contacts.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-[13px]" style={{ color: 'var(--tx3)' }}>Aucun contact pour cette entreprise.</p>
        </div>
      )}

      {composeTarget && (
        <EmailComposeModal
          currentUser={currentUser}
          target={composeTarget.target}
          connType={composeTarget.type}
          outreachSuggestion={outreachByContact.get(composeTarget.target.id) ?? null}
          onClose={() => setComposeTarget(null)}
        />
      )}
    </div>
  );
}
