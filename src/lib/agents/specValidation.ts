import { PageSpecPlan, SpecFile } from '@/types/agent';

const MAX_PAGES = 12;

export function slugifyToAscii(input: string): string {
  const replaced = input
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return replaced || 'page';
}

function stripNumericPrefixAndExt(raw: string): string {
  return raw
    .trim()
    .replace(/\.md$/i, '')
    .replace(/^\d+[-_.\s]*/, '');
}

export function normalizePagePlans(
  rawPages: unknown,
  fallbackPages: PageSpecPlan[]
): PageSpecPlan[] {
  const sourceList =
    Array.isArray(rawPages) && rawPages.length > 0 ? rawPages : fallbackPages;

  const trimmed = sourceList.slice(0, MAX_PAGES);
  const usedIds = new Set<string>();
  const usedSlugs = new Set<string>();
  const normalized: PageSpecPlan[] = [];

  trimmed.forEach((raw, idx) => {
    const item = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const fallback = fallbackPages[idx] || fallbackPages[0];

    const title =
      typeof item.title === 'string' && item.title.trim()
        ? item.title.trim()
        : fallback?.title || `Trang ${idx + 1}`;

    const platform =
      typeof item.platform === 'string' && item.platform.trim()
        ? item.platform.trim()
        : fallback?.platform || 'Web';

    const route =
      typeof item.route === 'string' && item.route.trim()
        ? item.route.trim()
        : fallback?.route || `/${slugifyToAscii(title)}`;

    const purpose =
      typeof item.purpose === 'string' && item.purpose.trim()
        ? item.purpose.trim()
        : fallback?.purpose || `Hiển thị và thao tác cho màn hình ${title}.`;

    const keyElements = Array.isArray(item.keyElements)
      ? item.keyElements
          .filter((el): el is string => typeof el === 'string' && el.trim().length > 0)
          .map((el) => el.trim())
      : fallback?.keyElements || ['Heading tiêu đề', 'Form / Nội dung chính', 'Nút hành động chính'];

    const rawFilename =
      typeof item.filename === 'string' && item.filename.trim()
        ? stripNumericPrefixAndExt(item.filename)
        : '';

    let baseSlug = slugifyToAscii(rawFilename || title);
    if (usedSlugs.has(baseSlug)) {
      baseSlug = `${baseSlug}-${idx + 1}`;
    }
    usedSlugs.add(baseSlug);

    const prefix = String(idx + 1).padStart(2, '0');
    const filename = `${prefix}-${baseSlug}.md`;

    const rawId =
      typeof item.id === 'string' && item.id.trim()
        ? slugifyToAscii(item.id)
        : baseSlug;
    let id = rawId;
    if (usedIds.has(id)) {
      id = `${rawId}-${idx + 1}`;
    }
    usedIds.add(id);

    normalized.push({
      id,
      filename,
      title,
      platform,
      route,
      purpose,
      keyElements:
        keyElements.length > 0
          ? keyElements
          : ['Heading tiêu đề', 'Nội dung chính', 'Nút hành động chính'],
    });
  });

  if (normalized.length === 0) {
    return fallbackPages;
  }

  return normalized;
}

interface PagePattern {
  id: string;
  slug: string;
  title: string;
  route: string;
  purpose: string;
  keyElements: string[];
  keywords: string[];
}

