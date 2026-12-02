# LUNA BOT — واجهة Vercel

نفس واجهة lunabot.hidenplay.net، لكن تعمل على Vercel، وتتصل بالبوت عبر قناة مشفّرة. الواجهة مقسّمة إلى ملفات صغيرة (انظر «بنية الواجهة»).

```
المتصفح ──HTTPS──▶ Vercel (/api/...) ──مغلّف AES-256-GCM──▶ البوت (/api/sub/...)
```

## بنية الواجهة
```
public/
  index.html          الهيكل: الرأس + الشعار + نموذج التنصيب (أول ما يظهر)
  views/              كل عرض في ملف HTML مستقل
    dashboard.html    لوحة الحالة المباشرة
    steps.html        طريقة التنصيب
    demo.html         شاهد كيف يعمل (محاكاة الهاتف/الفيديو)
    features.html     لماذا LUNA BOT
    developer.html    المطوّر + الأسئلة الشائعة
    hub.html          مركز الأدوات
    about.html        نبذة + التذييل
  css/                أنماط مرتّبة بنفس ترتيب التطبيق (الترتيب مهم)
    responsive.css    نظام التخطيط حسب المقاس والجهاز
    performance.css   تخفيف الحمل (إيقاف الحركة خارج الشاشة وحسب قوة الجهاز)
  js/
    device.js         يكتشف الجهاز ويضبط خصائص data-* على <html>
    loader.js         يجلب ملفات views ثم يشغّل السكربتات بالترتيب
    perf.js           يوقف الحركات التي خارج الشاشة
```
خصائص `<html>` التي يضبطها `device.js` ويعتمد عليها `responsive.css`:
- `data-device`: phone / tablet / desktop
- `data-size`: xxs (<340) / xs / sm / md / lg / xl / xxl (≥1800)
- `data-orient`: portrait / landscape، و`data-short=yes` للشاشات القصيرة (هاتف أفقي)
- `data-input`: touch / mouse
- `data-tier`: low / mid / high حسب الذاكرة والمعالج وتوفير البيانات وسرعة الشبكة؛ ويحدد جودة الحركة الابتدائية (eco / bal / high).
لإضافة عرض جديد: أنشئ ملف HTML في `views/` وأضف اسمه في `VIEWS` داخل `js/loader.js`، وضع مكانه `<div data-view="الاسم" style="display:contents"></div>` في `index.html`.

## الرفع
1. أنشئ مفتاحًا جديدًا: `npm run gen-key`، وضعه كـ `LUNA_API_KEY` في Vercel (Environment Variables) وعلى البوت. **لا يوجد مفتاح مدمج**: بدونه يرفض النظام الطلبات (`/api/status` يرد `online:false` و`reason:config`).
2. اضبط `LUNA_BOT_URL` (https فقط) و`LUNA_ALLOWED_HOSTS` بنطاقك المخصص. انظر `.env.example` لكل المتغيرات.
3. أنشئ قاعدة Upstash Redis من Vercel Marketplace (Storage) لتحصل على `KV_REST_API_URL` و`KV_REST_API_TOKEN` تلقائيًا.
4. نفّذ `npm run predeploy` (فحص الاعتماديات + الاختبار الذاتي) ثم ارفع المشروع (GitHub ثم Import، أو `vercel --prod`).
5. المفتاح القديم المدمج سابقًا في الكود صار مرفوضًا عمدًا (مكشوف)؛ لا تعد استعماله.

## الحماية
- التشفير: AES-256-GCM مع مفاتيح مستقلة لكل غرض (طلب، رد، كوكي، CSRF) عبر HKDF، وIV عشوائي 12 بايت لا يتكرر، وnonce فريد لكل طلب يُحجز في المخزن المشترك. TLS 1.2 فما فوق وhttps إلزامي نحو البوت.
- تدوير المفاتيح: `LUNA_KEY_ID` للمفتاح الفعّال و`LUNA_API_KEY_PREV` + `LUNA_KEY_ID_PREV` للمفتاح السابق المقبول أثناء الانتقال.
- الجلسة: كوكي `__Host-luna_sid` مشفّر (`HttpOnly; Secure; SameSite=Strict`)، مدته `LUNA_SESSION_TTL` وتتجدد دوريًا مع النشاط، ويُبطل عند تسجيل الخروج.
- CSRF: توكن double-submit مرتبط بالجلسة (`__Host-luna_csrf` + ترويسة `X-CSRF-Token`) ويدور تلقائيًا، يضيفه `js/shield.js`.
- كل طلب يُفحص: Host، Origin، Referer، Sec-Fetch-*، Content-Type، حجم الجسم، الطريقة، ومخطط صارم لكل مسار يرفض أي حقل زائد؛ والجسم يُعاد ترميزه قبل إرساله للبوت.
- حد معدّل متعدد الطبقات (IP، مسار، جلسة، رقم هاتف) مع حظر تصاعدي عند التكرار، وأحداث أمنية بلا بيانات حساسة في سجل Vercel وتنبيه عند الشذوذ.
- حماية من البوتات والسكراب بدون أي واجهة اختبار: فحص صامت لـUser-Agent وAccept-Language وترويسات Sec-Fetch على كل طلب غير عام، دون أي تحقق خارجي (تم إلغاء Cloudflare Turnstile كلياً). ويُنصح بتفعيل Vercel Firewall → Bot Protection.
- CSP صارم بلا `unsafe-inline` للسكربتات، وترويسات HSTS وCOOP وCOEP وCORP وPermissions-Policy، و`/.well-known/security.txt` و`SECURITY.md`.

