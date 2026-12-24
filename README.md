This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/api-routes/introduction) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.ts`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
# انتشار روی Vercel

راهنمای انتشار و اجرای API داخلی در [DEPLOYMENT.md](./DEPLOYMENT.md) آمده است. برای اجرای معمول پروژه فقط `npm run dev` کافی است.

# بک‌اند محلی JSON Server

برای اجرای پروژه با داده‌های محلی، ابتدا وابستگی‌ها را نصب کنید.

```bash
npm install
pnpm --dir mock-backend install
```

سپس در دو ترمینال جداگانه اجرا کنید.

```bash
npm run mock:api
```

```bash
npm run dev
```

رابط کاربری در [localhost:3000](http://localhost:3000) و بک‌اند در [127.0.0.1:4000](http://127.0.0.1:4000) در دسترس است.

داده‌ها در `mock-backend/db.json` ذخیره می‌شوند. مسیرهای خودرو، برند، کلاس، مدل، سوخت، گیربکس، منو، آلبوم، خدمات، اعضای تیم و شعبه با ساختار پاسخ TypeScript پروژه ارائه می‌شوند. فیلتر، مرتب‌سازی و صفحه‌بندی درخواست‌های فعلی نیز پشتیبانی می‌شوند.

برای بازسازی داده‌ها از فایل‌های mock پروژه، دستور زیر را اجرا کنید. این دستور تغییرات دستی پایگاه داده را بازنویسی می‌کند.

```bash
npm run mock:seed
```

برای تغییر نشانی بک‌اند، متغیر `NEXT_PUBLIC_MOCK_API_URL` را در فایل `.env.local` تنظیم کنید. پورت سرور با `MOCK_API_PORT` قابل تغییر است.

مسیرهای ورود و ثبت‌نام صرفاً پاسخ نمایشی تولید می‌کنند. اطلاعات ورود ذخیره یا اعتبارسنجی نمی‌شوند و توکن کاربرد واقعی ندارد. این بک‌اند برای توسعه محلی است.

نشانی‌های قبلی API در `src/api/config/ApiClient.ts` و `src/pages/_app.tsx` به صورت کامنت حفظ شده‌اند. توابع API موجود همچنان استفاده می‌شوند.

---

