import { PipelineEvent } from '@/types/agent';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function callGemini(systemPrompt: string, userPrompt: string, apiKey: string): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.4 },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini API lỗi (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

function buildMockOutput(prompt: string): string {
  return `# ĐẶC TẢ GIAO DIỆN (UI SPECIFICATION)
**Yêu cầu gốc:** "${prompt}"

---

## 1. HỆ THỐNG MÀU SẮC CHUNG (COLOR TOKENS)
* **Primary Brand:** \`#2563EB\` (Xanh dương đậm - Nút hành động chính, trạng thái focus)
* **Primary Hover:** \`#1D4ED8\`
* **Background Web:** \`#F8FAFC\` (Xám nhạt nền trang) | Card: \`#FFFFFF\`
* **Background App:** \`#FFFFFF\` (Nền trắng tối giản chuẩn mobile)
* **Text Primary:** \`#0F172A\` (Tiêu đề, nội dung chính)
* **Text Secondary:** \`#64748B\` (Nhãn phụ, placeholder)
* **Border Input:** \`#CBD5E1\` | Focus Ring: \`#93C5FD\`
* **Semantic:** Thành công \`#10B981\` | Cảnh báo \`#F59E0B\` | Báo lỗi \`#EF4444\`

---

## 2. MÀN HÌNH WEB PORTAL (DESKTOP - 1440px)
* **Bố cục:** Chia 2 cột (55% Cột trái giới thiệu thương hiệu & minh họa hệ thống chấm công / 45% Cột phải Form đăng nhập căn giữa).
* **Thành phần Text:**
  * Heading (H1 - 24px Bold): \`Đăng nhập Hệ thống Chấm công\`
  * Subtitle (14px Regular): \`Quản lý ca làm việc, bảng công và đơn từ tập trung\`
  * Footer Note (12px): \`Hỗ trợ kỹ thuật: IT Helpdesk nội bộ\`
* **Thành phần Input:**
  * \`Input 1:\` Label **"Email công ty hoặc Mã nhân viên"** | Placeholder: \`vd: nv0123@company.vn\` | Icon trái: User
  * \`Input 2:\` Label **"Mật khẩu"** | Placeholder: \`••••••••\` | Type: Password + Nút icon con mắt ẩn/hiện
  * \`Checkbox:\` **"Ghi nhớ phiên đăng nhập 7 ngày"**
* **Thành phần Button & Link:**
  * \`Primary Button (Full-width, cao 44px, nền #2563EB, chữ trắng):\` **"Đăng nhập vào hệ thống"**
  * \`Secondary Button (Viền #CBD5E1, nền trắng):\` **"Đăng nhập nhanh với Microsoft / Google Workspace"**
  * \`Text Link (căn phải, màu #2563EB):\` **"Quên mật khẩu?"**

---

## 3. MÀN HÌNH MOBILE APP (iOS / ANDROID - 390px)
* **Bố cục:** 1 cột dọc tối ưu thao tác một tay, ưu tiên nhận diện sinh trắc học và định vị GPS khi chấm công.
* **Thành phần Text:**
  * Header Title (20px Bold): \`Xin chào, bắt đầu ngày làm việc!\`
  * Sub-caption (13px): \`Đăng nhập để chấm công GPS / Wi-Fi văn phòng\`
  * Badge trạng thái (nền \`#ECFDF5\`, chữ \`#10B981\`): \`● Đã kết nối Wi-Fi Văn phòng\`
* **Thành phần Input:**
  * \`Input 1:\` Placeholder **"Số điện thoại hoặc Mã NV"** (Bàn phím số/chữ tự động)
  * \`Input 2:\` Placeholder **"Mật khẩu"** (Hỗ trợ tự điền Keychain/Google Password)
* **Thành phần Button:**
  * \`Primary Button (Cao 48px, bo góc 12px, nền #2563EB):\` **"Đăng nhập"**
  * \`Icon Button (Nằm cạnh nút Đăng nhập, vuông 48x48px, viền #2563EB):\` **Icon FaceID / Vân tay** (Đăng nhập nhanh không cần nhập lại mật khẩu)
  * \`Ghost Button (Dưới cùng màn hình):\` **"Đổi mã công ty (Workspace ID)"**

---

## 4. TRẠNG THÁI KIỂM THỬ BẮT BUỘC (QA NOTES)
* **Loading State:** Khi bấm nút *Đăng nhập*, khóa toàn bộ input, đổi nhãn nút thành *"Đang xác thực..."* kèm spinner.
* **Error State:** Viền input đổi sang \`#EF4444\`, hiện dòng thông báo đỏ bên dưới: *"Mã nhân viên hoặc mật khẩu không chính xác"* (không xóa dữ liệu ở ô Mã nhân viên).`;
}

export async function POST(req: Request) {
  const { prompt } = await req.json();
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: PipelineEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        // --- BƯỚC 1: PM AGENT ---
        send({
          type: 'agent_update',
          agentId: 'pm',
          status: 'working',
          thought: 'Đang phân tích yêu cầu & chia màn hình...',
        });
        send({ type: 'log', message: '[PM Agent] Tiếp nhận brief: "' + prompt + '"' });

        let pmPlan = '';
        if (apiKey) {
          pmPlan = await callGemini(
            'Bạn là Product Manager. Hãy phân tích ngắn gọn yêu cầu của người dùng thành danh sách các nền tảng (Web/App) và các màn hình cần thiết kế.',
            prompt,
            apiKey
          );
        } else {
          await sleep(1200);
          pmPlan = 'Xác định 2 nền tảng: Web Portal & Mobile App. Màn hình trọng tâm: Login & Xác thực.';
        }

        send({ type: 'agent_update', agentId: 'pm', status: 'done', thought: 'Đã chốt danh sách màn hình!' });
        send({ type: 'log', message: '[PM Agent] Hoàn tất phân rã phạm vi giao diện.' });

        // --- BƯỚC 2: UI DESIGNER AGENT ---
        send({
          type: 'agent_update',
          agentId: 'designer',
          status: 'working',
          thought: 'Đang phối màu, đặt text, input & button...',
        });
        send({ type: 'log', message: '[UI Designer] Bắt đầu dựng bảng màu & thành phần chi tiết...' });

        let draftSpec = '';
        if (apiKey) {
          draftSpec = await callGemini(
            `Bạn là Senior UI/UX Designer. Dựa trên yêu cầu gốc và kế hoạch của PM, hãy viết bản mô tả chi tiết giao diện bằng tiếng Việt (Markdown rõ ràng).
Bắt buộc liệt kê đầy đủ cho từng nền tảng (Web / App):
1. Hệ thống màu sắc (kèm mã Hex cụ thể cho nền, chữ, nút chính, nút phụ, báo lỗi).
2. Chi tiết từng màn hình:
   - Các đoạn Text hiển thị (Heading, Subtitle, Label, Link).
   - Các ô Input (Tên trường, Placeholder, kiểu dữ liệu).
   - Các Button (Nhãn nút, màu sắc, kích thước/vị trí).
Không viết code HTML/React, chỉ xuất bản đặc tả UI rõ ràng.`,
            `Yêu cầu gốc: ${prompt}\n\nPhân tích của PM: ${pmPlan}`,
            apiKey
          );
        } else {
          await sleep(1500);
          draftSpec = buildMockOutput(prompt);
        }

        send({ type: 'agent_update', agentId: 'designer', status: 'done', thought: 'Đã xuất xong UI Spec!' });
        send({ type: 'log', message: '[UI Designer] Hoàn tất đặc tả màu sắc, text, input, button.' });

        // --- BƯỚC 3: QA REVIEWER AGENT ---
        send({
          type: 'agent_update',
          agentId: 'qa',
          status: 'working',
          thought: 'Đang rà soát lỗi UX & trạng thái biên...',
        });
        send({ type: 'log', message: '[QA Agent] Kiểm tra tính đồng bộ màu sắc và trạng thái lỗi...' });

        let finalSpec = draftSpec;
        if (apiKey) {
          finalSpec = await callGemini(
            'Bạn là UI/UX QA Reviewer. Hãy rà soát bản đặc tả UI dưới đây, bổ sung ngắn gọn mục "Trạng thái kiểm thử (Loading / Error / Empty)" nếu còn thiếu và giữ nguyên định dạng Markdown sạch đẹp để bàn giao.',
            draftSpec,
            apiKey
          );
        } else {
          await sleep(1000);
        }

        send({ type: 'agent_update', agentId: 'qa', status: 'done', thought: 'Đã duyệt! Sẵn sàng bàn giao.' });
        send({ type: 'log', message: '[QA Agent] Đã duyệt bản đặc tả cuối cùng.' });

        send({
          type: 'complete',
          result: finalSpec,
          mode: apiKey ? 'LIVE_AI' : 'MOCK_TEST',
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Lỗi không xác định trong pipeline';
        send({ type: 'error', message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}