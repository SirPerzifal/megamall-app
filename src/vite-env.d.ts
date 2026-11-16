/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_CLIENT_ID: string;
  readonly VITE_API_CLIENT_SECRET: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/* Swiper CSS package exports (no .css suffix) need ambient modules for tsc */
declare module "swiper/css";
declare module "swiper/css/*";
declare module "@ionic/react/css/ionic-swiper.css";

