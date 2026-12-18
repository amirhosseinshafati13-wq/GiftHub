import bcrypt from 'bcryptjs'
import pg from 'pg'

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

const CATEGORIES = [
  {
    slug: 'marble-stone',
    name: 'سنگ مرمریت',
    description: 'مرمریت‌های یکدست با زمینه‌های کرم، خاکستری و ابری؛ انتخابی مطمئن برای کف و دیوار.',
    image: '/images/marble-grey.jpg',
  },
  {
    slug: 'marble',
    name: 'سنگ مرمر',
    description: 'مرمرهای کلاسیک با رگه‌های چشمگیر برای فضاهای شاخص و لابی‌های لوکس.',
    image: '/images/marble-white.jpg',
  },
  {
    slug: 'travertine',
    name: 'سنگ تراورتن',
    description: 'تراورتن‌های گرم و طبیعی با بافت ماندگار برای نما، محوطه و فضاهای بیرونی.',
    image: '/images/travertine-beige.jpg',
  },
  {
    slug: 'granite',
    name: 'سنگ گرانیت',
    description: 'گرانیت‌های سخت و مقاوم با دوام بالا برای صفحات کانتر و فضاهای پرتردد.',
    image: '/images/granite-dark.jpg',
  },
  {
    slug: 'china-stone',
    name: 'سنگ چینی',
    description: 'چینی‌های روشن با زمینه سفید و رگه‌های ملایم؛ روشنایی و وسعت در فضا.',
    image: '/images/marble-white.jpg',
  },
  {
    slug: 'limestone',
    name: 'سنگ لایم‌استون',
    description: 'لایم‌استون‌های کرم با بافت مات و آرام برای طراحی داخلی مینیمال.',
    image: '/images/limestone-cream.jpg',
  },
  {
    slug: 'slab',
    name: 'سنگ اسلب',
    description: 'اسلب‌های بزرگ با رگه‌های طلایی برای دیوارهای شاخص و کانترهای یکپارچه.',
    image: '/images/marble-black.jpg',
  },
  {
    slug: 'building-stone',
    name: 'سنگ ساختمانی',
    description: 'سنگ‌های ساختمانی استاندارد برای نما، محوطه و پروژه‌های بزرگ.',
    image: '/images/project-facade.jpg',
  },
]