## تدوير المفتاح
1. ولّد مفتاحًا جديدًا. على البوت أضفه مع إبقاء القديم مقبولًا.
2. في Vercel: `LUNA_API_KEY_PREV`=القديم، `LUNA_KEY_ID_PREV`=معرّفه، `LUNA_API_KEY`=الجديد، `LUNA_KEY_ID`=معرّف جديد، ثم Redeploy.
3. بعد انتهاء الجلسات القديمة احذف `LUNA_API_KEY_PREV` من Vercel والمفتاح القديم من البوت.

## الإصدار 2 من البروتوكول
`LUNA_PROTO=2` يضيف `kid` و`v` و`m` (الطريقة) إلى المغلّف ويربط الطريقة بالـAAD بالشكل `METHOD\nPATH\nTS\nNONCE`. يجب تحديث البوت ليقرأها؛ الافتراضي `1` متوافق مع البوت الحالي.

## ملاحظات
- `maxDuration` للدالة 60 ثانية (حد الخطة المجانية).
- إن لم يظهر تحدي Turnstile بعد تفعيله، غيّر `Cross-Origin-Embedder-Policy` إلى `unsafe-none` في `vercel.json`.
- `accelerometer` و`gyroscope` أُبقيا لنفس النطاق فقط لأن تأثير ميلان الهاتف في الواجهة يعتمد عليهما.
- خطوط Google Fonts لا تدعم SRI لأن ردّها يتغير حسب المتصفح؛ وهي المورد الخارجي الوحيد إلى جانب صورة المطوّر.

## التراجع (rollback)
Vercel → Deployments → اختر النشر السابق → Promote to Production. وإن كان المشكل في الإعداد فقط فاضبط `LUNA_PROTO=1` وأعد النشر.

## لا ينهار أبدًا
- الواجهة (`public/index.html`) ملف ثابت لا يعتمد على البوت: تظهر دائمًا حتى لو البوت متوقف أو المتغيرات غير مضبوطة أو المفتاح خاطئ.
- إن تعذّر الوصول للبوت لأي سبب: `/api/status` يرد 200 بـ `online:false` (فتظهر الواجهة حالة "غير متصل")، و`/api/tunnel` يرد `{url:null}`، وبقية المسارات ترد 503 برسالة "النظام غير جاهز حالياً" بدل أي خطأ أو انهيار.
- بعد فشل الاتصال يرد الوسيط فورًا 10 ثوانٍ (قاطع دائرة) كي لا تتعلّق الطلبات.
- لا يوجد `engines` ولا `memory` في الإعدادات حتى لا يفشل النشر على أي خطة. وأي رابط غير `/api` يفتح الواجهة.

## تشخيص "غير متصل"
افتح `https://<موقعك>.vercel.app/api/status` وانظر حقل `reason`:
- `config`   ← `LUNA_BOT_URL` (يجب https) أو `LUNA_API_KEY` غير مضبوطين في Vercel (أو لم تعمل Redeploy بعد إضافتهما).
- `auth`     ← المفتاح مختلف بين Vercel والبوت (يجب أن يطابق `data/panel/api.key` حرفيًا). سطر `Web API: rejected request ... decrypt_failed` يظهر في كونسول البوت.
- `network` / `timeout` ← الدومين لا يصل للبوت أو البوت متوقف أو المنفذ خاطئ في `LUNA_BOT_URL`.
- `redirect` ← الدومين يحوّل الطلب (مثلاً http→https): اكتب `LUNA_BOT_URL` بـ https الصحيح بدون أي مسار.
- `protocol` ← الرد ليس من البوت (دومين خاطئ أو بروكسي في الطريق).

## Reverse Relay (الربط مع Pingless)
```
المتصفح ─HTTPS─▶ Vercel (/api/*) ─HTTPS POST /api/sub/*─▶ Relay (خدمة تدعم WebSocket) ◀─WebSocket صادر── Pingless (البوت)
```
- Vercel لا يستضيف WebSocket دائماً، لذلك مجلد `relay/` يُنشر **كخدمة منفصلة** (Render/Railway/Fly/VPS) وليس على Vercel (`.vercelignore` يستثنيه).
- Pingless يفتح اتصالاً **صادراً** إلى الـRelay (لا منفذ وارد ولا IP عام ولا Subdomain). الـRelay يمرّر مغلّف Vercel المشفّر كما هو ويعيد الرد تدريجياً.
- التشفير AES-256-GCM بين Vercel والبوت لم يتغير؛ الـRelay لا يملك `LUNA_API_KEY`. مصادقة الـRelay منفصلة (`RELAY_TOKEN`).
- في Vercel غيّر فقط `LUNA_BOT_URL` ليصبح رابط الـRelay (https). لا تغييرات كود في `api/` أو `lib/`.
- فحص الحالة: `GET https://<relay>/healthz` يعيد `{"ok":true,"bridge":true|false,...}`.
- التشغيل: `cd relay && npm install && npm start`.
