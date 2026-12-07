from pathlib import Path

FILES: dict[str, str] = {
    "src/lib/isoRenderer.ts": r"""import { AgentId, AgentState, DebateTurn } from '@/types/agent';

// Hệ số chiếu trục đo 2.5D Isometric độ phân giải cao (Tỷ lệ 2:1)
export const LOGICAL_W = 960;
export const LOGICAL_H = 560;
export const ISO_TW = 52; // Chiều rộng 1 ô kim cương
export const ISO_TH = 26; // Chiều cao 1 ô kim cương
export const ORIGIN_X = 480;
export const ORIGIN_Y = 82;

export function gridToScreen(gx: number, gy: number): { x: number; y: number } {
  return {
    x: ORIGIN_X + (gx - gy) * (ISO_TW / 2),
    y: ORIGIN_Y + (gx + gy) * (ISO_TH / 2),
  };
}

export function screenToGrid(sx: number, sy: number): { gx: number; gy: number } {
  const dx = sx - ORIGIN_X;
  const dy = sy - ORIGIN_Y;
  const gx = (dx / (ISO_TW / 2) + dy / (ISO_TH / 2)) / 2;
  const gy = (dy / (ISO_TH / 2) - dx / (ISO_TW / 2)) / 2;
  return { gx, gy };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

// Vẽ 1 ô sàn kim cương 2.5D mượt mà + chân đế sa bàn (Diorama Plinth)
export function drawIsoFloorTile(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  style: 'wood' | 'pantry' | 'carpet' | 'hall',
  extrudeSouthEast: boolean,
  extrudeSouthWest: boolean
) {
  const { x, y } = gridToScreen(gx, gy);
  const hw = ISO_TW / 2;
  const hh = ISO_TH / 2;
  const isAlt = (gx + gy) % 2 === 0;

  let fill = '#A46B39';
  let stroke = 'rgba(92, 54, 22, 0.25)';

  if (style === 'wood') {
    fill = isAlt ? '#A96F3C' : '#9C6434';
    stroke = 'rgba(84, 49, 19, 0.28)';
  } else if (style === 'hall') {
    fill = isAlt ? '#8F5A2D' : '#835127';
    stroke = 'rgba(68, 39, 15, 0.3)';
  } else if (style === 'pantry') {
    fill = isAlt ? '#F1ECE1' : '#E5DEC9';
    stroke = 'rgba(180, 170, 152, 0.45)';
  } else if (style === 'carpet') {
    fill = isAlt ? '#356799' : '#2E5B88';
    stroke = 'rgba(30, 64, 102, 0.35)';
  }

  // Mặt sàn kim cương
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + hw, y + hh);
  ctx.lineTo(x, y + ISO_TH);
  ctx.lineTo(x - hw, y + hh);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Vân gỗ mềm cho sàn văn phòng
  if (style === 'wood') {
    ctx.strokeStyle = 'rgba(255, 224, 185, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - hw * 0.45, y + hh * 0.75);
    ctx.lineTo(x + hw * 0.35, y + hh * 1.15);
    ctx.stroke();
  }

  // Chân đế sa bàn 2.5D ở 2 mặt tiền cảnh
  const depth = 16;
  if (extrudeSouthWest) {
    ctx.beginPath();
    ctx.moveTo(x - hw, y + hh);
    ctx.lineTo(x, y + ISO_TH);
    ctx.lineTo(x, y + ISO_TH + depth);
    ctx.lineTo(x - hw, y + hh + depth);
    ctx.closePath();
    ctx.fillStyle = '#1E2330';
    ctx.fill();
  }
  if (extrudeSouthEast) {
    ctx.beginPath();
    ctx.moveTo(x, y + ISO_TH);
    ctx.lineTo(x + hw, y + hh);
    ctx.lineTo(x + hw, y + hh + depth);
    ctx.lineTo(x, y + ISO_TH + depth);
    ctx.closePath();
    ctx.fillStyle = '#141822';
    ctx.fill();
  }
}

// Vẽ khối kiến trúc / nội thất 2.5D với cạnh sắc nét và đổ bóng
export function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  wTiles: number,
  dTiles: number,
  heightPx: number,
  colors: { top: string; left: string; right: string; outline?: string; castShadow?: boolean }
) {
  const p0 = gridToScreen(gx, gy);
  const p1 = gridToScreen(gx + wTiles, gy);
  const p2 = gridToScreen(gx + wTiles, gy + dTiles);
  const p3 = gridToScreen(gx, gy + dTiles);

  // Bóng đổ mềm dưới chân vật thể
  if (colors.castShadow) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y + 3);
    ctx.lineTo(p1.x + 4, p1.y + 3);
    ctx.lineTo(p2.x + 2, p2.y + 5);
    ctx.lineTo(p3.x - 4, p3.y + 3);
    ctx.closePath();
    ctx.fillStyle = 'rgba(9, 12, 20, 0.28)';
    ctx.fill();
    ctx.restore();
  }

  const outline = colors.outline || 'rgba(15, 20, 32, 0.65)';

  // Mặt trái
  ctx.beginPath();
  ctx.moveTo(p3.x, p3.y - heightPx);
  ctx.lineTo(p2.x, p2.y - heightPx);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fillStyle = colors.left;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Mặt phải
  ctx.beginPath();
  ctx.moveTo(p2.x, p2.y - heightPx);
  ctx.lineTo(p1.x, p1.y - heightPx);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.closePath();
  ctx.fillStyle = colors.right;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Mặt trên
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y - heightPx);
  ctx.lineTo(p1.x, p1.y - heightPx);
  ctx.lineTo(p2.x, p2.y - heightPx);
  ctx.lineTo(p3.x, p3.y - heightPx);
  ctx.closePath();
  ctx.fillStyle = colors.top;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1;
  ctx.stroke();
}

// Giá sách Vector 2.5D
export function drawIsoBookshelf(ctx: CanvasRenderingContext2D, gx: number, gy: number) {
  drawIsoBox(ctx, gx, gy, 1.85, 0.45, 42, {
    top: '#854620',
    left: '#663416',
    right: '#4A240E',
    castShadow: true,
  });

  const base = gridToScreen(gx + 0.92, gy + 0.45);
  const bookCols = ['#F43F5E', '#38BDF8', '#10B981', '#FBBF24', '#A855F7', '#FB923C'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = base.y - 9 - shelf * 12;
    for (let b = 0; b < 6; b++) {
      ctx.fillStyle = bookCols[(shelf * 2 + b) % bookCols.length];
      roundRectPath(ctx, base.x - 16 + b * 5.2, sy - b * 2.4, 4, 8, 1);
      ctx.fill();
    }
  }
}

// Bàn làm việc hiện đại 2.5D + Màn hình kép / siêu rộng có ánh sáng hắt
export function drawIsoWorkstation(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  active: boolean,
  tick: number,
  accentColor = '#38BDF8'
) {
  // Ghế công thái học bo tròn
  drawIsoBox(ctx, gx - 0.65, gy + 0.25, 0.55, 0.55, 13, {
    top: '#475569',
    left: '#334155',
    right: '#1E293B',
    castShadow: true,
  });
  // Tựa lưng ghế
  drawIsoBox(ctx, gx - 0.72, gy + 0.28, 0.16, 0.5, 25, {
    top: '#64748B',
    left: '#475569',
    right: '#334155',
  });

  // Mặt bàn gỗ tối giản
  drawIsoBox(ctx, gx, gy, 0.95, 1.35, 17, {
    top: '#C28249',
    left: '#985E2E',
    right: '#73441E',
    castShadow: true,
  });

  const center = gridToScreen(gx + 0.5, gy + 0.68);
  const deskSurfaceY = center.y - 17;

  // Vùng ánh sáng hắt từ màn hình lên mặt bàn khi Agent đang làm việc
  if (active) {
    const glow = ctx.createRadialGradient(
      center.x - 2,
      deskSurfaceY,
      2,
      center.x - 2,
      deskSurfaceY,
      22
    );
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(center.x - 2, deskSurfaceY, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chân đế & Màn hình mỏng bo góc
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(center.x - 2.5, deskSurfaceY - 5, 5, 5);

  roundRectPath(ctx, center.x - 12, deskSurfaceY - 20, 24, 15, 3);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1;
  ctx.stroke();

  roundRectPath(ctx, center.x - 10.5, deskSurfaceY - 18.5, 21, 12, 2);
  ctx.fillStyle = active ? '#082F49' : '#1E293B';
  ctx.fill();

  if (active) {
    const pulse = Math.sin(tick * 0.12) * 3;
    ctx.fillStyle = accentColor;
    roundRectPath(ctx, center.x - 8, deskSurfaceY - 16, 11 + pulse, 2, 1);
    ctx.fill();

    ctx.fillStyle = '#4ADE80';
    roundRectPath(ctx, center.x - 8, deskSurfaceY - 12.5, 14 - pulse * 0.6, 2, 1);
    ctx.fill();

    ctx.fillStyle = '#FBBF24';
    roundRectPath(ctx, center.x - 8, deskSurfaceY - 9, 9, 2, 1);
    ctx.fill();
  }
}

// Cây cảnh Vector 2.5D tán lá nhiều lớp
export function drawIsoPlant(ctx: CanvasRenderingContext2D, gx: number, gy: number) {
  drawIsoBox(ctx, gx + 0.25, gy + 0.25, 0.5, 0.5, 11, {
    top: '#E07A2E',
    left: '#B85A19',
    right: '#8A400E',
    castShadow: true,
  });
  const p = gridToScreen(gx + 0.5, gy + 0.5);

  ctx.fillStyle = '#14532D';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 20, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.arc(p.x - 2, p.y - 22, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4ADE80';
  ctx.beginPath();
  ctx.arc(p.x - 4, p.y - 25, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

// ==================== NHÂN VẬT HD VECTOR CHIBI 2.5D ====================
export function drawIsoAgent(
  ctx: CanvasRenderingContext2D,
  agent: AgentState,
  gx: number,
  gy: number,
  moving: boolean,
  tick: number,
  selected: boolean,
  activeTurn: DebateTurn | null
) {
  const { x, y } = gridToScreen(gx, gy);
  const px = x;
  const py = y + 9;

  const isDebating = agent.status === 'debating';
  const isSpeaking = activeTurn?.speakerId === agent.id;
  const isWorking = agent.status === 'working' || agent.status === 'reviewing';
  const isRejected = agent.status === 'rejected';
  const isDone = agent.status === 'done';

  // 1. Vòng hào quang & Bóng đổ mềm dưới chân
  ctx.save();
  if (selected || isSpeaking || isWorking || isRejected) {
    const ringRadius = selected || isSpeaking ? 16 : 13;
    const grad = ctx.createRadialGradient(px, py + 2, 2, px, py + 2, ringRadius);
    const ringCol = isSpeaking
      ? 'rgba(251, 191, 36, 0.65)'
      : isRejected
      ? 'rgba(244, 63, 94, 0.65)'
      : isWorking
      ? 'rgba(56, 189, 248, 0.55)'
      : 'rgba(168, 85, 247, 0.6)';
    grad.addColorStop(0, ringCol);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(px, py + 2, ringRadius, ringRadius * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Contact shadow
  ctx.fillStyle = 'rgba(8, 11, 18, 0.42)';
  ctx.beginPath();
  ctx.ellipse(px, py + 2, 9.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Chuyển động nhún mượt theo sóng sin
  const walkCycle = moving ? Math.sin(tick * 0.3) : 0;
  const talkBounce = isSpeaking ? Math.abs(Math.sin(tick * 0.28)) * 2.5 : 0;
  const idleBreath = !moving && !isSpeaking ? Math.sin(tick * 0.08) * 0.8 : 0;
  const bob = (moving ? Math.abs(walkCycle) * 2.4 : 0) + talkBounce + idleBreath;

  const footY = py + 1;
  const torsoBottomY = footY - 6 - bob;
  const torsoTopY = torsoBottomY - 12;
  const headCenterY = torsoTopY - 10;

  // 2. Chân & Giày Chibi bo tròn
  const leftFootOffset = moving ? walkCycle * 3.2 : 0;
  const rightFootOffset = moving ? -walkCycle * 3.2 : 0;

  // Chân trái
  roundRectPath(ctx, px - 5.5, torsoBottomY - 1, 4.5, 7 + leftFootOffset * 0.4, 2.2);
  ctx.fillStyle = '#1E293B';
  ctx.fill();
  // Giày trái
  roundRectPath(ctx, px - 6.2, footY - 2.5 + leftFootOffset * 0.4, 5.5, 3.2, 1.5);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();

  // Chân phải
  roundRectPath(ctx, px + 1, torsoBottomY - 1, 4.5, 7 + rightFootOffset * 0.4, 2.2);
  ctx.fillStyle = '#1E293B';
  ctx.fill();
  // Giày phải
  roundRectPath(ctx, px + 0.7, footY - 2.5 + rightFootOffset * 0.4, 5.5, 3.2, 1.5);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();

  // 3. Thân áo Chibi (Bo tròn có cổ áo & đổ bóng)
  roundRectPath(ctx, px - 8, torsoTopY, 16, 13, 5);
  ctx.fillStyle = agent.color;
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Chi tiết cổ áo / áo trong
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(px - 3, torsoTopY + 0.5);
  ctx.lineTo(px + 3, torsoTopY + 0.5);
  ctx.lineTo(px, torsoTopY + 4.5);
  ctx.closePath();
  ctx.fill();

  // 4. Tay & Phụ kiện theo từng Agent
  const armSwing = moving
    ? walkCycle * 3
    : isSpeaking || isWorking
    ? Math.sin(tick * 0.35) * 2.5
    : 0;

  // Tay trái
  roundRectPath(ctx, px - 10.5, torsoTopY + 1.5 - armSwing * 0.5, 3.8, 8.5, 1.9);
  ctx.fillStyle = agent.color;
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Tay phải
  roundRectPath(ctx, px + 6.7, torsoTopY + 1.5 + armSwing * 0.5, 3.8, 8.5, 1.9);
  ctx.fillStyle = agent.color;
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Phụ kiện cầm tay đặc trưng
  if (agent.id === 'orchestrator') {
    // Bảng kế hoạch (Clipboard)
    roundRectPath(ctx, px + 6, torsoTopY + 4 + armSwing * 0.3, 6, 7.5, 1.2);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(px + 7.2, torsoTopY + 6 + armSwing * 0.3, 3.6, 1.2);
  } else if (agent.id === 'qa') {
    // Kính lúp kiểm thử
    const mx = px + 10.5;
    const my = torsoTopY + 5 + armSwing * 0.4;
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px + 8, torsoTopY + 8 + armSwing * 0.4);
    ctx.lineTo(mx, my);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx + 1.5, my - 1.5, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.7)';
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (agent.id === 'secretary') {
    // Máy tính bảng phát sáng ghi biên bản
    roundRectPath(ctx, px - 5.5, torsoTopY + 4.5, 11, 7, 1.5);
    ctx.fillStyle = '#1E1B4B';
    ctx.fill();
    ctx.strokeStyle = '#C084FC';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(px - 3.5, torsoTopY + 6.5, 7, 1.2);
  }

  // 5. Đầu Chibi Tỷ Lệ Lớn & Tóc Nhiều Lớp
  const hairColors: Record<AgentId, { main: string; highlight: string }> = {
    orchestrator: { main: '#1E293B', highlight: '#475569' },
    designer: { main: '#B45309', highlight: '#F59E0B' },
    qa: { main: '#E2E8F0', highlight: '#FFFFFF' },
    secretary: { main: '#581C87', highlight: '#9333EA' },
  };
  const hCol = hairColors[agent.id];

  // Tóc sau (cho Designer & Secretary tạo độ phồng)
  if (agent.id === 'designer' || agent.id === 'secretary') {
    ctx.fillStyle = hCol.main;
    ctx.beginPath();
    ctx.arc(px, headCenterY + 1, 13.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Khuôn mặt Chibi bầu bĩnh
  ctx.fillStyle = '#FED7AA';
  ctx.beginPath();
  ctx.arc(px, headCenterY, 11.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Má hồng dễ thương
  ctx.fillStyle = 'rgba(244, 114, 182, 0.38)';
  ctx.beginPath();
  ctx.ellipse(px - 6.2, headCenterY + 3.2, 2.3, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(px + 6.2, headCenterY + 3.2, 2.3, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mái tóc trước
  ctx.fillStyle = hCol.main;
  ctx.beginPath();
  ctx.arc(px, headCenterY - 1.5, 11.4, Math.PI * 1.02, Math.PI * 1.98);
  ctx.lineTo(px + 8, headCenterY - 2);
  ctx.lineTo(px + 3, headCenterY - 5.5);
  ctx.lineTo(px - 1, headCenterY - 2.2);
  ctx.lineTo(px - 5, headCenterY - 5);
  ctx.lineTo(px - 9, headCenterY - 2);
  ctx.closePath();
  ctx.fill();

  // Vệt sáng bóng trên tóc (Anime/Chibi shine)
  ctx.strokeStyle = hCol.highlight;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(px, headCenterY - 2.5, 8.2, Math.PI * 1.25, Math.PI * 1.65);
  ctx.stroke();

  // Tai nghe chụp đầu cho UI/UX Designer
  if (agent.id === 'designer') {
    ctx.strokeStyle = '#F43F5E';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(px, headCenterY - 1, 12.6, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    roundRectPath(ctx, px - 13.8, headCenterY - 3, 3.6, 6.5, 1.8);
    ctx.fillStyle = '#F43F5E';
    ctx.fill();
    roundRectPath(ctx, px + 10.2, headCenterY - 3, 3.6, 6.5, 1.8);
    ctx.fill();
  }

  // 6. Biểu cảm Mắt, Lông mày & Miệng
  const isBlinking = tick % 135 < 5;
  const eyeY = headCenterY + 1.5;

  if (isBlinking) {
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(px - 5.5, eyeY);
    ctx.lineTo(px - 2.5, eyeY);
    ctx.moveTo(px + 2.5, eyeY);
    ctx.lineTo(px + 5.5, eyeY);
    ctx.stroke();
  } else {
    // Mắt to tròn có đốm sáng
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(px - 4, eyeY, 1.8, 0, Math.PI * 2);
    ctx.arc(px + 4, eyeY, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(px - 4.5, eyeY - 0.6, 0.7, 0, Math.PI * 2);
    ctx.arc(px + 3.5, eyeY - 0.6, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Kính tri thức cho Agent Điều phối
  if (agent.id === 'orchestrator') {
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.1;
    roundRectPath(ctx, px - 7, eyeY - 2.6, 5.8, 5, 1.2);
    ctx.stroke();
    roundRectPath(ctx, px + 1.2, eyeY - 2.6, 5.8, 5, 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px - 1.2, eyeY - 0.5);
    ctx.lineTo(px + 1.2, eyeY - 0.5);
    ctx.stroke();
  }

  // Lông mày cau lại khi tranh luận gay gắt
  if (isSpeaking && (activeTurn?.stance === 'object' || activeTurn?.stance === 'counter')) {
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px - 6.5, eyeY - 3.5);
    ctx.lineTo(px - 2.2, eyeY - 2.2);
    ctx.moveTo(px + 6.5, eyeY - 3.5);
    ctx.lineTo(px + 2.2, eyeY - 2.2);
    ctx.stroke();
  }

  // Miệng hoạt họa khi nói
  const mouthY = headCenterY + 5.5;
  if (isSpeaking) {
    const openH = 1.2 + Math.abs(Math.sin(tick * 0.4)) * 2;
    ctx.fillStyle = '#BE123C';
    ctx.beginPath();
    ctx.ellipse(px, mouthY, 2, openH, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(px, mouthY - 0.8, 2.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // 7. Nhãn tên & Pill trạng thái gọn gàng
  const shortName = agent.name.replace('Agent ', '');
  ctx.font = '600 10px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';

  const labelW = ctx.measureText(shortName).width + 12;
  roundRectPath(ctx, px - labelW / 2, py + 6, labelW, 15, 7.5);
  ctx.fillStyle = isSpeaking
    ? 'rgba(245, 158, 11, 0.95)'
    : selected
    ? 'rgba(139, 92, 246, 0.95)'
    : 'rgba(15, 23, 42, 0.82)';
  ctx.fill();

  ctx.fillStyle = isSpeaking ? '#0F172A' : '#F8FAFC';
  ctx.fillText(shortName, px, py + 16.5);

  // Pill trạng thái nhỏ phía trên đầu (khi không hiện bong bóng thoại lớn)
  const headTopY = headCenterY - 13;
  if (!isSpeaking && (isWorking || isRejected || isDone || isDebating)) {
    const badgeText = isRejected
      ? 'SỬA LẠI'
      : isDone
      ? 'XONG'
      : isDebating
      ? 'ĐANG HỌP'
      : 'LÀM VIỆC';
    const bgCol = isRejected
      ? '#E11D48'
      : isDone
      ? '#059669'
      : isDebating
      ? '#D97706'
      : '#0284C7';

    ctx.font = '700 8.5px Inter, system-ui, sans-serif';
    const bw = ctx.measureText(badgeText).width + 10;
    roundRectPath(ctx, px - bw / 2, headTopY - 16, bw, 14, 7);
    ctx.fillStyle = bgCol;
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(badgeText, px, headTopY - 6.2);
  }
}

// ==================== BONG BÓNG THOẠI TRANH LUẬN HD ====================
export function drawDebateSpeechBubble(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  turn: DebateTurn
) {
  const { x, y } = gridToScreen(gx, gy);
  const px = x;
  const py = y - 38;

  const isConflict = turn.stance === 'object' || turn.stance === 'counter';
  const accentCol = isConflict
    ? '#F43F5E'
    : turn.stance === 'conclude'
    ? '#10B981'
    : '#38BDF8';

  const tagText =
    turn.stance === 'object'
      ? '⚡ PHẢN ĐỐI!'
      : turn.stance === 'counter'
      ? '🔥 BẮT BẺ UX!'
      : turn.stance === 'conclude'
      ? '✅ CHỐT PHƯƠNG ÁN'
      : '💬 ĐỀ XUẤT';

  ctx.font = '500 10.5px Inter, system-ui, sans-serif';
  const maxTextW = 205;
  const words = turn.message.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    const test = (current + ' ' + w).trim();
    if (ctx.measureText(test).width > maxTextW) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const displayLines = lines.slice(0, 3);
  if (lines.length > 3) {
    displayLines[2] = displayLines[2].slice(0, -3) + '...';
  }

  const boxW = 226;
  const boxH = 26 + displayLines.length * 14;
  const bx = Math.max(12, Math.min(LOGICAL_W - boxW - 12, px - boxW / 2));
  const by = Math.max(10, py - boxH);

  // Đổ bóng mềm
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  roundRectPath(ctx, bx, by, boxW, boxH, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, bx, by, boxW, boxH, 10);
  ctx.strokeStyle = accentCol;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Mũi tên trỏ xuống đầu nhân vật
  const tipX = Math.max(bx + 14, Math.min(bx + boxW - 14, px));
  ctx.fillStyle = accentCol;
  ctx.beginPath();
  ctx.moveTo(tipX - 5, by + boxH);
  ctx.lineTo(tipX + 5, by + boxH);
  ctx.lineTo(tipX, by + boxH + 6);
  ctx.closePath();
  ctx.fill();

  // Nhãn thái độ
  ctx.font = '700 9.5px Inter, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = accentCol;
  ctx.fillText(tagText, bx + 10, by + 14);

  // Nội dung phát biểu sắc nét
  ctx.font = '500 10.5px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#F1F5F9';
  displayLines.forEach((line, idx) => {
    ctx.fillText(line, bx + 10, by + 29 + idx * 14);
  });
}
""",

    "src/components/PixelOffice.tsx": r"""'use client';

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
""",
}


def main():
    root = Path.cwd()
    if not (root / "package.json").exists() or not (root / "src").exists():
        print("❌ Lỗi: Hãy chạy script này tại thư mục gốc của dự án Next.js.")
        return

    for rel_path, content in FILES.items():
        full_path = root / rel_path
        full_path.parent.mkdir(parents=True, exist_ok=True)
        full_path.write_text(content.lstrip("\n"), encoding="utf-8")
        print(f"✅ [NÂNG CẤP] {rel_path}")

    print("\n✨ Đã nâng cấp sân khấu sang HD Vector Chibi 2.5D (Retina Anti-Aliased)!")
    print("👉 Tải lại trình duyệt (Ctrl + R) và bấm '▶ Triệu tập họp & Giao việc' để xem tạo hình Chibi mới.")


if __name__ == "__main__":
    main()