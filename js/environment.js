'use strict';
const ACA_TEST=location.pathname.split('/').includes('aca-test');
// Legacy 1.2.0 = 1.20; two-digit minor permits an independent patch component.
function acaVersion(v){if(typeof v!=='string')return NaN;const a=v.match(/^(\d+)\.(\d{1,2})(?:\.(\d{1,3}))?$/);if(!a)return NaN;let major=Number(a[1]),minor=Number(a[2]),patch=Number(a[3]||0);if(a[2].length===1&&a[3]?.length===1){minor=minor*10+patch;patch=0;}if(major>999999||minor>99||patch>999)return NaN;return major*100000+minor*1000+patch;}
if(ACA_TEST){document.title+=' TEST';document.querySelector('link[rel="manifest"]').href='./manifest-test.json';}
