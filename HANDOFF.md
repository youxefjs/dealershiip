# Autonums Client Handoff Guide

Welcome to the Autonums platform! This guide covers everything you need to manage your inventory and configure the final details of your website.

## 1. Updating Your Business Information

Currently, the footer and mobile call-to-action buttons use placeholder contact information. You will need to update these in the source code or request your developer to update them before going live:
- **Phone Number:** `+1 (212) 555-0184`
- **Email:** `sales@autonums.com`
- **Locations:** Munich, London, Los Angeles

These are located in the following files:
- `src/components/Chrome.tsx` (Footer)
- `src/components/MobileCTA.tsx` (Mobile floating buttons)

## 2. Managing Inventory (The Dashboard)

You have a powerful, real-time dashboard to manage your stock, staff, and bookings.

1. Navigate to `/` and use the **Dashboard** link in the navigation menu.
2. Sign in using your administrator credentials.
3. Once inside, you can:
   - **Add Vehicles:** Click "Add vehicle" to input make, model, year, specs, and a high-quality image URL.
   - **Hide Vehicles:** Click the "Eye" icon next to any car to instantly hide it from the public inventory and booking menus without permanently deleting it.
   - **Manage Bookings:** View incoming test drive requests and mark them as *confirmed*, *completed*, or *cancelled*.
   - **Staff Management:** Add or remove team members who need access to the dashboard.

## 3. SEO & Analytics

- **SEO:** The site is fully SEO-ready with dynamic page titles, an XML sitemap, and Open Graph tags for social media previews.
- **Analytics:** Before going live, ensure you inject your Google Analytics or Plausible script into `index.html`.

## 4. Hosting & Domain

The application is bundled using Vite and should be deployed to a modern edge-network like Vercel or Netlify. Connect your custom domain directly in your hosting provider's dashboard to automatically provision SSL certificates.