const KNOWN_PAGE_PATTERNS: PagePattern[] = [
  {
    id: 'home',
    slug: 'home',
    title: 'Trang chủ (Home)',
    route: '/',
    purpose: 'Điều hướng chính, giới thiệu nổi bật và truy cập nhanh danh mục/sản phẩm.',
    keyElements: [
      'Header Navigation & Thanh tìm kiếm',
      'Hero Banner & Nút CTA chính',
      'Danh mục nổi bật / Sản phẩm gợi ý',
      'Footer thông tin & liên kết nhanh',
    ],
    keywords: ['trang chủ', 'trang chu', 'home', 'landing'],
  },
  {
    id: 'login',
    slug: 'login',
    title: 'Đăng nhập (Login)',
    route: '/login',
    purpose: 'Xác thực người dùng bằng tài khoản/mật khẩu hoặc phương thức đăng nhập nhanh.',
    keyElements: [
      'Input Email / Mã nhân viên / Số điện thoại',
      'Input Mật khẩu (có nút ẩn/hiện)',
      'Link Quên mật khẩu?',
      'Button Đăng nhập chính & Đăng nhập nhanh',
    ],
    keywords: ['đăng nhập', 'dang nhap', 'login', 'sign in', 'signin'],
  },
  {
    id: 'register',
    slug: 'register',
    title: 'Đăng ký tài khoản (Register)',
    route: '/register',
    purpose: 'Tạo tài khoản mới với kiểm tra hợp lệ dữ liệu đầu vào.',
    keyElements: [
      'Input Họ tên',
      'Input Email / Số điện thoại',
      'Input Mật khẩu & Xác nhận mật khẩu',
      'Checkbox Điều khoản sử dụng & Button Đăng ký',
    ],
    keywords: ['đăng ký', 'dang ky', 'register', 'sign up', 'signup'],
  },
  {
    id: 'forgot-password',
    slug: 'forgot-password',
    title: 'Quên mật khẩu (Forgot Password)',
    route: '/forgot-password',
    purpose: 'Gửi yêu cầu đặt lại mật khẩu qua Email hoặc OTP.',
    keyElements: [
      'Input Email / Số điện thoại khôi phục',
      'Button Gửi mã xác nhận',
      'Link Quay lại Đăng nhập',
    ],
    keywords: ['quên mật khẩu', 'quen mat khau', 'forgot password', 'reset password'],
  },
  {
    id: 'dashboard',
    slug: 'dashboard',
    title: 'Bảng điều khiển (Dashboard)',
    route: '/dashboard',
    purpose: 'Tổng quan chỉ số, biểu đồ hoạt động và tác vụ nhanh.',
    keyElements: [
      'Sidebar điều hướng & Bộ lọc thời gian',
      'KPI Summary Cards',
      'Bảng dữ liệu / Biểu đồ thống kê',
      'Button Tạo mới / Xuất báo cáo',
    ],
    keywords: ['dashboard', 'tổng quan', 'tong quan', 'bảng điều khiển', 'bang dieu khien'],
  },
  {
    id: 'product-list',
    slug: 'product-list',
    title: 'Danh sách sản phẩm (Product List)',
    route: '/products',
    purpose: 'Tìm kiếm, lọc và duyệt danh sách sản phẩm.',
    keyElements: [
      'Thanh tìm kiếm & Bộ lọc danh mục/giá',
      'Grid thẻ sản phẩm (Ảnh, Tên, Giá)',
      'Button Thêm vào giỏ & Phân trang',
    ],
    keywords: ['danh sách sản phẩm', 'danh sach san pham', 'product list', 'catalog', 'cửa hàng', 'shop'],
  },
  {
    id: 'product-detail',
    slug: 'product-detail',
    title: 'Chi tiết sản phẩm (Product Detail)',
    route: '/products/[slug]',
    purpose: 'Hiển thị thông tin chi tiết, lựa chọn biến thể và thêm vào giỏ hàng.',
    keyElements: [
      'Gallery ảnh sản phẩm & Tên/Giá bán',
      'Bộ chọn biến thể (Size / Màu sắc) & Input Số lượng',
      'Button Thêm vào giỏ hàng & Mua ngay',
      'Tab Mô tả & Đánh giá',
    ],
    keywords: ['chi tiết sản phẩm', 'chi tiet san pham', 'product detail', 'chi tiết'],
  },
  {
    id: 'cart',
    slug: 'cart',
    title: 'Giỏ hàng (Shopping Cart)',
    route: '/cart',
    purpose: 'Quản lý sản phẩm đã chọn, cập nhật số lượng và áp mã giảm giá.',
    keyElements: [
      'Danh sách item trong giỏ (Ảnh, Giá, +/- Số lượng, Xóa)',
      'Input Mã giảm giá (Voucher) & Button Áp dụng',
      'Bảng tạm tính & Button Tiến hành thanh toán',
    ],
    keywords: ['giỏ hàng', 'gio hang', 'cart', 'bag'],
  },
  {
    id: 'checkout',
    slug: 'checkout',
    title: 'Thanh toán (Checkout)',
    route: '/checkout',
    purpose: 'Nhập địa chỉ nhận hàng, chọn phương thức thanh toán và xác nhận đặt hàng.',
    keyElements: [
      'Form thông tin người nhận (Họ tên, SĐT, Địa chỉ)',
      'Lựa chọn phương thức vận chuyển & thanh toán',
      'Tóm tắt đơn hàng & Button Xác nhận đặt hàng',
    ],
    keywords: ['thanh toán', 'thanh toan', 'checkout', 'đặt hàng', 'payment'],
  },
  {
    id: 'attendance',
    slug: 'attendance',
    title: 'Chấm công (Attendance Check-in)',
    route: '/attendance',
    purpose: 'Theo dõi ca làm việc, thực hiện check-in/check-out và xem lịch sử công.',
    keyElements: [
      'Thẻ trạng thái ca làm việc & Đồng hồ thời gian thực',
      'Button Check-in / Check-out',
      'Lịch sử chấm công & Button Gửi đơn xin nghỉ/đi muộn',
    ],
    keywords: ['bảng công', 'bang cong', 'check-in', 'checkin', 'ca làm việc'],
  },
  {
    id: 'profile',
    slug: 'profile',
    title: 'Hồ sơ cá nhân (Profile)',
    route: '/profile',
    purpose: 'Xem và cập nhật thông tin tài khoản cá nhân.',
    keyElements: [
      'Avatar & Thông tin định danh',
      'Form cập nhật Họ tên, Email, Số điện thoại',
      'Button Lưu thay đổi',
    ],
    keywords: ['hồ sơ', 'ho so', 'profile', 'tài khoản', 'tai khoan'],
  },
  {
    id: 'settings',
    slug: 'settings',
    title: 'Cài đặt (Settings)',
    route: '/settings',
    purpose: 'Tùy chỉnh cấu hình hệ thống, thông báo và bảo mật.',
    keyElements: [
      'Tabs phân nhóm cài đặt (Chung, Thông báo, Bảo mật)',
      'Toggle bật/tắt tùy chọn & Select ngôn ngữ/giao diện',
      'Button Lưu cấu hình',
    ],
    keywords: ['cài đặt', 'cai dat', 'settings', 'thiết lập', 'preferences'],
  },
];

