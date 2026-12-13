import * as pdfjsLib from "../lib/pdf.min.mjs?v=6.5.438";
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL("../lib/pdf.worker.min.mjs?v=6.5.438", import.meta.url).href;
window.pdfjsLib = pdfjsLib;
