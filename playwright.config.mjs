import { defineConfig } from '@playwright/test';

const baseURL='http://127.0.0.1:4179';
export default defineConfig({
 testDir:'tests/browser',
 outputDir:'output/playwright-results',
 forbidOnly:!!process.env.CI,
 use:{baseURL,trace:'retain-on-failure'},
 webServer:{command:'npm run preview -- --port 4179 --strictPort',url:baseURL},
 projects:[
  {name:'desktop',use:{browserName:'chromium',viewport:{width:1440,height:900}}},
  {name:'phone',use:{browserName:'webkit',viewport:{width:390,height:844},isMobile:true,hasTouch:true}},
  {name:'reduced',use:{browserName:'webkit',viewport:{width:320,height:680},reducedMotion:'reduce'}}
 ]
});
