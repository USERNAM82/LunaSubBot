// يولّد أسراراً جديدة (T0.1). ضعها كمتغيرات بيئة فقط: Vercel + استضافة البوت + استضافة الريلاي.
import crypto from 'node:crypto'
const h = () => crypto.randomBytes(32).toString('hex')
console.log('# LUNA_API_KEY: Vercel + البوت (نفس القيمة)')
console.log('LUNA_API_KEY=' + h())
console.log('# RELAY_TOKEN: الريلاي + البوت (نفس القيمة)')
console.log('RELAY_TOKEN=' + h())
console.log('# اختياري: قيّد /admin بعناوين IP (مفصولة بفواصل، تدعم CIDR لـIPv4) على Vercel والبوت')
console.log('# LUNA_ADMIN_IPS=1.2.3.4,5.6.7.0/24')
