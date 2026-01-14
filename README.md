# **T3 Gallery**

\*\*Full-stack image uploading app built with a focus on type safety and modern developer experience.

### **Tech Stack**

- **Framework:** **Next.js**.
- **Language:** **TypeScript**.
- **Styling:** **Tailwind CSS** and **shadcn/ui**.
- **Database:** **Vercel Postgres** with **Drizzle ORM**.
- **Authentication:** **Clerk**.
- **File Hosting:** **Upload Thing**.
- **Monitoring:** **Sentry** (Error tracking) and **PostHog** (Analytics).
- **Rate Limiting:** **Upstash**.

### **Key Features**

- **Secure Authentication:** User sign-in/out via **Clerk** with protected server-side data access.
- **Fast Image Uploads:** Streamlined file management with real-time **toast notifications**.
- **Advanced Routing:** Uses **parallel routes** and **modals** to view images without losing page context.
- **Server Actions:** Secure image deletion directly from the server with automatic page revalidation.
- **Optimization & Security:** Automated **image optimization**, **rate limiting** to prevent abuse, and **metadata-based permissions** to control upload access.
- **Production Ready:** Full observability with automated deployments via **Vercel**.
