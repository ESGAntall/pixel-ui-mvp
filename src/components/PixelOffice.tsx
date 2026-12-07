'use client';

import React, { useEffect, useRef } from 'react';
import {
  drawDebateSpeechBubble,
  drawIsoAgent,
  drawIsoBookshelf,
  drawIsoBox,
  drawIsoFloorTile,
  drawIsoPlant,
  drawIsoWorkstation,
  gridToScreen,
  LOGICAL_H,
  LOGICAL_W,
  screenToGrid,
} from '@/lib/isoRenderer';
import { AgentId, AgentState, AgentStatus, DebateTurn } from '@/types/agent';

interface GridPt {
  gx: number;
  gy: number;
}

interface AgentIsoSim {
  gx: number;
  gy: number;
  targetKey: string;
  path: GridPt[];
}

// Bản đồ lưới 16x16: 0 = Ngoài/Tường, 1 = Phòng họp, 2 = Hành lang, 3 = Khu Dev, 4 = Pantry, 5 = Lounge Thư ký
const MAP_GRID: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 1, 0, 4, 4, 4, 4, 4, 4, 4, 4],
  [0, 0, 0, 2, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 4],
  [3, 3, 3, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4],
  [3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4],
  [3, 3, 3, 3, 3, 3, 3, 3, 0, 2, 0, 0, 0, 0, 0, 0],
  [3, 3, 3, 3, 3, 3, 3, 2, 2, 5, 5, 5, 5, 5, 5, 5],
  [3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5],
  [3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5],
  [3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5],
  [3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5],
  [3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5],
];

const BLOCKED_TILES = new Set([
  '2,2',
  '3,2',
  '2,3',
  '3,3',
  '2,8',
  '2,9',
  '5,8',
  '5,9',
  '2,12',
  '2,13',
  '5,12',
  '5,13',
  '13,11',
]);

const LOCATIONS: Record<string, GridPt> = {
  meet_orchestrator: { gx: 2, gy: 1 },
  meet_designer: { gx: 4, gy: 2 },
  meet_qa: { gx: 1, gy: 3 },
  meet_secretary: { gx: 4, gy: 4 },

  desk_designer: { gx: 1, gy: 9 },
  desk_qa: { gx: 4, gy: 9 },
  desk_orchestrator: { gx: 1, gy: 13 },
  desk_secretary: { gx: 12, gy: 11 },

  pantry_coffee: { gx: 13, gy: 7 },
  pantry_vending: { gx: 10, gy: 7 },
  lounge_sofa: { gx: 10, gy: 13 },
};

function findGridPath(start: GridPt, goal: GridPt): GridPt[] {
  const sgx = Math.round(start.gx);
  const sgy = Math.round(start.gy);
  if (sgx === goal.gx && sgy === goal.gy) return [goal];

  const queue: GridPt[][] = [[{ gx: sgx, gy: sgy }]];
  const visited = new Set<string>([`${sgx},${sgy}`]);
  const dirs = [
    { gx: 1, gy: 0 },
    { gx: -1, gy: 0 },
    { gx: 0, gy: 1 },
    { gx: 0, gy: -1 },
  ];

  while (queue.length > 0) {
    const path = queue.shift()!;
    const curr = path[path.length - 1];
    if (curr.gx === goal.gx && curr.gy === goal.gy) {
      return path.slice(1);
    }
    for (const d of dirs) {
      const nx = curr.gx + d.gx;
      const ny = curr.gy + d.gy;
      const key = `${nx},${ny}`;
      if (
        nx >= 0 &&
        nx < 16 &&
        ny >= 0 &&
        ny < 16 &&
        MAP_GRID[ny][nx] !== 0 &&
        !BLOCKED_TILES.has(key) &&
        !visited.has(key)
      ) {
        visited.add(key);
        queue.push([...path, { gx: nx, gy: ny }]);
      }
    }
  }
  return [goal];
}

function resolveTargetLocation(
  agentId: AgentId,
  status: AgentStatus,
  allAgents: AgentState[]
): string {
  const isMeeting = allAgents.some(
    (a) => a.status === 'debating' || a.status === 'reviewing' || a.status === 'rejected'
  );

  if (isMeeting) {
    if (agentId === 'orchestrator') return 'meet_orchestrator';
    if (agentId === 'designer') return 'meet_designer';
    if (agentId === 'qa') return 'meet_qa';
    return 'meet_secretary';
  }

  if (agentId === 'orchestrator') {
    return status === 'working' ? 'desk_orchestrator' : 'pantry_coffee';
  }
  if (agentId === 'designer') {
    return status === 'working' || status === 'done' ? 'desk_designer' : 'pantry_vending';
  }
  if (agentId === 'qa') {
    return status === 'working' || status === 'done' ? 'desk_qa' : 'lounge_sofa';
  }
  return 'desk_secretary';
}

