import "server-only";

export const SITE_NAME = "Naukriwale";
export const OWNER = "Shivam Yadav";
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
export const CONTACT_EMAIL = process.env.CONTACT_EMAIL || "contact@naukriwale.example";