const PRODUCTS = [
  {
    code: 'MS-1001', name: 'مرمریت کرم پرسیان', category: 'marble-stone', stoneType: 'مرمریت', color: 'کرم',
    price: 1250000, dimensions: '۳۰۵ × ۳۰۵ سانتی‌متر', thickness: '۳ سانتی‌متر', finish: 'ساب',
    application: 'کف، دیوار', stockStatus: 'in_stock', stockQuantity: 480, featured: true,
    shortDescription: 'مرمریت کرم یکدست با زمینه گرم و رگه‌های محو؛ مناسب فضاهای مسکونی و تجاری.',
    description: 'مرمریت کرم پرسیان با بافتی یکدست و زمینه‌ای گرم، یکی از پرطرفدارترین انتخاب‌ها برای کف‌پوش و دیوارپوش پروژه‌های مسکونی و تجاری است. جذب آب پایین و مقاومت سایشی مناسب، این سنگ را برای فضاهای پرتردد نیز مناسب می‌کند.',
    specs: [['جذب آب', 'کمتر از ۰٫۳٪'], ['مقاومت فشاری', '۱۲۰ مگاپاسکال'], ['قابلیت ساب', 'دارد'], ['مناسب برای', 'کف، دیوار، پله']],
    images: ['/images/marble-grey.jpg', '/images/travertine-beige.jpg', '/images/project-interior.jpg'],
  },
  {
    code: 'MS-1002', name: 'مرمریت ابری نقره‌ای', category: 'marble-stone', stoneType: 'مرمریت', color: 'خاکستری',
    price: 1480000, dimensions: '۳۰۵ × ۳۰۵ سانتی‌متر', thickness: '۳ سانتی‌متر', finish: 'ساب',
    application: 'کف، لابی', stockStatus: 'in_stock', stockQuantity: 260, featured: true,
    shortDescription: 'زمینه خاکستری با ابری نقره‌ای؛ ترکیبی مدرن برای لابی و فضاهای بزرگ.',
    description: 'مرمریت ابری نقره‌ای با رگه‌های نقره‌ای روی زمینه خاکستری، عمق و حرکت بصری خاصی به کف و دیوار می‌دهد. این سنگ در فضاهای بزرگ و لابی‌ها جلوه‌ای مدرن و در عین حال آرام ایجاد می‌کند.',
    specs: [['جذب آب', 'کمتر از ۰٫۴٪'], ['مقاومت فشاری', '۱۱۵ مگاپاسکال'], ['قابلیت ساب', 'دارد'], ['مناسب برای', 'کف، لابی، دیوار']],
    images: ['/images/marble-grey.jpg', '/images/marble-white.jpg'],
  },
  {
    code: 'MS-1003', name: 'مرمریت دهبید', category: 'marble-stone', stoneType: 'مرمریت', color: 'کرم',
    price: 980000, dimensions: '۴۰ × ۴۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'ساب',
    application: 'کف', stockStatus: 'low_stock', stockQuantity: 40, featured: false,
    shortDescription: 'انتخاب اقتصادی و باکیفیت برای کف‌پوش پروژه‌های مسکونی.',
    description: 'مرمریت دهبید با روشنایی ملایم و یکدستی بالا، گزینه‌ای اقتصادی و در عین حال باکیفیت برای کف‌پوش واحدهای مسکونی است.',
    specs: [['جذب آب', 'کمتر از ۰٫۵٪'], ['مقاومت فشاری', '۱۰۵ مگاپاسکال'], ['قابلیت ساب', 'دارد']],
    images: ['/images/travertine-beige.jpg', '/images/limestone-cream.jpg'],
  },
  {
    code: 'MR-2001', name: 'مرمر کالاکتا گلد', category: 'marble', stoneType: 'مرمر', color: 'سفید',
    price: 3850000, dimensions: 'اسلب ۲۶۰ × ۱۶۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'پولیش',
    application: 'دیوار، کانتر', stockStatus: 'in_stock', stockQuantity: 65, featured: true,
    shortDescription: 'رگه‌های طلایی روی زمینه سفید برفی؛ نماد شکوه در طراحی داخلی.',
    description: 'کالاکتا گلد با رگه‌های طلایی و خاکستری روی زمینه سفید، از شاخص‌ترین مرمرهای جهان است. هر اسلب، الگویی یکتا دارد و برای دیوار شاخص، کانتر و میز ایجاد تمرکز بصری می‌کند.',
    specs: [['جذب آب', 'کمتر از ۰٫۲٪'], ['مقاومت فشاری', '۱۳۰ مگاپاسکال'], ['فرآوری', 'پولیش'], ['نوع برش', 'اسلب']],
    images: ['/images/marble-white.jpg', '/images/project-lobby.jpg', '/images/showroom.jpg'],
  },
  {
    code: 'MR-2002', name: 'مرمر استاتواریو', category: 'marble', stoneType: 'مرمر', color: 'سفید',
    price: 3200000, dimensions: 'اسلب ۲۶۰ × ۱۶۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'پولیش',
    application: 'دیوار، کف', stockStatus: 'in_stock', stockQuantity: 90, featured: false,
    shortDescription: 'سفیدی خلوص‌بخش استاتواریو با رگه‌های ملایم خاکستری.',
    description: 'مرمر استاتواریو با زمینه سفید و رگه‌های خاکستری ملایم، حس روشنایی و خلوص را به فضا می‌آورد؛ مناسب برای دیوارهای داخلی، حمام و فضاهای نمایشگاهی.',
    specs: [['جذب آب', 'کمتر از ۰٫۲٪'], ['مقاومت فشاری', '۱۲۵ مگاپاسکال'], ['فرآوری', 'پولیش']],
    images: ['/images/marble-white.jpg', '/images/project-interior.jpg'],
  },
  {
    code: 'MR-2003', name: 'مرمر مشکی طلایی', category: 'marble', stoneType: 'مرمر', color: 'مشکی',
    price: 4200000, dimensions: 'اسلب ۲۶۰ × ۱۶۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'پولیش',
    application: 'لابی، کانتر', stockStatus: 'on_order', stockQuantity: 0, featured: true,
    shortDescription: 'مشکی عمیق با رگه‌های طلایی؛ کنتراستی درخشان برای فضاهای لوکس.',
    description: 'مرمر مشکی طلایی با زمینه‌ای عمیق و رگه‌های طلایی درخشان، برای دیوار شاخص لابی و کانتر انتخاب می‌شود. این سنگ معمولاً بر اساس سفارش و با انتخاب اسلب توسط مشتری تأمین می‌شود.',
    specs: [['جذب آب', 'کمتر از ۰٫۳٪'], ['مقاومت فشاری', '۱۱۰ مگاپاسکال'], ['نوع تأمین', 'سفارشی'], ['فرآوری', 'پولیش']],
    images: ['/images/marble-black.jpg', '/images/project-lobby.jpg'],
  },
  {
    code: 'TR-3001', name: 'تراورتن رگه‌دار کرم', category: 'travertine', stoneType: 'تراورتن', color: 'کرم',
    price: 890000, dimensions: '۴۰ × ۴۰ سانتی‌متر', thickness: '۳ سانتی‌متر', finish: 'آنتیک',
    application: 'نما، محوطه', stockStatus: 'in_stock', stockQuantity: 1200, featured: true,
    shortDescription: 'تراورتن با بافت طبیعی و رنگ گرم؛ انتخابی همیشگی برای نما.',
    description: 'تراورتن رگه‌دار کرم با بافت طبیعی و تخلخل کنترل‌شده، برای نمای ساختمان و محوطه‌سازی ایده‌آل است. مقاومت در برابر شرایط جوی و رنگ گرم آن، نمای ساختمان را در گذر زمان زیباتر می‌کند.',
    specs: [['جذب آب', 'کمتر از ۱٪'], ['مقاومت فشاری', '۹۵ مگاپاسکال'], ['فرآوری', 'آنتیک'], ['مناسب برای', 'نما، محوطه']],
    images: ['/images/travertine-beige.jpg', '/images/project-facade.jpg'],
  },
  {
    code: 'TR-3002', name: 'تراورتن وین', category: 'travertine', stoneType: 'تراورتن', color: 'بژ',
    price: 1120000, dimensions: '۶۰ × ۳۰ سانتی‌متر', thickness: '۳ سانتی‌متر', finish: 'ساب',
    application: 'نما', stockStatus: 'in_stock', stockQuantity: 640, featured: false,
    shortDescription: 'تراورتن بژ با خطوط افقی منظم و سطح ساب‌خورده.',
    description: 'تراورتن وین با رگه‌های افقی منظم، نمای ساختمان را به‌صورت یکپارچه و مدرن جلوه می‌دهد. سطح ساب‌خورده آن گرد و غبار کمتری نگه می‌دارد.',
    specs: [['جذب آب', 'کمتر از ۰٫۹٪'], ['مقاومت فشاری', '۹۰ مگاپاسکال'], ['فرآوری', 'ساب']],
    images: ['/images/travertine-beige.jpg', '/images/limestone-cream.jpg'],
  },
  {
    code: 'GR-4001', name: 'گرانیت مشکی آفریقایی', category: 'granite', stoneType: 'گرانیت', color: 'مشکی',
    price: 1650000, dimensions: '۶۰ × ۶۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'پولیش',
    application: 'کانتر، کف', stockStatus: 'in_stock', stockQuantity: 320, featured: false,
    shortDescription: 'گرانیت مشکی با دوام بالا؛ مناسب کانتر و فضاهای پرتردد.',
    description: 'گرانیت مشکی آفریقایی با دانسیته بالا و مقاومت سایشی چشمگیر، برای صفحه کانتر آشپزخانه، میز و فضاهای پرتردد انتخاب می‌شود.',
    specs: [['جذب آب', 'کمتر از ۰٫۱٪'], ['مقاومت فشاری', '۲۲۰ مگاپاسکال'], ['مقاومت سایش', 'بالا']],
    images: ['/images/granite-dark.jpg', '/images/marble-black.jpg'],
  },
  {
    code: 'GR-4002', name: 'گرانیت خاکستری نروژی', category: 'granite', stoneType: 'گرانیت', color: 'خاکستری',
    price: 1380000, dimensions: '۶۰ × ۶۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'پولیش',
    application: 'کف', stockStatus: 'in_stock', stockQuantity: 280, featured: false,
    shortDescription: 'گرانیت خاکستری با دانه‌بندی ریز و ظاهری آرام.',
    description: 'گرانیت خاکستری نروژی با دانه‌بندی ریز و یکدست، کف‌پوش مقاوم و آرامی برای فضاهای تجاری و مسکونی پرتردد ایجاد می‌کند.',
    specs: [['جذب آب', 'کمتر از ۰٫۱٪'], ['مقاومت فشاری', '۲۰۰ مگاپاسکال'], ['مقاومت سایش', 'بالا']],
    images: ['/images/granite-dark.jpg', '/images/marble-grey.jpg'],
  },
  {
    code: 'CH-5001', name: 'چینی سفید کریستال', category: 'china-stone', stoneType: 'چینی', color: 'سفید',
    price: 1180000, dimensions: '۸۰ × ۸۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'پولیش',
    application: 'کف، دیوار', stockStatus: 'in_stock', stockQuantity: 520, featured: false,
    shortDescription: 'چینی سفید با رگه‌های کریستالی و درخشش بالا.',
    description: 'سنگ چینی سفید کریستال با زمینه روشن و رگه‌های کریستالی، فضا را بزرگ‌تر و روشن‌تر نشان می‌دهد و برای کف و دیوار داخلی مناسب است.',
    specs: [['جذب آب', 'کمتر از ۰٫۳٪'], ['مقاومت فشاری', '۱۳۵ مگاپاسکال'], ['فرآوری', 'پولیش']],
    images: ['/images/marble-white.jpg', '/images/project-interior.jpg'],
  },
  {
    code: 'CH-5002', name: 'چینی گلد', category: 'china-stone', stoneType: 'چینی', color: 'کرم',
    price: 1320000, dimensions: '۸۰ × ۸۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'پولیش',
    application: 'کف', stockStatus: 'out_of_stock', stockQuantity: 0, featured: false,
    shortDescription: 'چینی کرم با رگه‌های طلایی ملایم.',
    description: 'چینی گلد با زمینه کرم و رگه‌های طلایی ملایم، گرمای رنگ را با روشنایی سنگ ترکیب می‌کند. موجودی این محصول به‌صورت دوره‌ای تأمین می‌شود.',
    specs: [['جذب آب', 'کمتر از ۰٫۳٪'], ['مقاومت فشاری', '۱۳۰ مگاپاسکال'], ['فرآوری', 'پولیش']],
    images: ['/images/limestone-cream.jpg', '/images/travertine-beige.jpg'],
  },
  {
    code: 'LM-6001', name: 'لایم‌استون کرم', category: 'limestone', stoneType: 'لایم‌استون', color: 'کرم',
    price: 1050000, dimensions: '۶۰ × ۳۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'مات',
    application: 'دیوار', stockStatus: 'in_stock', stockQuantity: 410, featured: true,
    shortDescription: 'لایم‌استون با سطح مات و بافت آرام؛ مناسب دیوارهای مینیمال.',
    description: 'لایم‌استون کرم با سطح مات و بافت یکنواخت، برای دیوارپوش فضاهای مینیمال و آرام انتخاب می‌شود. رنگ آن در نور طبیعی گرم و در نور مصنوعی خنثی دیده می‌شود.',
    specs: [['جذب آب', 'کمتر از ۲٪'], ['مقاومت فشاری', '۸۵ مگاپاسکال'], ['فرآوری', 'مات']],
    images: ['/images/limestone-cream.jpg', '/images/travertine-beige.jpg'],
  },
  {
    code: 'LM-6002', name: 'لایم‌استون بژ', category: 'limestone', stoneType: 'لایم‌استون', color: 'بژ',
    price: 1150000, dimensions: '۶۰ × ۶۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'مات',
    application: 'کف، دیوار', stockStatus: 'low_stock', stockQuantity: 55, featured: false,
    shortDescription: 'لایم‌استون بژ با بافت فسیلی ظریف.',
    description: 'لایم‌استون بژ با بافت فسیلی ظریف و رنگ گرم، کف و دیوار را به‌صورت یکپارچه پوشش می‌دهد و حس طبیعی فضا را تقویت می‌کند.',
    specs: [['جذب آب', 'کمتر از ۲٪'], ['مقاومت فشاری', '۸۰ مگاپاسکال'], ['فرآوری', 'مات']],
    images: ['/images/limestone-cream.jpg', '/images/project-interior.jpg'],
  },
  {
    code: 'SL-7001', name: 'اسلب اونیکس سبز', category: 'slab', stoneType: 'اونیکس', color: 'سبز',
    price: 4800000, dimensions: 'اسلب ۲۸۰ × ۱۶۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'پولیش',
    application: 'دیوار، کانتر', stockStatus: 'in_stock', stockQuantity: 22, featured: true,
    shortDescription: 'اونیکس سبز با رگه‌های کهربایی؛ درخشان و یکتا.',
    description: 'اونیکس سبز با رگه‌های کهربایی و قابلیت نورپردازی از پشت، یکی از خاص‌ترین سنگ‌های مجموعه است. هر اسلب الگویی منحصربه‌فرد دارد و برای دیوار شاخص و کانتر انتخاب می‌شود.',
    specs: [['جذب آب', 'کمتر از ۰٫۲٪'], ['قابلیت عبور نور', 'دارد'], ['نوع برش', 'اسلب'], ['فرآوری', 'پولیش']],
    images: ['/images/onyx-green.jpg', '/images/project-lobby.jpg'],
  },
  {
    code: 'SL-7002', name: 'اسلب مشکی طلایی', category: 'slab', stoneType: 'مرمر', color: 'مشکی',
    price: 4500000, dimensions: 'اسلب ۲۶۰ × ۱۶۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'پولیش',
    application: 'لابی، دیوار', stockStatus: 'in_stock', stockQuantity: 18, featured: false,
    shortDescription: 'اسلب بزرگ مشکی با رگه‌های طلایی برای دیوار شاخص.',
    description: 'اسلب مشکی طلایی با ابعاد بزرگ، امکان اجرای دیوارهای یکپارچه و بدون درز را فراهم می‌کند؛ مناسب لابی هتل، فروشگاه‌های لوکس و ورودی ساختمان.',
    specs: [['جذب آب', 'کمتر از ۰٫۳٪'], ['نوع برش', 'اسلب'], ['فرآوری', 'پولیش']],
    images: ['/images/marble-black.jpg', '/images/project-lobby.jpg'],
  },
  {
    code: 'BD-8001', name: 'سنگ ساختمانی تراورتن', category: 'building-stone', stoneType: 'تراورتن', color: 'کرم',
    price: 620000, dimensions: '۴۰ × ۲۰ سانتی‌متر', thickness: '۲ سانتی‌متر', finish: 'آنتیک',
    application: 'نما، محوطه', stockStatus: 'in_stock', stockQuantity: 2400, featured: false,
    shortDescription: 'سنگ ساختمانی اقتصادی برای نمای ساختمان و محوطه.',
    description: 'تراورتن ساختمانی با فرآوری استاندارد و قیمت مناسب، برای نمای ساختمان‌های مسکونی و محوطه‌سازی پروژه‌های بزرگ عرضه می‌شود.',
    specs: [['جذب آب', 'کمتر از ۱٫۲٪'], ['مقاومت فشاری', '۸۵ مگاپاسکال'], ['کاربرد', 'نما، محوطه']],
    images: ['/images/project-facade.jpg', '/images/travertine-beige.jpg'],
  },
  {
    code: 'BD-8002', name: 'سنگ ساختمانی گرانیت', category: 'building-stone', stoneType: 'گرانیت', color: 'خاکستری',
    price: 740000, dimensions: '۴۰ × ۴۰ سانتی‌متر', thickness: '۳ سانتی‌متر', finish: 'شیاردار',
    application: 'محوطه، کف', stockStatus: 'in_stock', stockQuantity: 1600, featured: false,
    shortDescription: 'گرانیت شیاردار با اصطکاک بالا برای محوطه و مسیر.',
    description: 'گرانیت ساختمانی با سطح شیاردار، اصطکاک بالایی برای محوطه، رمپ و مسیرهای بیرونی ایجاد می‌کند و در برابر یخ‌زدگی مقاوم است.',
    specs: [['جذب آب', 'کمتر از ۰٫۲٪'], ['مقاومت سایش', 'بالا'], ['کاربرد', 'محوطه، کف بیرونی']],
    images: ['/images/granite-dark.jpg', '/images/project-facade.jpg'],
  },
]