export function PixelOffice({
  agents,
  activeTurn,
  selectedAgentId,
  onSelectAgent,
  zoom,
}: {
  agents: AgentState[];
  activeTurn: DebateTurn | null;
  selectedAgentId: AgentId | null;
  onSelectAgent: (id: AgentId) => void;
  zoom: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const agentsRef = useRef<AgentState[]>(agents);
  const turnRef = useRef<DebateTurn | null>(activeTurn);
  const selectedRef = useRef<AgentId | null>(selectedAgentId);

  agentsRef.current = agents;
  turnRef.current = activeTurn;
  selectedRef.current = selectedAgentId;

  const simRef = useRef<Record<AgentId, AgentIsoSim>>({
    orchestrator: { ...LOCATIONS.pantry_coffee, targetKey: 'pantry_coffee', path: [] },
    designer: { ...LOCATIONS.pantry_vending, targetKey: 'pantry_vending', path: [] },
    qa: { ...LOCATIONS.lounge_sofa, targetKey: 'lounge_sofa', path: [] },
    secretary: { ...LOCATIONS.desk_secretary, targetKey: 'desk_secretary', path: [] },
  });

  useEffect(() => {
    const sim = simRef.current;
    for (const a of agents) {
      const nextKey = resolveTargetLocation(a.id, a.status, agents);
      if (sim[a.id].targetKey !== nextKey) {
        sim[a.id].targetKey = nextKey;
        sim[a.id].path = findGridPath({ gx: sim[a.id].gx, gy: sim[a.id].gy }, LOCATIONS[nextKey]);
      }
    }
  }, [agents]);

  useEffect(() => {
    let frameId = 0;
    let tick = 0;

    const render = () => {
      tick++;
      const canvas = canvasRef.current;
      if (!canvas) {
        frameId = requestAnimationFrame(render);
        return;
      }

      // Hỗ trợ màn hình Retina / HiDPI sắc nét tuyệt đối
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = LOGICAL_W * dpr;
      const targetH = LOGICAL_H * dpr;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d')!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // 1. Cập nhật di chuyển
      const sim = simRef.current;
      const movingMap: Record<AgentId, boolean> = {
        orchestrator: false,
        designer: false,
        qa: false,
        secretary: false,
      };

      (Object.keys(sim) as AgentId[]).forEach((id) => {
        const s = sim[id];
        if (s.path.length > 0) {
          const nextPt = s.path[0];
          const dx = nextPt.gx - s.gx;
          const dy = nextPt.gy - s.gy;
          const dist = Math.hypot(dx, dy);
          const speed = 0.085;

          if (dist <= speed) {
            s.gx = nextPt.gx;
            s.gy = nextPt.gy;
            s.path.shift();
          } else {
            s.gx += (dx / dist) * speed;
            s.gy += (dy / dist) * speed;
            movingMap[id] = true;
          }
        }
      });

      // 2. Nền tối dịu mắt với ánh sáng tâm nhẹ
      const bgGrad = ctx.createRadialGradient(
        LOGICAL_W / 2,
        LOGICAL_H / 2,
        40,
        LOGICAL_W / 2,
        LOGICAL_H / 2,
        520
      );
      bgGrad.addColorStop(0, '#161922');
      bgGrad.addColorStop(1, '#0C0E13');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // 3. Tường hậu 2.5D Phòng họp
      drawIsoBox(ctx, 0, -0.35, 7, 0.35, 48, {
        top: '#2A3040',
        left: '#3B4358',
        right: '#303647',
      });
      drawIsoBox(ctx, -0.35, 0, 0.35, 5, 48, {
        top: '#2A3040',
        left: '#303647',
        right: '#434C63',
      });

      // Tranh phong cảnh Vector treo tường Phòng họp
      const artPos = gridToScreen(3.3, 0);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(artPos.x - 16, artPos.y - 34, 32, 16);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(artPos.x - 14, artPos.y - 32, 28, 8);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(artPos.x - 14, artPos.y - 24, 28, 4);

      // 4. Vẽ Sàn kim cương 2.5D Diorama
      for (let gy = 0; gy < 16; gy++) {
        for (let gx = 0; gx < 16; gx++) {
          const cell = MAP_GRID[gy][gx];
          if (cell === 0) continue;

          const style =
            cell === 2
              ? 'hall'
              : cell === 4
              ? 'pantry'
              : cell === 5
              ? 'carpet'
              : 'wood';

          const southEastEmpty = gx + 1 >= 16 || MAP_GRID[gy][gx + 1] === 0;
          const southWestEmpty = gy + 1 >= 16 || MAP_GRID[gy + 1][gx] === 0;

          drawIsoFloorTile(ctx, gx, gy, style, southEastEmpty, southWestEmpty);
        }
      }

      // Tường ngăn giữa Phòng họp & Khu Dev + Tường sau Pantry
      drawIsoBox(ctx, 0, 6.7, 3, 0.3, 34, {
        top: '#2A3040',
        left: '#3B4358',
        right: '#303647',
      });
      drawIsoBox(ctx, 4, 6.7, 4, 0.3, 34, {
        top: '#2A3040',
        left: '#3B4358',
        right: '#303647',
      });
      drawIsoBox(ctx, 8, 4.7, 8, 0.3, 42, {
        top: '#2A3040',
        left: '#3B4358',
        right: '#303647',
      });

      // 5. Danh sách vật thể 2.5D sắp xếp chiều sâu (Painter's Algorithm)
      interface IsoRenderable {
        depth: number;
        draw: () => void;
      }
      const renderList: IsoRenderable[] = [];

      // Giá sách
      renderList.push({
        depth: 7.4,
        draw: () => drawIsoBookshelf(ctx, 0.6, 6.9),
      });

      // Pantry: Máy bán nước, Quầy cà phê (có khói bay nhẹ), Tủ lạnh
      renderList.push({
        depth: 13.5,
        draw: () => {
          drawIsoBox(ctx, 8.6, 5.1, 0.85, 0.75, 36, {
            top: '#3B82F6',
            left: '#2563EB',
            right: '#1D4ED8',
            castShadow: true,
          });
          drawIsoBox(ctx, 11.4, 5.1, 1.9, 0.75, 19, {
            top: '#F8FAFC',
            left: '#CBD5E1',
            right: '#94A3B8',
            castShadow: true,
          });
          // Máy pha cà phê & hơi nước
          drawIsoBox(ctx, 11.8, 5.2, 0.6, 0.5, 27, {
            top: '#334155',
            left: '#1E293B',
            right: '#0F172A',
          });
          const steam = gridToScreen(12.1, 5.45);
          const wave = Math.sin(tick * 0.08) * 2;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(steam.x, steam.y - 30);
          ctx.quadraticCurveTo(steam.x + wave, steam.y - 36, steam.x - wave, steam.y - 42);
          ctx.stroke();

          drawIsoBox(ctx, 14.3, 5.1, 0.85, 0.85, 38, {
            top: '#FFFFFF',
            left: '#E2E8F0',
            right: '#CBD5E1',
            castShadow: true,
          });
        },
      });

      // Bàn hội nghị lớn trong Phòng họp
      renderList.push({
        depth: 5.8,
        draw: () => {
          drawIsoBox(ctx, 2, 2, 1.9, 1.9, 17, {
            top: '#B4723C',
            left: '#875024',
            right: '#633817',
            castShadow: true,
          });
          const m = gridToScreen(2.95, 2.95);
          // Laptop họp & Tài liệu
          ctx.fillStyle = '#F8FAFC';
          ctx.fillRect(m.x - 11, m.y - 21, 10, 7);
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(m.x - 9.5, m.y - 19.5, 7, 4);
          ctx.fillStyle = '#F43F5E';
          ctx.fillRect(m.x + 3, m.y - 18, 7, 5);
        },
      });

      // Cây xanh trang trí
      [
        { gx: 0.2, gy: 0.2 },
        { gx: 5.8, gy: 0.2 },
        { gx: 0.2, gy: 14.8 },
        { gx: 14.8, gy: 14.8 },
      ].forEach((p) => {
        renderList.push({
          depth: p.gx + p.gy + 0.5,
          draw: () => drawIsoPlant(ctx, p.gx, p.gy),
        });
      });

      // 4 Bàn làm việc hiện đại
      const curAgents = agentsRef.current;
      const workstations = [
        {
          gx: 2,
          gy: 8.3,
          active: curAgents.find((a) => a.id === 'designer')?.status === 'working',
          accent: '#F472B6',
        },
        {
          gx: 5,
          gy: 8.3,
          active: curAgents.find((a) => a.id === 'qa')?.status === 'working',
          accent: '#34D399',
        },
        {
          gx: 2,
          gy: 12.3,
          active: curAgents.find((a) => a.id === 'orchestrator')?.status === 'working',
          accent: '#60A5FA',
        },
        { gx: 5, gy: 12.3, active: false, accent: '#38BDF8' },
      ];

      workstations.forEach((ws) => {
        renderList.push({
          depth: ws.gx + ws.gy + 1.1,
          draw: () => drawIsoWorkstation(ctx, ws.gx, ws.gy, ws.active, tick, ws.accent),
        });
      });

      // Bàn Thư ký & Sofa hồng Lounge
      renderList.push({
        depth: 24.5,
        draw: () =>
          drawIsoWorkstation(
            ctx,
            13,
            10.6,
            curAgents.some((a) => a.status === 'working' || a.status === 'debating'),
            tick,
            '#C084FC'
          ),
      });
      renderList.push({
        depth: 24.8,
        draw: () => {
          drawIsoBox(ctx, 9.2, 13.5, 0.75, 1.45, 15, {
            top: '#F472B6',
            left: '#DB2777',
            right: '#9D174D',
            castShadow: true,
          });
          drawIsoBox(ctx, 10.6, 13.8, 1.15, 0.95, 11, {
            top: '#C28249',
            left: '#8C5327',
            right: '#633817',
            castShadow: true,
          });
        },
      });

      // 4 Nhân vật Chibi 2.5D
      curAgents.forEach((agent) => {
        const s = sim[agent.id];
        renderList.push({
          depth: s.gx + s.gy + 0.6,
          draw: () =>
            drawIsoAgent(
              ctx,
              agent,
              s.gx,
              s.gy,
              movingMap[agent.id],
              tick,
              selectedRef.current === agent.id,
              turnRef.current
            ),
        });
      });

      renderList.sort((a, b) => a.depth - b.depth);
      renderList.forEach((item) => item.draw());

      // 6. Vẽ đường nối tranh luận & Bong bóng thoại HD trên cùng
      const activeTurn = turnRef.current;
      if (activeTurn && curAgents.some((a) => a.status === 'debating')) {
        const speakerSim = sim[activeTurn.speakerId];

        if (activeTurn.targetId && sim[activeTurn.targetId]) {
          const targetSim = sim[activeTurn.targetId];
          const pA = gridToScreen(speakerSim.gx, speakerSim.gy);
          const pB = gridToScreen(targetSim.gx, targetSim.gy);

          ctx.save();
          ctx.strokeStyle =
            activeTurn.stance === 'object' || activeTurn.stance === 'counter'
              ? '#F43F5E'
              : '#10B981';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y - 14);
          ctx.lineTo(pB.x, pB.y - 14);
          ctx.stroke();
          ctx.restore();
        }

        drawDebateSpeechBubble(ctx, speakerSim.gx, speakerSim.gy, activeTurn);
      }

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    const sy = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;

    // Kiểm tra cả điểm chân và điểm thân/đầu nhân vật Chibi
    const footGrid = screenToGrid(sx, sy);
    const headGrid = screenToGrid(sx, sy + 18);

    const sim = simRef.current;
    for (const id of Object.keys(sim) as AgentId[]) {
      const dFoot = Math.hypot(footGrid.gx - sim[id].gx, footGrid.gy - sim[id].gy);
      const dHead = Math.hypot(headGrid.gx - sim[id].gx, headGrid.gy - sim[id].gy);
      if (dFoot <= 1.1 || dHead <= 1.1) {
        onSelectAgent(id);
        return;
      }
    }
  };

  const activeAgent =
    agents.find((a) => a.id === selectedAgentId) ||
    agents.find(
      (a) =>
        a.status === 'debating' ||
        a.status === 'working' ||
        a.status === 'reviewing' ||
        a.status === 'rejected'
    ) ||
    agents[0];

  return (
    <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-[#0C0E13] select-none">
      {/* Thanh thông báo trạng thái trực tiếp */}
      {activeAgent && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 rounded-full border border-slate-700/80 bg-slate-900/90 px-4 py-1.5 backdrop-blur-md shadow-xl max-w-[92%]">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0 animate-pulse"
            style={{ backgroundColor: activeAgent.color }}
          />
          <span className="font-sans text-xs font-bold text-white shrink-0">
            {activeAgent.name}:
          </span>
          <span className="font-sans text-xs text-amber-300 truncate">
            {activeAgent.thought}
          </span>
        </div>
      )}

      {/* Sân khấu HD Vector Chibi 2.5D */}
      <div
        className="relative z-10 transition-transform duration-200 ease-out"
        style={{ transform: `scale(${zoom})` }}
      >
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          style={{
            width: LOGICAL_W,
            height: LOGICAL_H,
          }}
          className="max-w-full h-auto cursor-pointer drop-shadow-[0_28px_56px_rgba(0,0,0,0.9)]"
        />
      </div>
    </div>
  );
}
