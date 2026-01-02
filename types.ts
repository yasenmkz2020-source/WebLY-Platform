
export type PageType = 'landing' | 'checkout' | 'upsell' | 'thankyou';

export interface FunnelStyle {
  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;
  paddingY?: 'sm' | 'md' | 'lg' | 'xl' | string;
  paddingX?: string;
  textAlign?: 'left' | 'center' | 'right';
  backgroundImage?: string;
  border?: string;
  borderRadius?: string;
  shadow?: string;
  fontSize?: string;
  fontWeight?: string | number;
  width?: string;
  height?: string;
  margin?: string;
  display?: string;
  opacity?: number;
  [key: string]: any;
}

export interface FunnelAnimation {
  type: 'fade' | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'zoom' | 'bounce' | 'none';
  duration?: number;
  delay?: number;
}

export type FunnelBlockType =
  // Basic
  | 'text' | 'headline' | 'paragraph' | 'subheadline' | 'list' | 'image' | 'button' | 'video' | 'divider' | 'spacer' | 'icon'
  // Layout
  | 'section' | 'container' | 'row' | 'row-1' | 'row-2' | 'row-3'
  // Design
  | 'accordion' | 'tabs' | 'pricing-table' | 'testimonial' | 'quote' | 'guarantee' | 'feature-block'
  // Interactive
  | 'countdown' | 'progress-bar' | 'map'
  // Media/Embed
  | 'pdf' | 'html-embed' | 'background-video' | 'audio' | 'file'
  // Forms & Funnel
  | 'input' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'datepicker'
  | 'multi-step-form' | 'popup-optin' | 'popup-exit' | 'order-bump' | 'upsell-block' | 'payment-form' | 'order-summary' | 'nested_group' | 'form' | 'funnel-form' | 'form-container';

export interface FunnelBlock {
  id: string;
  type: FunnelBlockType;
  /**
   * Content can now be recursive:
   * - Array: For generic containers like Sections.
   * - Object: For multi-column Rows ({ col1: [...] }) OR Leaf Element data ({ text: '...' }).
   * - String: Legacy or simple text.
   */
  content:
  | string
  | FunnelBlock[]
  | {
    // Leaf Properties (Merged for autocomplete convenience)
    text?: string;
    url?: string;
    alt?: string;
    width?: string;
    height?: string;
    align?: 'left' | 'center' | 'right';

    // Icons & Media
    icon?: string;
    fileUrl?: string; // For PDF/Audio
    videoId?: string;
    videoType?: 'youtube' | 'vimeo' | 'custom' | 'auto' | 'html5';
    code?: string; // For HTML Embed
    mapAddress?: string;

    // Complex Components
    questions?: Array<{ q: string; a: string; isOpen?: boolean }>; // Accordion
    tabs?: Array<{ label: string; content: string; active?: boolean }>; // Tabs (simple text content for now)
    pricing?: { title: string; price: string; currency: string; features: string[]; buttonText: string; isPopular?: boolean };
    testimonial?: { name: string; role: string; quote: string; avatar?: string; rating?: number };
    deadline?: string; // Countdown timestamp

    // Forms
    placeholder?: string;
    inputType?: string;
    label?: string;
    required?: boolean;
    options?: string[]; // For select/radio
    bumpOffer?: { product: string; price: number; description: string; isChecked?: boolean };

    // Recursive Columns (e.g. col1, col2) or generic props
    [key: string]: any;
  };
  style?: Partial<FunnelStyle>;
  action?: {
    [key: string]: any;
  };
  animation?: FunnelAnimation;
  rows?: FunnelRow[]; // For nested_group
}

export interface FunnelColumn {
  id: string;
  style?: FunnelStyle;
  blocks: FunnelBlock[];
}

export interface FunnelRow {
  id: string;
  type: 'row';
  style?: FunnelStyle;
  columns: FunnelColumn[];
}

export interface FunnelSection {
  id: string;
  type: 'section' | 'hero' | 'features' | 'testimonials' | 'faq' | 'cta' | 'checkout_form' | 'upsell_offer' | 'order_summary' | 'comparison' | 'product_showcase' | 'generic' | 'header' | 'footer' | 'video_sales_letter' | 'product_hero' | 'product_visualizer' | 'booking_calendar' | 'urgency_timer' | 'sneak_peek' | 'video_testimonials';

  // New: Design & Layout Properties
  style: FunnelStyle;
  animation?: FunnelAnimation;

  rows?: FunnelRow[]; // Nested Layout System
  blocks?: FunnelBlock[]; // Legacy support (optional)

  content: {
    headline?: string;
    subheadline?: string;
    body?: string;
    buttonText?: string;
    items?: Array<{ title: string; description: string; icon?: string }>; // For features/FAQ
    price?: number;
    discountPrice?: number;
    currency?: string;
    imageUrl?: string;
    images?: string[]; // For galleries/sliders
    guaranteeText?: string;
    bumpOfferPrice?: number;
    bumpOfferLabel?: string;
    specs?: Array<{ label: string; value: string }>; // For tech specs
    backgroundVideo?: string; // URL
    [key: string]: any;
  };
}

export interface FunnelPage {
  id: string;
  type: PageType;
  name: string;
  sections: FunnelSection[];
}

export type FunnelTemplate = 'business' | 'fashion' | 'tech' | 'custom';

export interface FunnelData {
  id: string;
  name: string;
  brandColor: string;
  template: FunnelTemplate;
  productName: string;
  productDescription: string;
  targetAudience?: string;
  tone?: string;
  price: number;
  type?: 'lead' | 'sale';
  headline?: string;
  pages: FunnelPage[];
  createdAt: string;
  isArchived?: boolean;
}

export interface AnalyticsData {
  views: number;
  conversions: number;
  revenue: number;
  history: Array<{ name: string; views: number; conversions: number }>;
}

export interface SavedBlock {
  id: string;
  name: string;
  type: 'block' | 'section';
  data: FunnelBlock | FunnelSection;
  thumbnail?: string;
  createdAt: string;
}

export interface FunnelVersion {
  id: string;
  funnelId: string;
  timestamp: string;
  user: string; // User Name or Email
  action: 'save' | 'publish' | 'restore';
  snapshot: FunnelData;
}