const PROJECTS = [
  {
    title: 'طراحی لابی‌های لوکس',
    subtitle: 'هتل پنج ستاره، تهران',
    image: '/images/project-lobby.jpg',
    description: 'دیوار شاخص لابی با اسلب‌های بوک‌مچ مرمر سفید و جزئیات برنجی؛ ترکیبی از سنگ طبیعی و نورپردازی معماری.',
  },
  {
    title: 'نمای ساختمان‌های مدرن',
    subtitle: 'برج اداری، سعادت‌آباد',
    image: '/images/project-facade.jpg',
    description: 'نمای یکپارچه تراورتن با پنل‌های بزرگ و درزبندی دقیق، در هماهنگی کامل با هندسه ساده ساختمان.',
  },
  {
    title: 'طراحی داخلی با سنگ مرمر',
    subtitle: 'واحد مسکونی لوکس',
    image: '/images/project-interior.jpg',
    description: 'کف مرمر یکپارچه همراه با دیوار شاخص مشکی؛ فضایی آرام با کنتراست کنترل‌شده و متریال اصیل.',
  },
  {
    title: 'فضاهای تجاری لوکس',
    subtitle: 'شوروم برند بین‌المللی',
    image: '/images/showroom.jpg',
    description: 'نمایشگاه سنگ با چیدمان اسلب‌های منتخب، نورپردازی جهت‌دار و کف بتنی صیقلی.',
  },
  {
    title: 'پروژه‌های مسکونی خاص',
    subtitle: 'ویلای شمال',
    image: '/images/marble-white.jpg',
    description: 'ترکیب مرمر سفید و چوب گرم در فضای نشیمن، با انتخاب اسلب‌های هم‌رگه برای پیوستگی بصری.',
  },
]