export function inferMockPagesFromPrompt(userPrompt: string): PageSpecPlan[] {
  const lower = userPrompt.toLowerCase();

  const hasWeb =
    /\b(web|website|portal|desktop|trình duyệt|landing)\b/i.test(lower);
  const hasMobile =
    /\b(app|mobile|ios|android|điện thoại|di động)\b/i.test(lower);

  const matched = KNOWN_PAGE_PATTERNS.filter((pattern) =>
    pattern.keywords.some((kw) => lower.includes(kw))
  );

  // Trường hợp đặc thù yêu cầu cùng chức năng trên cả Web và Mobile App (vd: SAMPLE_PROMPT)
  if (hasWeb && hasMobile && matched.length <= 1) {
    const base = matched[0] || KNOWN_PAGE_PATTERNS[1]; // default login
    const rawPlans: PageSpecPlan[] = [
      {
        id: `web-${base.slug}`,
        filename: `01-web-${base.slug}.md`,
        title: `Web Portal — ${base.title}`,
        platform: 'Web Portal (Desktop)',
        route: base.route,
        purpose: `${base.purpose} (Tối ưu bố cục Desktop 2 cột).`,
        keyElements: base.keyElements,
      },
      {
        id: `mobile-${base.slug}`,
        filename: `02-mobile-${base.slug}.md`,
        title: `Mobile App — ${base.title}`,
        platform: 'Mobile App (iOS / Android)',
        route: `app://${base.slug}`,
        purpose: `${base.purpose} (Tối ưu thao tác một tay trên Mobile).`,
        keyElements: [
          ...base.keyElements,
          'Button Đăng nhập sinh trắc học (FaceID / Vân tay)',
        ],
      },
    ];
    return normalizePagePlans(rawPlans, rawPlans);
  }

  if (matched.length > 0) {
    const defaultPlatform =
      hasMobile && !hasWeb ? 'Mobile App (iOS / Android)' : 'Web (Responsive)';

    const rawPlans: PageSpecPlan[] = matched.map((pattern, idx) => ({
      id: pattern.id,
      filename: `${String(idx + 1).padStart(2, '0')}-${pattern.slug}.md`,
      title: pattern.title,
      platform: defaultPlatform,
      route: pattern.route,
      purpose: pattern.purpose,
      keyElements: pattern.keyElements,
    }));

    return normalizePagePlans(rawPlans, rawPlans);
  }

  // Fallback thông minh nếu prompt không khớp từ khóa cụ thể
  const singlePlatform =
    hasMobile && !hasWeb
      ? 'Mobile App (iOS / Android)'
      : hasWeb
      ? 'Web (Responsive)'
      : 'Web / Responsive';

  const fallbackPlan: PageSpecPlan[] = [
    {
      id: 'main-screen',
      filename: '01-main-screen.md',
      title: 'Màn hình chính theo yêu cầu',
      platform: singlePlatform,
      route: '/',
      purpose: `Đặc tả giao diện chính đáp ứng yêu cầu: "${userPrompt.trim()}"`,
      keyElements: [
        'Header & Tiêu đề chính',
        'Khu vực nhập liệu / Tương tác trung tâm',
        'Nhóm nút hành động chính & phụ',
      ],
    },
  ];

  return normalizePagePlans(fallbackPlan, fallbackPlan);
}