const TESTIMONIALS = [
  {
    name: 'مهندس سارا رضایی',
    content: 'کیفیت اسلب‌ها دقیقاً مطابق نمونه‌ای بود که انتخاب کردیم. هماهنگی ارسال و بسته‌بندی هم بی‌نقص انجام شد.',
    rating: 5,
  },
  {
    name: 'آرش محمدی',
    content: 'مشاوره تخصصی تیم امیران استون باعث شد انتخاب درستی برای نمای ساختمان داشته باشیم. قیمت‌ها هم شفاف بود.',
    rating: 5,
  },
  {
    name: 'دفتر معماری نوین‌فرم',
    content: 'برای سه پروژه متوالی از سنگ‌های این مجموعه استفاده کردیم؛ یکدستی رنگ و رگه در بین اسلب‌ها واقعاً ارزشمند است.',
    rating: 4,
  },
  {
    name: 'مریم کاظمی',
    content: 'از انتخاب تا اجرا همراهی کردند. دیوار شاخص پذیرایی با مرمر مشکی طلایی فوق‌العاده شد.',
    rating: 5,
  },
]

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@amiranstone.com').toLowerCase()
  const adminPhone = (process.env.ADMIN_PHONE || '09120000000').replace(/\D/g, '')
  const adminPassword = process.env.ADMIN_PASSWORD || 'Amiran@1404'
  const adminName = process.env.ADMIN_NAME || 'مدیر امیران استون'
  const passwordHash = await bcrypt.hash(adminPassword, 10)

  await pool.query(
    `insert into users (name, phone, email, password_hash, role)
     values ($1, $2, $3, $4, 'admin')
     on conflict (phone) do update
       set role = 'admin', name = excluded.name, email = excluded.email,
           password_hash = excluded.password_hash`,
    [adminName, adminPhone, adminEmail, passwordHash],
  )

  const { rows: existingCategories } = await pool.query('select count(*)::int as n from categories')
  if (existingCategories[0].n === 0) {
    for (const [index, category] of CATEGORIES.entries()) {
      await pool.query(
        `insert into categories (slug, name, description, image_url, sort_order)
         values ($1, $2, $3, $4, $5)`,
        [category.slug, category.name, category.description, category.image, index],
      )
    }
    console.log(`[seed] inserted ${CATEGORIES.length} categories`)
  }

  const { rows: existingProducts } = await pool.query('select count(*)::int as n from products')
  if (existingProducts[0].n === 0) {
    const { rows: categoryRows } = await pool.query('select id, slug from categories')
    const categoryIds = new Map(categoryRows.map((row) => [row.slug, row.id]))

    for (const [index, product] of PRODUCTS.entries()) {
      const slug = product.code.toLowerCase()
      const { rows } = await pool.query(
        `insert into products (slug, code, name, category_id, stone_type, color, price, dimensions,
             thickness, finish, application, stock_status, stock_quantity, short_description,
             description, specifications, is_featured, is_published, views, created_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::jsonb,$17,true,$18, now() - ($19 || ' days')::interval)
         returning id`,
        [
          slug, product.code, product.name, categoryIds.get(product.category) ?? null,
          product.stoneType, product.color, product.price, product.dimensions, product.thickness,
          product.finish, product.application, product.stockStatus, product.stockQuantity,
          product.shortDescription, product.description,
          JSON.stringify(product.specs.map(([label, value]) => ({ label, value }))),
          product.featured, 40 + Math.floor(Math.random() * 400), index * 2,
        ],
      )
      for (const [order, url] of product.images.entries()) {
        await pool.query(
          'insert into product_images (product_id, url, sort_order) values ($1, $2, $3)',
          [rows[0].id, url, order],
        )
      }
    }
    console.log(`[seed] inserted ${PRODUCTS.length} products`)
  }

  const { rows: existingProjects } = await pool.query('select count(*)::int as n from projects')
  if (existingProjects[0].n === 0) {
    for (const [index, project] of PROJECTS.entries()) {
      await pool.query(
        `insert into projects (title, subtitle, image_url, description, sort_order)
         values ($1, $2, $3, $4, $5)`,
        [project.title, project.subtitle, project.image, project.description, index],
      )
    }
    console.log(`[seed] inserted ${PROJECTS.length} projects`)
  }

  const { rows: existingTestimonials } = await pool.query('select count(*)::int as n from testimonials')
  if (existingTestimonials[0].n === 0) {
    for (const [index, item] of TESTIMONIALS.entries()) {
      await pool.query(
        `insert into testimonials (customer_name, rating, content, sort_order)
         values ($1, $2, $3, $4)`,
        [item.name, item.rating, item.content, index],
      )
    }
    console.log(`[seed] inserted ${TESTIMONIALS.length} testimonials`)
  }

  await pool.query(
    `insert into settings (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing`,
  )

  await pool.end()
  console.log('[seed] ready')
}

main().catch((error) => {
  console.error('[seed] failed', error)
  process.exit(1)
})