export function validateSpecFileAgainstRules(
  file: SpecFile,
  expectedPlan: PageSpecPlan
): string[] {
  const violations: string[] = [];
  const content = file.content.trim();

  if (file.filename !== expectedPlan.filename || !file.filename.endsWith('.md')) {
    violations.push(
      `[ORCH-R2] Tên file "${file.filename}" không khớp với kế hoạch "${expectedPlan.filename}".`
    );
  }

  if (!content) {
    violations.push(`[DES-R1] File "${file.filename}" đang rỗng nội dung.`);
    return violations;
  }

  if (!/^#\s+.+/m.test(content)) {
    violations.push(`[DES-R1] File "${file.filename}" thiếu tiêu đề chính cấp 1 (# <Tên trang>).`);
  }

  const forbiddenCodePattern =
    /(```(?:html|jsx|tsx|css)|<div[\s>]|<button[\s>]|export\s+default\s+function)/i;
  if (forbiddenCodePattern.test(content)) {
    violations.push(
      `[DES-R3] File "${file.filename}" vi phạm quy tắc: chứa code HTML/React/CSS thay vì đặc tả Markdown thuần.`
    );
  }

  if (!/#[0-9A-Fa-f]{6}\b/.test(content)) {
    violations.push(
      `[DES-R4] File "${file.filename}" thiếu mã màu Hex 6 ký tự (#RRGGBB) cụ thể.`
    );
  }

  const hasQaHeading =
    /##\s*(?:\d+\.\s*)?(?:TRẠNG THÁI KIỂM THỬ UX|QA CHECKLIST)/i.test(content);
  const hasLoading = /loading/i.test(content);
  const hasError = /error|lỗi/i.test(content);
  const hasEmpty = /empty|trống/i.test(content);

  if (!hasQaHeading || !hasLoading || !hasError || !hasEmpty) {
    violations.push(
      `[QA-R1] File "${file.filename}" thiếu mục QA Checklist hoặc thiếu trạng thái Loading / Error / Empty.`
    );
  }

  return violations;
}
